package p30

import (
	"context"
	"runtime"
	"sync"
	"testing"
	"time"
)

func TestDebugGauntlet_Fixes(t *testing.T) {
	if got := FixedWaitGroup(10); got != 10 {
		t.Fatalf("got %d, want 10", got)
	}

	// Verify no goroutine leak on early cancel
	before := runtime.NumGoroutine()
	release := make(chan struct{})
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Millisecond)
	defer cancel()
	_, err := FixedNoLeakCall(ctx, func() int {
		<-release
		return 1
	})
	if err == nil {
		t.Fatal("expected timeout")
	}
	close(release)
	time.Sleep(15 * time.Millisecond)
	if after := runtime.NumGoroutine(); after > before+1 {
		t.Fatalf("goroutine leak: before=%d after=%d", before, after)
	}

	st := &SafeStore{}
	var wg sync.WaitGroup
	for range 10 {
		wg.Add(1)
		go func() { defer wg.Done(); st.Inc() }()
	}
	wg.Wait()
	if st.Val() != 10 {
		t.Fatalf("got %d, want 10", st.Val())
	}

	ch := make(chan int, 2)
	ch <- 1
	ch <- 2
	close(ch)
	if n := FixedLoopTimer(context.Background(), ch, 50*time.Millisecond); n != 2 {
		t.Fatalf("got %d, want 2", n)
	}
}
