package p03

import (
	"context"
	"net"
	"net/http"
	"testing"
	"time"
)

func TestGracefulShutdownDrain(t *testing.T) {
	started := make(chan struct{})
	release := make(chan struct{})
	app := NewAppServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		close(started)
		<-release
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte("done"))
	}))

	ln, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}

	ctx, cancel := context.WithCancel(context.Background())
	srvDone := make(chan error, 1)
	go func() { srvDone <- app.ServeAndDrain(ctx, ln, 2*time.Second) }()

	reqDone := make(chan int, 1)
	go func() {
		resp, err := (&http.Client{Timeout: 2 * time.Second}).Get("http://" + ln.Addr().String() + "/work")
		if err != nil {
			reqDone <- 0
			return
		}
		defer resp.Body.Close()
		reqDone <- resp.StatusCode
	}()

	<-started
	cancel() // trigger graceful drain

	// /readyz flips immediately while in-flight request finishes
	respReady, err := (&http.Client{Timeout: time.Second}).Get("http://" + ln.Addr().String() + "/readyz")
	if err == nil {
		_ = respReady.Body.Close()
		if respReady.StatusCode != http.StatusServiceUnavailable {
			t.Fatalf("expected 503 during drain, got %d", respReady.StatusCode)
		}
	}

	close(release)
	if code := <-reqDone; code != http.StatusOK {
		t.Fatalf("in-flight request failed: %d", code)
	}
	if err := <-srvDone; err != nil {
		t.Fatalf("ServeAndDrain error: %v", err)
	}
}
