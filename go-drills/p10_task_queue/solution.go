package p10

import (
	"context"
	"errors"
	"fmt"
	"sync"
	"sync/atomic"
	"time"
)

type Task struct {
	ID         string
	Type       string
	Payload    []byte
	MaxRetries int
}

type DeadLetter struct {
	Task   Task
	Errors []string
}

type HandlerFunc func(context.Context, Task) error

type Queue struct {
	mu       sync.RWMutex
	handlers map[string]HandlerFunc
	ch       chan envelope
	closed   bool
	wg       sync.WaitGroup
	dlqMu    sync.Mutex
	dlq      []DeadLetter
	seen     map[string]bool

	Processed atomic.Int64
	Retried   atomic.Int64
	rootCtx   context.Context
	cancel    context.CancelFunc
}

type envelope struct {
	task     Task
	attempts int
	errs     []string
}

func NewQueue(ctx context.Context, workers, buf int) *Queue {
	rootCtx, cancel := context.WithCancel(ctx)
	q := &Queue{
		handlers: make(map[string]HandlerFunc),
		ch:       make(chan envelope, buf),
		seen:     make(map[string]bool),
		rootCtx:  rootCtx,
		cancel:   cancel,
	}
	q.wg.Add(workers)
	for range workers {
		go q.worker()
	}
	return q
}

func (q *Queue) Register(taskType string, h HandlerFunc) {
	q.mu.Lock()
	defer q.mu.Unlock()
	q.handlers[taskType] = h
}

func (q *Queue) Enqueue(ctx context.Context, t Task) error {
	q.mu.Lock()
	if q.closed {
		q.mu.Unlock()
		return errors.New("queue closed")
	}
	if q.seen[t.ID] {
		q.mu.Unlock()
		return nil // idempotent deduplication
	}
	q.seen[t.ID] = true
	q.mu.Unlock()

	select {
	case q.ch <- envelope{task: t}:
		return nil
	case <-ctx.Done():
		return ctx.Err()
	}
}

func (q *Queue) worker() {
	defer q.wg.Done()
	for env := range q.ch {
		q.handle(env)
	}
}

func (q *Queue) handle(env envelope) {
	q.mu.RLock()
	h := q.handlers[env.task.Type]
	q.mu.RUnlock()
	if h == nil {
		q.pushDLQ(env, "missing handler")
		return
	}
	var err error
	func() {
		defer func() {
			if r := recover(); r != nil {
				err = fmt.Errorf("panic: %v", r)
			}
		}()
		err = h(q.rootCtx, env.task)
	}()
	if err == nil {
		q.Processed.Add(1)
		return
	}
	env.errs = append(env.errs, err.Error())
	if env.attempts < env.task.MaxRetries {
		env.attempts++
		q.Retried.Add(1)
		timer := time.NewTimer(time.Duration(env.attempts) * time.Millisecond)
		select {
		case <-timer.C:
			q.handle(env)
		case <-q.rootCtx.Done():
			timer.Stop()
			q.pushDLQ(env, "shutdown interrupted")
		}
		return
	}
	q.pushDLQ(env, "")
}

func (q *Queue) pushDLQ(env envelope, extra string) {
	if extra != "" {
		env.errs = append(env.errs, extra)
	}
	q.dlqMu.Lock()
	q.dlq = append(q.dlq, DeadLetter{Task: env.task, Errors: env.errs})
	q.dlqMu.Unlock()
}

func (q *Queue) DLQ() []DeadLetter {
	q.dlqMu.Lock()
	defer q.dlqMu.Unlock()
	out := make([]DeadLetter, len(q.dlq))
	copy(out, q.dlq)
	return out
}

func (q *Queue) Shutdown() {
	q.mu.Lock()
	if !q.closed {
		q.closed = true
		close(q.ch)
	}
	q.mu.Unlock()
	q.wg.Wait()
	q.cancel()
}
