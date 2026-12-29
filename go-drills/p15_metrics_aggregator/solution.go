package p15

import (
	"context"
	"sync"
	"time"
)

type MetricEvent struct {
	Name  string
	Value int64
}

type Aggregator struct {
	mu      sync.Mutex
	active  []MetricEvent
	maxSize int
	flushFn func([]MetricEvent)
	wake    chan struct{}
}

func NewAggregator(maxSize int, flushFn func([]MetricEvent)) *Aggregator {
	return &Aggregator{
		active:  make([]MetricEvent, 0, maxSize),
		maxSize: maxSize,
		flushFn: flushFn,
		wake:    make(chan struct{}, 1),
	}
}

func (a *Aggregator) Record(ev MetricEvent) {
	a.mu.Lock()
	a.active = append(a.active, ev)
	full := len(a.active) >= a.maxSize
	a.mu.Unlock()
	if full {
		select {
		case a.wake <- struct{}{}:
		default:
		}
	}
}

func (a *Aggregator) swapAndFlush() {
	a.mu.Lock()
	if len(a.active) == 0 {
		a.mu.Unlock()
		return
	}
	batch := a.active
	a.active = make([]MetricEvent, 0, a.maxSize) // double-buffer swap
	a.mu.Unlock()
	a.flushFn(batch)
}

func (a *Aggregator) Run(ctx context.Context, flushInterval time.Duration) {
	tk := time.NewTicker(flushInterval)
	defer tk.Stop()
	for {
		select {
		case <-a.wake:
			a.swapAndFlush()
		case <-tk.C:
			a.swapAndFlush()
		case <-ctx.Done():
			a.swapAndFlush()
			return
		}
	}
}
