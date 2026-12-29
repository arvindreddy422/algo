package p16

import (
	"errors"
	"sync"
)

var (
	ErrAccountNotFound = errors.New("account not found")
	ErrInsufficient    = errors.New("insufficient funds")
	ErrInvalidAmount   = errors.New("invalid amount")
)

type account struct {
	mu      sync.Mutex
	balance int64
}

type Ledger struct {
	mu       sync.RWMutex
	accounts map[string]*account
	idemMu   sync.Mutex
	idem     map[string]error
	idemDone map[string]bool
}

func NewLedger() *Ledger {
	return &Ledger{
		accounts: make(map[string]*account),
		idem:     make(map[string]error),
		idemDone: make(map[string]bool),
	}
}

func (l *Ledger) Create(id string, initial int64) {
	l.mu.Lock()
	defer l.mu.Unlock()
	l.accounts[id] = &account{balance: initial}
}

func (l *Ledger) Balance(id string) (int64, error) {
	l.mu.RLock()
	acc := l.accounts[id]
	l.mu.RUnlock()
	if acc == nil {
		return 0, ErrAccountNotFound
	}
	acc.mu.Lock()
	defer acc.mu.Unlock()
	return acc.balance, nil
}

func (l *Ledger) Transfer(idemKey, from, to string, amt int64) error {
	if amt <= 0 || from == to {
		return ErrInvalidAmount
	}
	if idemKey != "" {
		l.idemMu.Lock()
		if l.idemDone[idemKey] {
			err := l.idem[idemKey]
			l.idemMu.Unlock()
			return err
		}
		l.idemMu.Unlock()
	}

	l.mu.RLock()
	a := l.accounts[from]
	b := l.accounts[to]
	l.mu.RUnlock()
	if a == nil || b == nil {
		return ErrAccountNotFound
	}

	// Global ID lock ordering prevents AB-BA deadlocks
	first, second := a, b
	if from > to {
		first, second = b, a
	}
	first.mu.Lock()
	second.mu.Lock()
	var err error
	if a.balance < amt {
		err = ErrInsufficient
	} else {
		a.balance -= amt
		b.balance += amt
	}
	second.mu.Unlock()
	first.mu.Unlock()

	if idemKey != "" {
		l.idemMu.Lock()
		if !l.idemDone[idemKey] {
			l.idemDone[idemKey] = true
			l.idem[idemKey] = err
		}
		l.idemMu.Unlock()
	}
	return err
}
