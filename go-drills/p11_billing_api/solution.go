package p11

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"io"
	"net/http"
	"sync"
)

type ChargeReq struct {
	AccountID   string `json:"account_id"`
	AmountCents int64  `json:"amount_cents"`
}

type ChargeResp struct {
	BalanceCents int64 `json:"balance_cents"`
}

type idemRecord struct {
	hash   string
	status int
	body   []byte
}

type BillingStore struct {
	mu       sync.Mutex
	balances map[string]int64
	idem     map[string]idemRecord
}

func NewBillingStore() *BillingStore {
	return &BillingStore{
		balances: make(map[string]int64),
		idem:     make(map[string]idemRecord),
	}
}

func (s *BillingStore) Seed(id string, cents int64) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.balances[id] = cents
}

func (s *BillingStore) Balance(id string) int64 {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.balances[id]
}

func (s *BillingStore) Handler() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("POST /charges", func(w http.ResponseWriter, r *http.Request) {
		key := r.Header.Get("Idempotency-Key")
		if key == "" {
			http.Error(w, "missing Idempotency-Key", http.StatusBadRequest)
			return
		}
		raw, err := io.ReadAll(io.LimitReader(r.Body, 1<<20))
		if err != nil {
			http.Error(w, "bad body", http.StatusBadRequest)
			return
		}
		var req ChargeReq
		if err := json.Unmarshal(raw, &req); err != nil || req.AmountCents <= 0 {
			http.Error(w, "invalid payload", http.StatusBadRequest)
			return
		}
		sum := sha256.Sum256(raw)
		hash := hex.EncodeToString(sum[:])

		s.mu.Lock()
		if rec, ok := s.idem[key]; ok {
			s.mu.Unlock()
			if rec.hash != hash {
				http.Error(w, "idempotency payload mismatch", http.StatusUnprocessableEntity)
				return
			}
			w.Header().Set("Content-Type", "application/json")
			w.WriteHeader(rec.status)
			_, _ = w.Write(rec.body)
			return
		}

		bal, exists := s.balances[req.AccountID]
		status := http.StatusOK
		var body []byte
		if !exists {
			status = http.StatusNotFound
			body = []byte(`{"error":"account not found"}`)
		} else if bal < req.AmountCents {
			status = http.StatusConflict
			body = []byte(`{"error":"insufficient funds"}`)
		} else {
			bal -= req.AmountCents
			s.balances[req.AccountID] = bal
			body, _ = json.Marshal(ChargeResp{BalanceCents: bal})
		}
		s.idem[key] = idemRecord{hash: hash, status: status, body: body}
		s.mu.Unlock()

		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(status)
		_, _ = w.Write(body)
	})
	return mux
}
