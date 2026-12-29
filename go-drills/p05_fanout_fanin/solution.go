package p05

import (
	"context"
	"sync"
)

// FanOutFanIn runs fn concurrently bounded by workers, cancelling on first error.
func FanOutFanIn[T, R any](ctx context.Context, workers int, items []T, fn func(context.Context, T) (R, error)) ([]R, error) {
	ctx, cancel := context.WithCancelCause(ctx)
	defer cancel(nil)

	type job struct {
		idx int
		val T
	}
	type result struct {
		idx int
		val R
	}

	jobs := make(chan job)
	results := make(chan result, len(items))

	var wg sync.WaitGroup
	wg.Add(workers)
	for range workers {
		go func() {
			defer wg.Done()
			for j := range jobs {
				if ctx.Err() != nil {
					return
				}
				r, err := fn(ctx, j.val)
				if err != nil {
					cancel(err)
					return
				}
				select {
				case results <- result{idx: j.idx, val: r}:
				case <-ctx.Done():
					return
				}
			}
		}()
	}

	go func() {
		defer close(jobs)
		for i, item := range items {
			select {
			case jobs <- job{idx: i, val: item}:
			case <-ctx.Done():
				return
			}
		}
	}()

	wg.Wait()
	close(results)

	if err := context.Cause(ctx); err != nil {
		return nil, err
	}
	out := make([]R, len(items))
	for r := range results {
		out[r.idx] = r.val
	}
	return out, nil
}
