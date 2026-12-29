package p19

import (
	"context"
	"sync"
)

type Message struct {
	Partition int
	Offset    int64
	Payload   []byte
}

type ConsumerGroup struct {
	mu         sync.Mutex
	logs       [][]Message
	committed  []int64
	dlq        []Message
	maxRetries int
	handler    func(context.Context, Message) error

	notify    chan struct{}
	genCancel context.CancelFunc
	wg        sync.WaitGroup
}

func NewConsumerGroup(partitions, maxRetries int, handler func(context.Context, Message) error) *ConsumerGroup {
	committed := make([]int64, partitions)
	for i := range committed {
		committed[i] = -1
	}
	return &ConsumerGroup{
		logs:       make([][]Message, partitions),
		committed:  committed,
		maxRetries: maxRetries,
		handler:    handler,
		notify:     make(chan struct{}, 1),
	}
}

func (cg *ConsumerGroup) Publish(partition int, payload []byte) int64 {
	cg.mu.Lock()
	defer cg.mu.Unlock()
	off := int64(len(cg.logs[partition]))
	cg.logs[partition] = append(cg.logs[partition], Message{Partition: partition, Offset: off, Payload: payload})
	return off
}

func (cg *ConsumerGroup) StartOrRebalance(parent context.Context, workers int) {
	cg.Stop()
	ctx, cancel := context.WithCancel(parent)
	cg.mu.Lock()
	cg.genCancel = cancel
	numP := len(cg.logs)
	cg.mu.Unlock()

	if workers <= 0 {
		workers = 1
	}
	for p := range numP {
		part := p
		cg.wg.Add(1)
		go func() {
			defer cg.wg.Done()
			cg.runPartition(ctx, part)
		}()
	}
}

func (cg *ConsumerGroup) runPartition(ctx context.Context, p int) {
	for {
		if ctx.Err() != nil {
			return
		}
		cg.mu.Lock()
		nextOff := cg.committed[p] + 1
		var msg *Message
		if int(nextOff) < len(cg.logs[p]) {
			m := cg.logs[p][nextOff]
			msg = &m
		}
		cg.mu.Unlock()

		if msg == nil {
			return
		}
		var err error
		for attempt := 0; attempt <= cg.maxRetries; attempt++ {
			err = cg.handler(ctx, *msg)
			if err == nil || ctx.Err() != nil {
				break
			}
		}
		if ctx.Err() != nil {
			return
		}
		cg.mu.Lock()
		if err != nil {
			cg.dlq = append(cg.dlq, *msg)
		}
		cg.committed[p] = msg.Offset
		cg.mu.Unlock()

		select {
		case cg.notify <- struct{}{}:
		default:
		}
	}
}

func (cg *ConsumerGroup) WaitIdle(ctx context.Context) error {
	for {
		cg.mu.Lock()
		idle := true
		for p := range cg.logs {
			if cg.committed[p]+1 < int64(len(cg.logs[p])) {
				idle = false
				break
			}
		}
		cg.mu.Unlock()
		if idle {
			return nil
		}
		select {
		case <-cg.notify:
		case <-ctx.Done():
			return ctx.Err()
		}
	}
}

func (cg *ConsumerGroup) Stop() {
	cg.mu.Lock()
	cancel := cg.genCancel
	cg.genCancel = nil
	cg.mu.Unlock()
	if cancel != nil {
		cancel()
	}
	cg.wg.Wait()
}

func (cg *ConsumerGroup) Committed(p int) int64 {
	cg.mu.Lock()
	defer cg.mu.Unlock()
	return cg.committed[p]
}

func (cg *ConsumerGroup) DLQ() []Message {
	cg.mu.Lock()
	defer cg.mu.Unlock()
	out := make([]Message, len(cg.dlq))
	copy(out, cg.dlq)
	return out
}
