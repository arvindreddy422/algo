package p28

import (
	"context"
	"fmt"
	"net/http"
	"sort"
	"strings"
	"sync"
	"time"
)

type traceKey struct{}

func TraceIDFromContext(ctx context.Context) string {
	v, _ := ctx.Value(traceKey{}).(string)
	return v
}

func WithTraceID(ctx context.Context, id string) context.Context {
	return context.WithValue(ctx, traceKey{}, id)
}

type metricKey struct {
	route  string
	status int
}

type REDMetrics struct {
	mu     sync.Mutex
	counts map[metricKey]int64
}

func NewREDMetrics() *REDMetrics {
	return &REDMetrics{counts: make(map[metricKey]int64)}
}

func (m *REDMetrics) Inc(routePattern string, status int) {
	if routePattern == "" {
		routePattern = "unmatched"
	}
	m.mu.Lock()
	m.counts[metricKey{route: routePattern, status: status}]++
	m.mu.Unlock()
}

func (m *REDMetrics) SeriesCount() int {
	m.mu.Lock()
	defer m.mu.Unlock()
	return len(m.counts)
}

func (m *REDMetrics) ExportPrometheus() string {
	m.mu.Lock()
	defer m.mu.Unlock()
	lines := make([]string, 0, len(m.counts))
	for k, v := range m.counts {
		lines = append(lines, fmt.Sprintf(`http_requests_total{route=%q,status="%d"} %d`, k.route, k.status, v))
	}
	sort.Strings(lines)
	return strings.Join(lines, "\n")
}

type statusRecorder struct {
	http.ResponseWriter
	status int
}

func (r *statusRecorder) WriteHeader(code int) {
	r.status = code
	r.ResponseWriter.WriteHeader(code)
}

func (r *statusRecorder) Unwrap() http.ResponseWriter { return r.ResponseWriter }

func Instrument(m *REDMetrics, next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		tid := r.Header.Get("traceparent")
		if tid == "" {
			tid = fmt.Sprintf("tr-%d", time.Now().UnixNano())
		}
		ctx := WithTraceID(r.Context(), tid)
		rec := &statusRecorder{ResponseWriter: w, status: http.StatusOK}
		next.ServeHTTP(rec, r.WithContext(ctx))
		// Use r.Pattern (Go 1.22+) instead of r.URL.Path to avoid cardinality explosion!
		m.Inc(r.Pattern, rec.status)
	})
}
