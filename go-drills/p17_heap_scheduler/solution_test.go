package p17

import (
	"context"
	"slices"
	"sync"
	"testing"
	"time"
)

func TestHeapScheduler_OrderingAndWakeup(t *testing.T) {
	s := NewScheduler(nil)
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()

	var wg sync.WaitGroup
	wg.Add(1)
	go func() { defer wg.Done(); s.Run(ctx) }()

	var mu sync.Mutex
	var got []string
	done := make(chan struct{})

	base := time.Now()
	s.Schedule("second", base.Add(25*time.Millisecond), func() {
		mu.Lock()
		got = append(got, "second")
		if len(got) == 2 {
			close(done)
		}
		mu.Unlock()
	})
	s.Schedule("first", base.Add(5*time.Millisecond), func() {
		mu.Lock()
		got = append(got, "first")
		if len(got) == 2 {
			close(done)
		}
		mu.Unlock()
	})

	<-done
	cancel()
	wg.Wait()

	if !slices.Equal(got, []string{"first", "second"}) {
		t.Fatalf("got %v, want [first second]", got)
	}
}
