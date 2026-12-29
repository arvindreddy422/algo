package p18

import (
	"net/http"
	"net/http/httptest"
	"net/url"
	"sync"
	"testing"
)

func TestGateway_LoadShedding(t *testing.T) {
	entered := make(chan struct{})
	release := make(chan struct{})
	upstream := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		select {
		case entered <- struct{}{}:
		default:
		}
		<-release
		_, _ = w.Write([]byte("ok"))
	}))
	defer upstream.Close()

	u, _ := url.Parse(upstream.URL)
	gw := NewGateway(u, 1)
	edge := httptest.NewServer(gw)
	defer edge.Close()

	var wg sync.WaitGroup
	wg.Add(1)
	go func() {
		defer wg.Done()
		resp, err := edge.Client().Get(edge.URL + "/api")
		if err == nil {
			_ = resp.Body.Close()
		}
	}()
	<-entered

	resp2, err := edge.Client().Get(edge.URL + "/api")
	if err != nil {
		t.Fatal(err)
	}
	_ = resp2.Body.Close()
	if resp2.StatusCode != http.StatusServiceUnavailable {
		t.Fatalf("expected 503 load shed, got %d", resp2.StatusCode)
	}

	close(release)
	wg.Wait()
}
