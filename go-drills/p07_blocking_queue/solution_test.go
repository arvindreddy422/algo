package p07

import (
	"context"
	"errors"
	"sync"
	"testing"
	"time"
)

func TestBlockingQueue_ConcurrentAndCancel(t *testing.T) {
	q := NewBlockingQueue[int](4)
	var wg sync.WaitGroup
	wg.Add(1)
	go func() {
		defer wg.Done()
		for i := range 20 {
			if err := q.Put(context.Background(), i); err != nil {
				t.Error(err)
			}
		}
	}()
	for i := range 20 {
		v, err := q.Take(context.Background())
		if err != nil || v != i {
			t.Fatalf("got (%d, %v), want (%d, nil)", v, err, i)
		}
	}
	wg.Wait()

	ctx, cancel := context.WithTimeout(context.Background(), 15*time.Millisecond)
	defer cancel()
	_, err := q.Take(ctx)
	if !errors.Is(err, context.DeadlineExceeded) {
		t.Fatalf("expected DeadlineExceeded, got %v", err)
	}
}
