package p31

import (
	"context"
	"sync"
	"time"
)

type OutboxEvent struct {
	ID          string
	IdemKey     string
	Status      string // ready | leased | sent | dead
	WorkerID    string
	LeaseUntil  time.Time
	Attempts    int
	MaxAttempts int
}

type OutboxDB struct {
	mu      sync.Mutex
	orders  map[string]int64
	events  []*OutboxEvent
	idemSet map[string]bool
	nowFn   func() time.Time
}

func NewOutboxDB(nowFn func() time.Time) *OutboxDB {
	if nowFn == nil {
		nowFn = time.Now
	}
	return &OutboxDB{
		orders:  make(map[string]int64),
		idemSet: make(map[string]bool),
		nowFn:   nowFn,
	}
}

// CreateOrderAndOutbox simulates ONE atomic SQL transaction inserting order + outbox row.
func (db *OutboxDB) CreateOrderAndOutbox(ctx context.Context, orderID string, cents int64, idemKey string) error {
	if ctx.Err() != nil {
		return ctx.Err()
	}
	db.mu.Lock()
	defer db.mu.Unlock()
	if db.idemSet[idemKey] {
		return nil // ON CONFLICT DO NOTHING
	}
	db.idemSet[idemKey] = true
	db.orders[orderID] = cents
	db.events = append(db.events, &OutboxEvent{
		ID:          "ev-" + orderID,
		IdemKey:     idemKey,
		Status:      "ready",
		MaxAttempts: 3,
	})
	return nil
}

// LeaseNext models SELECT ... FOR UPDATE SKIP LOCKED LIMIT 1 in a short transaction.
func (db *OutboxDB) LeaseNext(workerID string, leaseTTL time.Duration) (*OutboxEvent, bool) {
	db.mu.Lock()
	defer db.mu.Unlock()
	now := db.nowFn()
	for _, ev := range db.events {
		if ev.Status == "ready" || (ev.Status == "leased" && now.After(ev.LeaseUntil)) {
			ev.Status = "leased"
			ev.WorkerID = workerID
			ev.LeaseUntil = now.Add(leaseTTL)
			ev.Attempts++
			cp := *ev
			return &cp, true
		}
	}
	return nil, false
}

func (db *OutboxDB) MarkResult(eventID string, err error) {
	db.mu.Lock()
	defer db.mu.Unlock()
	for _, ev := range db.events {
		if ev.ID != eventID {
			continue
		}
		if err == nil {
			ev.Status = "sent"
			return
		}
		if ev.Attempts >= ev.MaxAttempts {
			ev.Status = "dead"
		} else {
			ev.Status = "ready"
		}
		return
	}
}
