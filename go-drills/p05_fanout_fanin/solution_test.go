package p05

import (
	"context"
	"errors"
	"slices"
	"testing"
)

func TestFanOutFanIn_SuccessAndFirstError(t *testing.T) {
	out, err := FanOutFanIn(context.Background(), 4, []int{1, 2, 3, 4}, func(ctx context.Context, v int) (int, error) {
		return v * 10, nil
	})
	if err != nil || !slices.Equal(out, []int{10, 20, 30, 40}) {
		t.Fatalf("got (%v, %v)", out, err)
	}

	errBoom := errors.New("boom")
	_, err = FanOutFanIn(context.Background(), 3, []int{1, 2, 3, 4, 5}, func(ctx context.Context, v int) (int, error) {
		if v == 3 {
			return 0, errBoom
		}
		return v, nil
	})
	if !errors.Is(err, errBoom) {
		t.Fatalf("expected errBoom, got %v", err)
	}
}
