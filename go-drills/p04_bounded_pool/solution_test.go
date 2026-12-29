package p04

import (
	"context"
	"errors"
	"sync/atomic"
	"testing"
	"time"
)

func TestBoundedPool_DrainAndPanicRecovery(t *testing.T) {
	p := NewPool(context.Background(), 4, 8)
	var done atomic.Int32

	for i := range 20 {
		idx := i
		if err := p.Submit(context.Background(), func(ctx context.Context) {
			if idx == 5 {
				panic("boom")
			}
			done.Add(1)
		}); err != nil {
			t.Fatal(err)
		}
	}

	shutCtx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
	defer cancel()
	if err := p.Shutdown(shutCtx); err != nil {
		t.Fatal(err)
	}
	if err := p.Submit(context.Background(), func(context.Context) {}); !errors.Is(err, ErrPoolClosed) {
		t.Fatalf("expected ErrPoolClosed, got %v", err)
	}
	if got := done.Load(); got != 19 {
		t.Fatalf("got %d completed jobs, want 19", got)
	}
}
