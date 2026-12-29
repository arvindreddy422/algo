package p12

import (
	"fmt"
	"sync"
	"testing"
	"time"
)

func TestShardedLimiter_BurstRefillAndEvict(t *testing.T) {
	now := time.Unix(1000, 0)
	lim := NewShardedLimiter(2, 3) // burst 3, 2/sec

	for i := range 3 {
		if !lim.Allow("t1", now) {
			t.Fatalf("expected burst token %d", i)
		}
	}
	if lim.Allow("t1", now) {
		t.Fatal("expected rate limit after burst")
	}
	if !lim.Allow("t1", now.Add(600*time.Millisecond)) {
		t.Fatal("expected 1 token refilled after 600ms")
	}
	if evicted := lim.EvictIdle(now.Add(10*time.Minute), time.Minute); evicted != 1 {
		t.Fatalf("expected 1 evicted, got %d", evicted)
	}
}

func BenchmarkShardedLimiterParallel(b *testing.B) {
	lim := NewShardedLimiter(1000000, 1000000)
	now := time.Now()
	b.RunParallel(func(pb *testing.PB) {
		i := 0
		for pb.Next() {
			lim.Allow(fmt.Sprintf("tenant-%d", i&63), now)
			i++
		}
	})
}

func TestShardedLimiterRace(t *testing.T) {
	lim := NewShardedLimiter(100, 50)
	now := time.Now()
	var wg sync.WaitGroup
	for g := range 16 {
		wg.Add(1)
		go func(id int) {
			defer wg.Done()
			for range 100 {
				lim.Allow(fmt.Sprintf("k-%d", id%8), now)
			}
		}(g)
	}
	wg.Wait()
}
