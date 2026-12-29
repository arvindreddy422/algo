package p13

import (
	"errors"
	"sync"
	"testing"
	"time"
)

func TestCircuitBreaker_Transitions(t *testing.T) {
	var mu sync.Mutex
	now := time.Unix(1000, 0)
	cb := NewCircuitBreaker(2, 1, 5*time.Second, func() time.Time {
		mu.Lock()
		defer mu.Unlock()
		return now
	})

	errDown := errors.New("down")
	_ = cb.Execute(func() error { return errDown })
	_ = cb.Execute(func() error { return errDown })
	if cb.State() != StateOpen {
		t.Fatalf("expected Open, got %v", cb.State())
	}
	if err := cb.Execute(func() error { return nil }); !errors.Is(err, ErrCircuitOpen) {
		t.Fatalf("expected ErrCircuitOpen, got %v", err)
	}

	mu.Lock()
	now = now.Add(6 * time.Second)
	mu.Unlock()
	if err := cb.Execute(func() error { return nil }); err != nil {
		t.Fatalf("probe failed: %v", err)
	}
	if cb.State() != StateClosed {
		t.Fatalf("expected Closed after probe, got %v", cb.State())
	}
}
