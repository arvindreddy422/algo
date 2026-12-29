package p19

import (
	"context"
	"errors"
	"sync"
	"testing"
	"time"
)

func TestConsumerGroup_PartitionOrderAndDLQ(t *testing.T) {
	var mu sync.Mutex
	order := map[int][]int64{}

	cg := NewConsumerGroup(2, 1, func(ctx context.Context, m Message) error {
		if string(m.Payload) == "poison" {
			return errors.New("bad event")
		}
		mu.Lock()
		order[m.Partition] = append(order[m.Partition], m.Offset)
		mu.Unlock()
		return nil
	})

	cg.Publish(0, []byte("a"))
	cg.Publish(0, []byte("poison"))
	cg.Publish(0, []byte("b"))
	cg.Publish(1, []byte("c"))

	cg.StartOrRebalance(context.Background(), 2)
	ctx, cancel := context.WithTimeout(context.Background(), time.Second)
	defer cancel()
	if err := cg.WaitIdle(ctx); err != nil {
		t.Fatal(err)
	}
	cg.Stop()

	if cg.Committed(0) != 2 || cg.Committed(1) != 0 {
		t.Fatalf("committed p0=%d p1=%d", cg.Committed(0), cg.Committed(1))
	}
	if len(cg.DLQ()) != 1 {
		t.Fatalf("expected 1 DLQ message, got %d", len(cg.DLQ()))
	}
}
