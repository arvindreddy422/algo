package p02

import (
	"context"
	"errors"
	"fmt"
	"io"
	"math/rand/v2"
	"net/http"
	"time"
)

var (
	ErrPermanentHTTP = errors.New("permanent http error")
	ErrExhausted     = errors.New("retry attempts exhausted")
)

func FetchWithRetry(ctx context.Context, client *http.Client, url string, maxAttempts int, baseBackoff time.Duration) ([]byte, error) {
	const maxBodyBytes = 1 << 20
	var lastErr error
	for attempt := range maxAttempts {
		body, retryable, err := doOnce(ctx, client, url, maxBodyBytes)
		if err == nil {
			return body, nil
		}
		lastErr = err
		if !retryable || ctx.Err() != nil || attempt == maxAttempts-1 {
			break
		}
		backoff := baseBackoff << attempt
		jitter := time.Duration(rand.Int64N(int64(backoff/2) + 1))
		timer := time.NewTimer(backoff + jitter)
		select {
		case <-timer.C:
		case <-ctx.Done():
			timer.Stop()
			return nil, ctx.Err()
		}
	}
	if lastErr == nil {
		return nil, ErrExhausted
	}
	return nil, fmt.Errorf("%w: %v", ErrExhausted, lastErr)
}

func doOnce(ctx context.Context, client *http.Client, url string, capBytes int64) ([]byte, bool, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
	if err != nil {
		return nil, false, err
	}
	resp, err := client.Do(req)
	if err != nil {
		return nil, ctx.Err() == nil, err
	}
	defer func() {
		_, _ = io.Copy(io.Discard, io.LimitReader(resp.Body, 64<<10))
		_ = resp.Body.Close()
	}()
	data, err := io.ReadAll(io.LimitReader(resp.Body, capBytes))
	if err != nil {
		return nil, true, err
	}
	if resp.StatusCode >= 200 && resp.StatusCode < 300 {
		return data, false, nil
	}
	if resp.StatusCode == http.StatusTooManyRequests || resp.StatusCode >= 500 {
		return nil, true, fmt.Errorf("upstream status %d", resp.StatusCode)
	}
	return nil, false, fmt.Errorf("%w: status %d", ErrPermanentHTTP, resp.StatusCode)
}
