package p32

import (
	"context"
	"errors"
	"testing"
	"time"
)

type failingStore struct{}

func (failingStore) EvalTokenBucket(context.Context, string, float64, float64, time.Time) (bool, error) {
	return false, errors.New("redis down")
}

func TestDistributedLimiter_AtomicAndFallback(t *testing.T) {
	now := time.Unix(1000, 0)
	lim := NewDistributedLimiter(NewMemoryLuaStore(), 50*time.Millisecond, 1, 2)
	if !lim.Allow(context.Background(), "t1", now) || !lim.Allow(context.Background(), "t1", now) {
		t.Fatal("expected burst of 2 allowed")
	}
	if lim.Allow(context.Background(), "t1", now) {
		t.Fatal("expected 3rd denied")
	}

	// Degrades cleanly to local fallback when Redis fails
	degraded := NewDistributedLimiter(failingStore{}, 50*time.Millisecond, 1, 1)
	if !degraded.Allow(context.Background(), "t1", now) {
		t.Fatal("expected fallback allow")
	}
	if degraded.Allow(context.Background(), "t1", now) {
		t.Fatal("expected fallback local limit hit")
	}
	if degraded.FallbackActive.Load() != 2 {
		t.Fatalf("expected 2 fallback activations, got %d", degraded.FallbackActive.Load())
	}
}
