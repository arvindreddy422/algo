package p06

import (
	"context"
	"sync/atomic"
	"testing"
)

func TestCrawl_DeduplicatedAndBoundedDepth(t *testing.T) {
	graph := map[string][]string{
		"a": {"b", "c"},
		"b": {"a", "d"},
		"c": {"d"},
		"d": {"e"},
	}
	var calls atomic.Int32
	visited, err := Crawl(context.Background(), []string{"a"}, 3, 2, func(ctx context.Context, u string) ([]string, error) {
		calls.Add(1)
		return graph[u], nil
	})
	if err != nil {
		t.Fatal(err)
	}
	// depth 0: a; depth 1: b, c; depth 2: d (does not fetch d->e beyond depth 2)
	if len(visited) != 4 || calls.Load() != 4 {
		t.Fatalf("visited=%v calls=%d", visited, calls.Load())
	}
}
