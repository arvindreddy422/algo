package p27

import (
	"context"
	"flag"
	"io"
	"log/slog"
	"net/http"
	"sync"
	"sync/atomic"
	"time"
)

func RunProbeCLI(ctx context.Context, args []string, out io.Writer, client *http.Client) int {
	fs := flag.NewFlagSet("probe", flag.ContinueOnError)
	fs.SetOutput(out)
	conc := fs.Int("concurrency", 4, "max concurrent probes")
	timeout := fs.Duration("timeout", 2*time.Second, "per-probe timeout")
	if err := fs.Parse(args); err != nil {
		return 2
	}
	targets := fs.Args()
	if len(targets) == 0 {
		return 2
	}
	logger := slog.New(slog.NewJSONHandler(out, nil))
	sem := make(chan struct{}, max(1, *conc))
	var failed atomic.Bool
	var wg sync.WaitGroup

	for _, target := range targets {
		wg.Add(1)
		go func(u string) {
			defer wg.Done()
			select {
			case sem <- struct{}{}:
				defer func() { <-sem }()
			case <-ctx.Done():
				failed.Store(true)
				return
			}
			pCtx, cancel := context.WithTimeout(ctx, *timeout)
			defer cancel()
			req, err := http.NewRequestWithContext(pCtx, http.MethodGet, u, nil)
			if err != nil {
				failed.Store(true)
				logger.Error("probe", "target", u, "err", err)
				return
			}
			resp, err := client.Do(req)
			if err != nil {
				failed.Store(true)
				logger.Error("probe", "target", u, "err", err)
				return
			}
			_ = resp.Body.Close()
			if resp.StatusCode >= 400 {
				failed.Store(true)
			}
			logger.Info("probe", "target", u, "status", resp.StatusCode)
		}(target)
	}
	wg.Wait()
	if ctx.Err() != nil {
		return 2
	}
	if failed.Load() {
		return 1
	}
	return 0
}
