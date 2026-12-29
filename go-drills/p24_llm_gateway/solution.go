package p24

import (
	"bufio"
	"io"
	"net/http"
	"sync"
	"sync/atomic"
)

type Budget struct {
	mu     sync.Mutex
	tokens map[string]int
}

func NewBudget(initial map[string]int) *Budget {
	cp := make(map[string]int, len(initial))
	for k, v := range initial {
		cp[k] = v
	}
	return &Budget{tokens: cp}
}

func (b *Budget) Reserve(tenant string, n int) bool {
	b.mu.Lock()
	defer b.mu.Unlock()
	if b.tokens[tenant] < n {
		return false
	}
	b.tokens[tenant] -= n
	return true
}

func (b *Budget) Refund(tenant string, n int) {
	if n <= 0 {
		return
	}
	b.mu.Lock()
	b.tokens[tenant] += n
	b.mu.Unlock()
}

type LLMGateway struct {
	Budget    *Budget
	Providers []string
	Client    *http.Client
	Fallbacks atomic.Int64
}

func (g *LLMGateway) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	tenant := r.Header.Get("X-Tenant-ID")
	const reserveTokens = 100
	if !g.Budget.Reserve(tenant, reserveTokens) {
		http.Error(w, "token budget exhausted", http.StatusTooManyRequests)
		return
	}

	used := 0
	defer func() {
		g.Budget.Refund(tenant, reserveTokens-used)
	}()

	var resp *http.Response
	for i, base := range g.Providers {
		req, _ := http.NewRequestWithContext(r.Context(), http.MethodPost, base+"/stream", nil)
		rResp, err := g.Client.Do(req)
		if err == nil && rResp.StatusCode == http.StatusOK {
			resp = rResp
			break
		}
		if rResp != nil {
			_ = rResp.Body.Close()
		}
		if i < len(g.Providers)-1 {
			g.Fallbacks.Add(1)
		}
	}
	if resp == nil {
		http.Error(w, "all providers failed", http.StatusBadGateway)
		return
	}
	defer resp.Body.Close()

	// Failover ONLY happened before headers/first-byte were sent to w
	w.Header().Set("Content-Type", "text/event-stream")
	rc := http.NewResponseController(w)
	sc := bufio.NewScanner(resp.Body)
	for sc.Scan() {
		if r.Context().Err() != nil {
			return
		}
		line := sc.Text()
		if line != "" {
			used += 10
		}
		_, _ = io.WriteString(w, line+"\n")
		_ = rc.Flush()
	}
}
