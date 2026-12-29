package p26

import (
	"context"
	"sync/atomic"
	"testing"
	"time"
)

func TestLeaderElection_SingleLeaderAndFailover(t *testing.T) {
	st := NewLeaseStore(nil)
	ctxA, cancelA := context.WithCancel(context.Background())
	ctxB, cancelB := context.WithCancel(context.Background())
	defer cancelB()

	var activeLeaders atomic.Int32
	var leadBStarted atomic.Bool

	go RunLeaderElection(ctxA, st, "pod-a", 60*time.Millisecond, 10*time.Millisecond, func(ctx context.Context, epoch int64) {
		activeLeaders.Add(1)
		defer activeLeaders.Add(-1)
		<-ctx.Done()
	})
	time.Sleep(25 * time.Millisecond)

	go RunLeaderElection(ctxB, st, "pod-b", 60*time.Millisecond, 10*time.Millisecond, func(ctx context.Context, epoch int64) {
		leadBStarted.Store(true)
		activeLeaders.Add(1)
		defer activeLeaders.Add(-1)
		<-ctx.Done()
	})
	time.Sleep(25 * time.Millisecond)
	if activeLeaders.Load() != 1 || leadBStarted.Load() {
		t.Fatalf("expected only pod-a leading, active=%d b=%v", activeLeaders.Load(), leadBStarted.Load())
	}

	cancelA() // pod-a releases voluntarily -> pod-b takes over quickly
	deadline := time.Now().Add(300 * time.Millisecond)
	for time.Now().Before(deadline) && !leadBStarted.Load() {
		time.Sleep(5 * time.Millisecond)
	}
	if !leadBStarted.Load() {
		t.Fatal("expected pod-b to take over leadership")
	}
}
