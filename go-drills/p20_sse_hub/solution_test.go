package p20

import (
	"bufio"
	"context"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
)

func TestSSEHub_StreamAndCancel(t *testing.T) {
	hub := NewSSEHub()
	srv := httptest.NewServer(hub)
	defer srv.Close()

	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	req, _ := http.NewRequestWithContext(ctx, http.MethodGet, srv.URL+"?topic=news", nil)
	resp, err := srv.Client().Do(req)
	if err != nil {
		t.Fatal(err)
	}
	defer resp.Body.Close()

	sc := bufio.NewScanner(resp.Body)
	go func() {
		time.Sleep(15 * time.Millisecond)
		hub.Publish("news", "hello-sse")
	}()

	got := ""
	for sc.Scan() {
		line := sc.Text()
		if strings.HasPrefix(line, "data: ") {
			got = line
			cancel()
			break
		}
	}
	if got != "data: hello-sse" {
		t.Fatalf("got %q", got)
	}
}
