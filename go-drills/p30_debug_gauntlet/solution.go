package p30

import (
	"context"
	"sync"
	"time"
)

// Bug 1 Fixed: wg.Add(1) before go func()
func FixedWaitGroup(n int) int {
	var (
		mu sync.Mutex
		c  int
		wg sync.WaitGroup
	)
	wg.Add(n)
	for range n {
		go func() {
			defer wg.Done()
			mu.Lock()
			c++
			mu.Unlock()
		}()
	}
	wg.Wait()
	return c
}

// Bug 2 Fixed: buffered-1 result channel prevents goroutine leak on ctx timeout
func FixedNoLeakCall(ctx context.Context, fn func() int) (int, error) {
	ch := make(chan int, 1)
	go func() { ch <- fn() }()
	select {
	case v := <-ch:
		return v, nil
	case <-ctx.Done():
		return 0, ctx.Err()
	}
}

// Bug 3 Fixed: pointer receiver on struct holding sync.Mutex (never copy Mutex by value)
type SafeStore struct {
	mu sync.Mutex
	n  int
}

func (s *SafeStore) Inc() {
	s.mu.Lock()
	s.n++
	s.mu.Unlock()
}

func (s *SafeStore) Val() int {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.n
}

// Bug 5 Fixed: reuse single time.Timer inside loop instead of allocating time.After every pass
func FixedLoopTimer(ctx context.Context, in <-chan int, idle time.Duration) int {
	timer := time.NewTimer(idle)
	defer timer.Stop()
	count := 0
	for {
		select {
		case <-ctx.Done():
			return count
		case _, ok := <-in:
			if !ok {
				return count
			}
			count++
			if !timer.Stop() {
				select {
				case <-timer.C:
				default:
				}
			}
			timer.Reset(idle)
		case <-timer.C:
			return count
		}
	}
}
