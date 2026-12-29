package p13

import (
	"errors"
	"sync"
	"time"
)

type State int

const (
	StateClosed State = iota
	StateOpen
	StateHalfOpen
)

var ErrCircuitOpen = errors.New("circuit breaker open")

type CircuitBreaker struct {
	mu               sync.Mutex
	state            State
	generation       uint64
	failures         int
	successes        int
	failureThreshold int
	openTimeout      time.Duration
	halfOpenMax      int
	halfOpenInFlight int
	openedAt         time.Time
	nowFn            func() time.Time
}

func NewCircuitBreaker(failureThreshold, halfOpenMax int, openTimeout time.Duration, nowFn func() time.Time) *CircuitBreaker {
	if nowFn == nil {
		nowFn = time.Now
	}
	return &CircuitBreaker{
		state:            StateClosed,
		failureThreshold: failureThreshold,
		halfOpenMax:      halfOpenMax,
		openTimeout:      openTimeout,
		nowFn:            nowFn,
	}
}

func (cb *CircuitBreaker) State() State {
	cb.mu.Lock()
	defer cb.mu.Unlock()
	if cb.state == StateOpen && cb.nowFn().Sub(cb.openedAt) >= cb.openTimeout {
		return StateHalfOpen
	}
	return cb.state
}

func (cb *CircuitBreaker) Execute(fn func() error) error {
	gen, isHalfOpen, err := cb.beforeCall()
	if err != nil {
		return err
	}
	var callErr error
	panicked := true
	defer func() {
		if panicked {
			cb.afterCall(gen, isHalfOpen, errors.New("panic"))
		}
	}()
	callErr = fn()
	panicked = false
	cb.afterCall(gen, isHalfOpen, callErr)
	return callErr
}

func (cb *CircuitBreaker) beforeCall() (uint64, bool, error) {
	cb.mu.Lock()
	defer cb.mu.Unlock()
	now := cb.nowFn()
	if cb.state == StateOpen {
		if now.Sub(cb.openedAt) < cb.openTimeout {
			return 0, false, ErrCircuitOpen
		}
		cb.state = StateHalfOpen
		cb.generation++
		cb.successes = 0
		cb.halfOpenInFlight = 0
	}
	if cb.state == StateHalfOpen {
		if cb.halfOpenInFlight >= cb.halfOpenMax {
			return 0, false, ErrCircuitOpen
		}
		cb.halfOpenInFlight++
		return cb.generation, true, nil
	}
	return cb.generation, false, nil
}

func (cb *CircuitBreaker) afterCall(gen uint64, wasHalfOpen bool, err error) {
	cb.mu.Lock()
	defer cb.mu.Unlock()
	if wasHalfOpen && cb.halfOpenInFlight > 0 && gen == cb.generation {
		cb.halfOpenInFlight--
	}
	if gen != cb.generation {
		return // stale result from previous epoch
	}
	if err == nil {
		if cb.state == StateHalfOpen {
			cb.successes++
			if cb.successes >= cb.halfOpenMax {
				cb.state = StateClosed
				cb.failures = 0
				cb.generation++
			}
		} else {
			cb.failures = 0
		}
		return
	}
	if cb.state == StateHalfOpen {
		cb.tripLocked()
		return
	}
	cb.failures++
	if cb.failures >= cb.failureThreshold {
		cb.tripLocked()
	}
}

func (cb *CircuitBreaker) tripLocked() {
	cb.state = StateOpen
	cb.openedAt = cb.nowFn()
	cb.generation++
	cb.failures = 0
	cb.halfOpenInFlight = 0
}
