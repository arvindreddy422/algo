package p08

import (
	"context"
	"sync"
	"sync/atomic"
	"testing"
	"time"
)

func TestSingleflightCoalescesAndRecoversPanic(t *testing.T) {
	var g Group[string, string]
	var calls atomic.Int32
	gate := make(chan struct{})

	var wg sync.WaitGroup
	for range 16 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			val, _, err := g.Do(context.Background(), "user:1", func() (string, error) {
				calls.Add(1)
				<-gate
				return "alice", nil
			})
			if err != nil || val != "alice" {
				t.Errorf("got (%q, %v)", val, err)
			}
		}()
	}
	time.Sleep(10 * time.Millisecond)
	close(gate)
	wg.Wait()

	if calls.Load() != 1 {
		t.Fatalf("expected 1 underlying call, got %d", calls.Load())
	}

	_, _, err := g.Do(context.Background(), "panic", func() (string, error) {
		panic("kaboom")
	})
	if err == nil {
		t.Fatal("expected recovered panic error")
	}
}
