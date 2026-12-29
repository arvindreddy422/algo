package p22

import (
	"context"
	"io"
	"sync"
)

type Frame struct{ ID string }

// BidiStream models grpc.BidiStreamingServer with single-reader / single-writer constraints.
type BidiStream interface {
	Context() context.Context
	Recv() (Frame, error)
	Send(Frame) error
}

func ServeBidi(stream BidiStream, workers, bufCap int, handle func(context.Context, Frame) (Frame, error)) error {
	ctx, cancel := context.WithCancelCause(stream.Context())
	defer cancel(nil)

	inCh := make(chan Frame, bufCap)
	outCh := make(chan Frame, bufCap)

	// 1. Dedicated Recv goroutine (RecvMsg is NOT concurrency-safe)
	recvErrCh := make(chan error, 1)
	go func() {
		defer close(inCh)
		for {
			f, err := stream.Recv()
			if err == io.EOF {
				recvErrCh <- nil
				return
			}
			if err != nil {
				cancel(err)
				recvErrCh <- err
				return
			}
			select {
			case inCh <- f:
			case <-ctx.Done():
				recvErrCh <- ctx.Err()
				return
			}
		}
	}()

	// 2. Bounded worker pool
	var wg sync.WaitGroup
	wg.Add(workers)
	for range workers {
		go func() {
			defer wg.Done()
			for f := range inCh {
				res, err := handle(ctx, f)
				if err != nil {
					cancel(err)
					return
				}
				select {
				case outCh <- res:
				case <-ctx.Done():
					return
				}
			}
		}()
	}
	go func() {
		wg.Wait()
		close(outCh)
	}()

	// 3. Dedicated Send loop (SendMsg is NOT concurrency-safe)
	for res := range outCh {
		if err := stream.Send(res); err != nil {
			cancel(err)
			return err
		}
	}
	return <-recvErrCh
}
