package p32

import (
	"context"
	"sync"
	"sync/atomic"
	"time"
)

type ScriptStore interface {
	EvalTokenBucket(ctx context.Context, key string, rate, burst float64, now time.Time) (bool, error)
}

type bucketState struct {
	tokens float64
	ts     time.Time
}

// MemoryLuaStore simulates single-threaded atomic Redis Lua execution.
type MemoryLuaStore struct {
	mu      sync.Mutex
	buckets map[string]bucketState
}

func NewMemoryLuaStore() *MemoryLuaStore {
	return &MemoryLuaStore{buckets: make(map[string]bucketState)}
}

func (m *MemoryLuaStore) EvalTokenBucket(ctx context.Context, key string, rate, burst float64, now time.Time) (bool, error) {
	if ctx.Err() != nil {
		return false, ctx.Err()
	}
	m.mu.Lock()
	defer m.mu.Unlock()
	b, ok := m.buckets[key]
	if !ok {
		b = bucketState{tokens: burst, ts: now}
	} else {
		elapsed := now.Sub(b.ts).Seconds()
		if elapsed > 0 {
			b.tokens = min(burst, b.tokens+elapsed*rate)
			b.ts = now
		}
	}
	if b.tokens < 1 {
		m.buckets[key] = b
		return false, nil
	}
	b.tokens -= 1
	m.buckets[key] = b
	return true, nil
}

type DistributedLimiter struct {
	remote         ScriptStore
	remoteBudget   time.Duration
	rate, burst    float64
	local          *MemoryLuaStore
	FallbackActive atomic.Int64
}

func NewDistributedLimiter(remote ScriptStore, remoteBudget time.Duration, rate, burst float64) *DistributedLimiter {
	return &DistributedLimiter{
		remote:       remote,
		remoteBudget: remoteBudget,
		rate:         rate,
		burst:        burst,
		local:        NewMemoryLuaStore(),
	}
}

func (d *DistributedLimiter) Allow(ctx context.Context, key string, now time.Time) bool {
	rCtx, cancel := context.WithTimeout(ctx, d.remoteBudget)
	defer cancel()
	ok, err := d.remote.EvalTokenBucket(rCtx, key, d.rate, d.burst, now)
	if err == nil {
		return ok
	}
	d.FallbackActive.Add(1)
	localOK, _ := d.local.EvalTokenBucket(context.Background(), key, d.rate, d.burst, now)
	return localOK
}
