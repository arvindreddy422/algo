package p01

import (
	"context"
	"slices"
	"testing"
)

func TestEmitRoundRobin(t *testing.T) {
	for _, tc := range []struct {
		k, n int
	}{
		{2, 9},
		{2, 10},
		{5, 17},
	} {
		got, err := EmitRoundRobin(context.Background(), tc.k, tc.n)
		if err != nil {
			t.Fatal(err)
		}
		want := make([]int, tc.n)
		for i := range tc.n {
			want[i] = i + 1
		}
		if !slices.Equal(got, want) {
			t.Fatalf("k=%d n=%d got %v, want %v", tc.k, tc.n, got, want)
		}
	}
}

func TestEmitRoundRobinCancel(t *testing.T) {
	ctx, cancel := context.WithCancel(context.Background())
	cancel()
	_, err := EmitRoundRobin(ctx, 3, 100)
	if err == nil {
		t.Fatal("expected context error")
	}
}
