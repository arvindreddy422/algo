package w04

import (
	"context"
	"errors"
	"slices"
	"testing"
	"time"
)

func TestMergeAndCancel(t *testing.T) {
	a := make(chan int, 2)
	b := make(chan int, 2)
	a <- 1
	a <- 3
	close(a)
	b <- 2
	close(b)

	var got []int
	for v := range Merge(context.Background(), a, b) {
		got = append(got, v)
	}
	slices.Sort(got)
	if !slices.Equal(got, []int{1, 2, 3}) {
		t.Fatalf("got %v, want [1 2 3]", got)
	}
}

func TestIdleTimeout(t *testing.T) {
	ch := make(chan int, 1)
	ch <- 42
	got, err := ConsumeWithIdleTimeout(context.Background(), ch, 15*time.Millisecond)
	if !errors.Is(err, context.DeadlineExceeded) || len(got) != 1 {
		t.Fatalf("got (%v, %v), want ([42], DeadlineExceeded)", got, err)
	}
}
