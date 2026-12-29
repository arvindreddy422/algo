package p15

import (
	"context"
	"sync"
	"sync/atomic"
	"testing"
	"time"
)

func TestAggregator_BatchAndShutdownFlush(t *testing.T) {
	var total atomic.Int64
	agg := NewAggregator(5, func(batch []MetricEvent) {
		for _, ev := range batch {
			total.Add(ev.Value)
		}
	})

	ctx, cancel := context.WithCancel(context.Background())
	var wg sync.WaitGroup
	wg.Add(1)
	go func() { defer wg.Done(); agg.Run(ctx, 20*time.Millisecond) }()

	for range 12 {
		agg.Record(MetricEvent{Name: "req", Value: 2})
	}
	cancel()
	wg.Wait()

	if total.Load() != 24 {
		t.Fatalf("got total=%d, want 24", total.Load())
	}
}
