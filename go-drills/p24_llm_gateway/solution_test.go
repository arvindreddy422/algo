package p24

import (
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"
)

func TestLLMGateway_PreStreamFailoverAndRefund(t *testing.T) {
	primary := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusTooManyRequests)
	}))
	defer primary.Close()

	secondary := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		_, _ = fmt.Fprint(w, "data: hello\n\n")
	}))
	defer secondary.Close()

	budget := NewBudget(map[string]int{"acme": 150})
	gw := &LLMGateway{
		Budget:    budget,
		Providers: []string{primary.URL, secondary.URL},
		Client:    &http.Client{Timeout: time.Second},
	}
	edge := httptest.NewServer(gw)
	defer edge.Close()

	req, _ := http.NewRequest(http.MethodPost, edge.URL, nil)
	req.Header.Set("X-Tenant-ID", "acme")
	resp, err := edge.Client().Do(req)
	if err != nil {
		t.Fatal(err)
	}
	body, _ := io.ReadAll(resp.Body)
	_ = resp.Body.Close()

	if resp.StatusCode != http.StatusOK || string(body) != "data: hello\n\n" {
		t.Fatalf("unexpected response: %d %q", resp.StatusCode, body)
	}
	if gw.Fallbacks.Load() != 1 {
		t.Fatalf("expected 1 fallback, got %d", gw.Fallbacks.Load())
	}
	// Reserved 100, used 10 -> refunded 90 -> remaining 140
	if !budget.Reserve("acme", 140) || budget.Reserve("acme", 1) {
		t.Fatal("expected exact remaining budget of 140")
	}
}
