package p01

import (
	"context"
	"sync"
)

// EmitRoundRobin spawns k goroutines emitting 1..n in strict order.
func EmitRoundRobin(ctx context.Context, k, n int) ([]int, error) {
	if k <= 0 || n <= 0 {
		return nil, nil
	}
	turns := make([]chan struct{}, k)
	for i := range k {
		turns[i] = make(chan struct{})
	}
	var (
		mu  sync.Mutex
		out = make([]int, 0, n)
		wg  sync.WaitGroup
	)
	for i := range k {
		wg.Add(1)
		go func(id int) {
			defer wg.Done()
			for cur := id + 1; cur <= n; cur += k {
				select {
				case <-turns[id]:
				case <-ctx.Done():
					return
				}
				mu.Lock()
				out = append(out, cur)
				mu.Unlock()
				if cur < n {
					next := (id + 1) % k
					select {
					case turns[next] <- struct{}{}:
					case <-ctx.Done():
						return
					}
				}
			}
		}(i)
	}
	select {
	case turns[0] <- struct{}{}:
	case <-ctx.Done():
	}
	wg.Wait()
	return out, ctx.Err()
}
