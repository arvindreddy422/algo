package p31

import (
	"context"
	"sync"
	"testing"
	"time"
)

func TestPostgresOutbox_SkipLockedDisjointLeases(t *testing.T) {
	db := NewOutboxDB(nil)
	for i := range 6 {
		id := string(rune('a' + i))
		_ = db.CreateOrderAndOutbox(context.Background(), id, 500, "idem-"+id)
		_ = db.CreateOrderAndOutbox(context.Background(), id, 500, "idem-"+id) // idempotent duplicate
	}

	var mu sync.Mutex
	claimed := map[string]int{}
	var wg sync.WaitGroup
	for w := range 3 {
		wg.Add(1)
		go func(wid string) {
			defer wg.Done()
			for {
				ev, ok := db.LeaseNext(wid, time.Second)
				if !ok {
					return
				}
				mu.Lock()
				claimed[ev.ID]++
				mu.Unlock()
				db.MarkResult(ev.ID, nil)
			}
		}("w-" + string(rune('0'+w)))
	}
	wg.Wait()

	if len(claimed) != 6 {
		t.Fatalf("expected 6 unique events leased, got %d", len(claimed))
	}
	for id, count := range claimed {
		if count != 1 {
			t.Fatalf("event %s leased %d times", id, count)
		}
	}
}
