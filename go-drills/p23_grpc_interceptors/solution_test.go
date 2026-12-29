package p23

import (
	"context"
	"errors"
	"sync/atomic"
	"testing"
)

func TestInterceptors_RecoveryAuthAndRetry(t *testing.T) {
	chain := ChainUnary(RecoveryInterceptor, AuthInterceptor)

	// 1. Missing auth -> Unauthenticated
	_, err := chain(context.Background(), "ping", func(ctx context.Context, req any) (any, error) {
		return "ok", nil
	})
	var se *StatusError
	if !errors.As(err, &se) || se.Code != Unauthenticated {
		t.Fatalf("expected Unauthenticated, got %v", err)
	}

	// 2. Panic inside handler -> Internal (never crashes process)
	ctx := context.WithValue(context.Background(), "auth_token", "valid-jwt")
	_, err = chain(ctx, "ping", func(ctx context.Context, req any) (any, error) {
		panic("nil deref")
	})
	if !errors.As(err, &se) || se.Code != Internal {
		t.Fatalf("expected Internal on panic, got %v", err)
	}

	// 3. Client retry on Unavailable
	var attempts atomic.Int32
	clientCall := RetryClient(3, func(ctx context.Context, req any) (any, error) {
		if attempts.Add(1) < 3 {
			return nil, &StatusError{Code: Unavailable, Msg: "transient"}
		}
		return "pong", nil
	})
	resp, err := clientCall(context.Background(), "ping")
	if err != nil || resp != "pong" {
		t.Fatalf("got (%v, %v)", resp, err)
	}
}
