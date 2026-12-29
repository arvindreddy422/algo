package p33

import (
	"bytes"
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestDualHTTPAndBinaryFraming(t *testing.T) {
	svc := NewOrderService()
	srv := httptest.NewServer(svc.HTTPHandler())
	defer srv.Close()

	resp, err := srv.Client().Post(srv.URL+"/v1/orders", "application/json", bytes.NewBufferString(`{"id":"o1","amount_cents":500}`))
	if err != nil {
		t.Fatal(err)
	}
	_ = resp.Body.Close()
	if resp.StatusCode != http.StatusCreated {
		t.Fatalf("got %d, want 201", resp.StatusCode)
	}

	// Binary RPC framing safety + truncated frame rejection
	var wire bytes.Buffer
	if err := WriteFrame(&wire, []byte(`{"id":"o1"}`)); err != nil {
		t.Fatal(err)
	}
	got, err := ReadFrame(&wire, 1024)
	if err != nil || string(got) != `{"id":"o1"}` {
		t.Fatalf("got (%q, %v)", got, err)
	}
	if _, err := ReadFrame(bytes.NewReader([]byte{0, 0, 0, 10, 1, 2}), 1024); err == nil {
		t.Fatal("expected error on truncated frame")
	}
}
