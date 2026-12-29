package p23

import (
	"context"
	"errors"
	"fmt"
)

type Code int

const (
	OK Code = iota
	Unauthenticated
	Unavailable
	Internal
)

type StatusError struct {
	Code Code
	Msg  string
}

func (e *StatusError) Error() string { return fmt.Sprintf("code(%d): %s", e.Code, e.Msg) }

type UnaryHandler func(ctx context.Context, req any) (any, error)
type UnaryInterceptor func(ctx context.Context, req any, next UnaryHandler) (any, error)

func ChainUnary(interceptors ...UnaryInterceptor) UnaryInterceptor {
	return func(ctx context.Context, req any, final UnaryHandler) (any, error) {
		curr := final
		for i := len(interceptors) - 1; i >= 0; i-- {
			ic := interceptors[i]
			next := curr
			curr = func(c context.Context, r any) (any, error) {
				return ic(c, r, next)
			}
		}
		return curr(ctx, req)
	}
}

func RecoveryInterceptor(ctx context.Context, req any, next UnaryHandler) (resp any, err error) {
	defer func() {
		if r := recover(); r != nil {
			err = &StatusError{Code: Internal, Msg: "internal error"}
		}
	}()
	return next(ctx, req)
}

type authKey struct{}

func AuthInterceptor(ctx context.Context, req any, next UnaryHandler) (any, error) {
	tok, _ := ctx.Value("auth_token").(string)
	if tok != "valid-jwt" {
		return nil, &StatusError{Code: Unauthenticated, Msg: "missing or bad token"}
	}
	return next(context.WithValue(ctx, authKey{}, "user-42"), req)
}

func RetryClient(maxAttempts int, call UnaryHandler) UnaryHandler {
	return func(ctx context.Context, req any) (any, error) {
		var err error
		for range maxAttempts {
			resp, e := call(ctx, req)
			if e == nil {
				return resp, nil
			}
			err = e
			var se *StatusError
			if !errors.As(e, &se) || se.Code != Unavailable || ctx.Err() != nil {
				return nil, e
			}
		}
		return nil, err
	}
}
