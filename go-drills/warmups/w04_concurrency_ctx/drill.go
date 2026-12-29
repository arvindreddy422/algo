package w04

import (
	"context"
	"time"
)

func Merge(ctx context.Context, a, b <-chan int) <-chan int {
	out := make(chan int)
	go func() {
		defer close(out)
		for a != nil || b != nil {
			select {
			case <-ctx.Done():
				return
			case v, ok := <-a:
				if !ok {
					a = nil // disable closed branch
					continue
				}
				select {
				case out <- v:
				case <-ctx.Done():
					return
				}
			case v, ok := <-b:
				if !ok {
					b = nil
					continue
				}
				select {
				case out <- v:
				case <-ctx.Done():
					return
				}
			}
		}
	}()
	return out
}

func ConsumeWithIdleTimeout(ctx context.Context, in <-chan int, idle time.Duration) ([]int, error) {
	timer := time.NewTimer(idle)
	defer timer.Stop()
	var out []int
	for {
		select {
		case <-ctx.Done():
			return out, ctx.Err()
		case v, ok := <-in:
			if !ok {
				return out, nil
			}
			out = append(out, v)
			if !timer.Stop() {
				select {
				case <-timer.C:
				default:
				}
			}
			timer.Reset(idle)
		case <-timer.C:
			return out, context.DeadlineExceeded
		}
	}
}
