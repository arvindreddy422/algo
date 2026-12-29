package p14

import (
	"sync"
	"testing"
)

func TestPubSub_SlowConsumerIsolation(t *testing.T) {
	b := NewBroker()
	defer b.Close()

	slowCh, _ := b.Subscribe("orders", 1)
	fastCh, unsubFast := b.Subscribe("orders", 8)

	for i := range 5 {
		b.Publish("orders", []byte{byte(i)})
	}
	if b.Dropped.Load() != 4 {
		t.Fatalf("expected 4 drops on slow subscriber, got %d", b.Dropped.Load())
	}
	if len(slowCh) != 1 || len(fastCh) != 5 {
		t.Fatalf("slow=%d fast=%d", len(slowCh), len(fastCh))
	}

	var wg sync.WaitGroup
	wg.Add(2)
	go func() { defer wg.Done(); unsubFast(); unsubFast() }()
	go func() { defer wg.Done(); b.Publish("orders", []byte("x")) }()
	wg.Wait()
}
