package p27

import (
	"bytes"
	"context"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
)

func TestRunProbeCLI_ExitCodesAndJSONLogs(t *testing.T) {
	okSrv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
	}))
	defer okSrv.Close()

	badSrv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusServiceUnavailable)
	}))
	defer badSrv.Close()

	var logs bytes.Buffer
	client := &http.Client{Timeout: time.Second}

	code := RunProbeCLI(context.Background(), []string{"--concurrency=2", okSrv.URL}, &logs, client)
	if code != 0 || !strings.Contains(logs.String(), `"status":200`) {
		t.Fatalf("code=%d logs=%s", code, logs.String())
	}

	logs.Reset()
	code = RunProbeCLI(context.Background(), []string{okSrv.URL, badSrv.URL}, &logs, client)
	if code != 1 {
		t.Fatalf("expected exit 1 when one target fails, got %d", code)
	}
}
