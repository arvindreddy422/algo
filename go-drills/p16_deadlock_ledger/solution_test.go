package p16

import (
	"sync"
	"testing"
)

func TestLedger_ConcurrentOppositeTransfers(t *testing.T) {
	l := NewLedger()
	l.Create("A", 1000)
	l.Create("B", 1000)

	var wg sync.WaitGroup
	for range 50 {
		wg.Add(2)
		go func() { defer wg.Done(); _ = l.Transfer("", "A", "B", 10) }()
		go func() { defer wg.Done(); _ = l.Transfer("", "B", "A", 10) }()
	}
	wg.Wait()

	ba, _ := l.Balance("A")
	bb, _ := l.Balance("B")
	if ba+bb != 2000 {
		t.Fatalf("invariant broken: A=%d B=%d", ba, bb)
	}
}
