package p04

import (
	"context"
	"errors"
	"fmt"
	"sync"
)

var ErrPoolClosed = errors.New("pool closed")

type Pool struct {
	mu      sync.RWMutex
	closed  bool
	jobs    chan func(context.Context)
	wg      sync.WaitGroup
	rootCtx context.Context
	cancel  context.CancelFunc
}

func NewPool(ctx context.Context, workers, queueCap int) *Pool {
	rootCtx, cancel := context.WithCancel(ctx)
	p := &Pool{
		jobs:    make(chan func(context.Context), queueCap),
		rootCtx: rootCtx,
		cancel:  cancel,
	}
	p.wg.Add(workers)
	for range workers {
		go func() {
			defer p.wg.Done()
			for job := range p.jobs {
				func() {
					defer func() {
						if r := recover(); r != nil {
							_ = fmt.Sprintf("recovered worker panic: %v", r)
						}
					}()
					job(p.rootCtx)
				}()
			}
		}()
	}
	return p
}

func (p *Pool) Submit(ctx context.Context, job func(context.Context)) error {
	p.mu.RLock()
	defer p.mu.RUnlock()
	if p.closed {
		return ErrPoolClosed
	}
	select {
	case p.jobs <- job:
		return nil
	case <-ctx.Done():
		return ctx.Err()
	case <-p.rootCtx.Done():
		return ErrPoolClosed
	}
}

func (p *Pool) Shutdown(ctx context.Context) error {
	p.mu.Lock()
	if !p.closed {
		p.closed = true
		close(p.jobs)
	}
	p.mu.Unlock()

	done := make(chan struct{})
	go func() {
		p.wg.Wait()
		close(done)
	}()

	select {
	case <-done:
		p.cancel()
		return nil
	case <-ctx.Done():
		p.cancel()
		<-done
		return ctx.Err()
	}
}
