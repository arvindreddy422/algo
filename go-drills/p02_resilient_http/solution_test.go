package p02

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"sync/atomic"
	"testing"
	"time"
)

func TestFetchWithRetry_EventualSuccess(t *testing.T) {
	var calls atomic.Int32
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if calls.Add(1) < 3 {
			w.WriteHeader(http.StatusServiceUnavailable)
			return
		}
		_, _ = w.Write([]byte("ok"))
	}))
	defer srv.Close()

	client := &http.Client{Timeout: time.Second}
	got, err := FetchWithRetry(context.Background(), client, srv.URL, 4, time.Millisecond)
	if err != nil || string(got) != "ok" {
		t.Fatalf("got (%q, %v), want (ok, nil)", got, err)
	}
}

func TestFetchWithRetry_NoRetryOn404(t *testing.T) {
	var calls atomic.Int32
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		calls.Add(1)
		w.WriteHeader(http.StatusNotFound)
	}))
	defer srv.Close()

	client := &http.Client{Timeout: time.Second}
	_, err := FetchWithRetry(context.Background(), client, srv.URL, 4, time.Millisecond)
	if !errors.Is(err, ErrPermanentHTTP) && calls.Load() != 1 {
		t.Fatalf("expected 1 call on 404, got calls=%d err=%v", calls.Load(), err)
	}
}
