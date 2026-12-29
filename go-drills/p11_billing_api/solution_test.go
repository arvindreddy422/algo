package p11

import (
	"bytes"
	"net/http"
	"net/http/httptest"
	"sync"
	"testing"
)

func TestBillingIdempotency_ConcurrentReplay(t *testing.T) {
	st := NewBillingStore()
	st.Seed("acc-1", 1000)
	srv := httptest.NewServer(st.Handler())
	defer srv.Close()

	var wg sync.WaitGroup
	for range 12 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			req, _ := http.NewRequest(http.MethodPost, srv.URL+"/charges", bytes.NewBufferString(`{"account_id":"acc-1","amount_cents":300}`))
			req.Header.Set("Idempotency-Key", "k-1")
			resp, err := srv.Client().Do(req)
			if err != nil {
				t.Error(err)
				return
			}
			_ = resp.Body.Close()
			if resp.StatusCode != http.StatusOK {
				t.Errorf("got status %d", resp.StatusCode)
			}
		}()
	}
	wg.Wait()

	if got := st.Balance("acc-1"); got != 700 {
		t.Fatalf("expected balance 700 (charged once), got %d", got)
	}

	// Mismatched payload with same key -> 422
	req, _ := http.NewRequest(http.MethodPost, srv.URL+"/charges", bytes.NewBufferString(`{"account_id":"acc-1","amount_cents":999}`))
	req.Header.Set("Idempotency-Key", "k-1")
	resp, _ := srv.Client().Do(req)
	_ = resp.Body.Close()
	if resp.StatusCode != http.StatusUnprocessableEntity {
		t.Fatalf("expected 422 on payload mismatch, got %d", resp.StatusCode)
	}
}
