package w01

import (
	"sync"
	"testing"
)

func TestSliceDetachmentAndAliasing(t *testing.T) {
	orig := []int{1, 2, 3, 4}
	got := SafeSubsliceAppend(orig, 2, 99)
	if orig[2] != 3 {
		t.Fatalf("parent slice mutated: %v", orig)
	}
	if len(got) != 3 || got[2] != 99 {
		t.Fatalf("unexpected subslice: %v", got)
	}

	big := make([]byte, 1024)
	big[0], big[1] = 'g', 'o'
	small := DetachCopy(big, 2)
	if cap(small) != 2 || string(small) != "go" {
		t.Fatalf("expected detached cap=2 'go', got cap=%d %q", cap(small), small)
	}
}

func TestCounterConcurrent(t *testing.T) {
	c := NewCounter()
	var wg sync.WaitGroup
	for range 16 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for range 100 {
				c.Inc("hits")
				_ = c.Get("hits")
			}
		}()
	}
	wg.Wait()
	if got := c.Get("hits"); got != 1600 {
		t.Fatalf("got %d, want 1600", got)
	}
}

func TestStructAlignment(t *testing.T) {
	loose, tight := StructSizes()
	if !(tight < loose) {
		t.Fatalf("expected tight (%d) < loose (%d)", tight, loose)
	}
}
