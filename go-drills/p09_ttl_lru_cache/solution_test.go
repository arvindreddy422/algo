package p09

import (
	"sync"
	"testing"
	"time"
)

func TestCache_LRUEvictionAndExpiry(t *testing.T) {
	var mu sync.Mutex
	now := time.Unix(1000, 0)
	clock := func() time.Time {
		mu.Lock()
		defer mu.Unlock()
		return now
	}
	c := NewCache[string, int](2, 5*time.Millisecond, clock)
	defer c.Close()

	c.Set("a", 1, time.Second)
	c.Set("b", 2, time.Second)
	if _, ok := c.Get("a"); !ok {
		t.Fatal("expected a")
	}
	c.Set("c", 3, time.Second) // evicts b (LRU)
	if _, ok := c.Get("b"); ok {
		t.Fatal("expected b to be evicted")
	}

	mu.Lock()
	now = now.Add(2 * time.Second)
	mu.Unlock()
	if _, ok := c.Get("a"); ok {
		t.Fatal("expected a expired")
	}
}
