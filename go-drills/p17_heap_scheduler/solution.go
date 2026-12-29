package p17

import (
	"container/heap"
	"context"
	"sync"
	"time"
)

type scheduledItem struct {
	id    string
	runAt time.Time
	fn    func()
	index int
}

type minHeap []*scheduledItem

func (h minHeap) Len() int           { return len(h) }
func (h minHeap) Less(i, j int) bool { return h[i].runAt.Before(h[j].runAt) }
func (h minHeap) Swap(i, j int) {
	h[i], h[j] = h[j], h[i]
	h[i].index = i
	h[j].index = j
}
func (h *minHeap) Push(x any) {
	it := x.(*scheduledItem)
	it.index = len(*h)
	*h = append(*h, it)
}
func (h *minHeap) Pop() any {
	old := *h
	n := len(old)
	it := old[n-1]
	old[n-1] = nil
	it.index = -1
	*h = old[:n-1]
	return it
}

type Scheduler struct {
	mu    sync.Mutex
	pq    minHeap
	wake  chan struct{}
	nowFn func() time.Time
}

func NewScheduler(nowFn func() time.Time) *Scheduler {
	if nowFn == nil {
		nowFn = time.Now
	}
	return &Scheduler{wake: make(chan struct{}, 1), nowFn: nowFn}
}

func (s *Scheduler) Schedule(id string, at time.Time, fn func()) {
	s.mu.Lock()
	heap.Push(&s.pq, &scheduledItem{id: id, runAt: at, fn: fn})
	s.mu.Unlock()
	select {
	case s.wake <- struct{}{}:
	default:
	}
}

func (s *Scheduler) Run(ctx context.Context) {
	var timer *time.Timer
	defer func() {
		if timer != nil {
			timer.Stop()
		}
	}()

	for {
		s.mu.Lock()
		now := s.nowFn()
		var ready []func()
		for len(s.pq) > 0 && !s.pq[0].runAt.After(now) {
			it := heap.Pop(&s.pq).(*scheduledItem)
			ready = append(ready, it.fn)
		}
		var wait time.Duration
		hasNext := len(s.pq) > 0
		if hasNext {
			wait = s.pq[0].runAt.Sub(now)
		}
		s.mu.Unlock()

		for _, fn := range ready {
			fn()
		}

		var timerCh <-chan time.Time
		if hasNext {
			if timer == nil {
				timer = time.NewTimer(wait)
			} else {
				if !timer.Stop() {
					select {
					case <-timer.C:
					default:
					}
				}
				timer.Reset(wait)
			}
			timerCh = timer.C
		}

		select {
		case <-ctx.Done():
			return
		case <-s.wake:
		case <-timerCh:
		}
	}
}
