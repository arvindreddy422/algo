package p28

import (
	"fmt"
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestCardinalitySafeREDMetrics(t *testing.T) {
	m := NewREDMetrics()
	mux := http.NewServeMux()
	mux.HandleFunc("GET /items/{id}", func(w http.ResponseWriter, r *http.Request) {
		if TraceIDFromContext(r.Context()) == "" {
			t.Error("expected trace id in context")
		}
		w.WriteHeader(http.StatusOK)
	})

	srv := httptest.NewServer(Instrument(m, mux))
	defer srv.Close()

	// 100 unique IDs must produce ONLY 1 metric series!
	for i := range 100 {
		resp, err := srv.Client().Get(fmt.Sprintf("%s/items/%d", srv.URL, i))
		if err != nil {
			t.Fatal(err)
		}
		_ = resp.Body.Close()
	}
	if m.SeriesCount() != 1 {
		t.Fatalf("cardinality explosion: got %d series, want 1", m.SeriesCount())
	}
}
