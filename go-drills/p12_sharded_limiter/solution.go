package p12

import (
	"hash/fnv"
	"sync"
	"time"
)

const shardCount = 32

type bucket struct {
	tokens   float64
	lastSeen time.Time
}

type shard struct {
	mu      sync.Mutex
	buckets map[string]*bucket
}

type ShardedLimiter struct {
	shards [shardCount]shard
	rate   float64
	burst  float64
}

func NewShardedLimiter(ratePerSec, burst float64) *ShardedLimiter {
	l := &ShardedLimiter{rate: ratePerSec, burst: burst}
	for i := range l.shards {
		l.shards[i].buckets = make(map[string]*bucket)
	}
	return l
}

func (l *ShardedLimiter) shardFor(key string) *shard {
	h := fnv.New64a()
	_, _ = h.Write([]byte(key))
	return &l.shards[h.Sum64()%shardCount]
}

func (l *ShardedLimiter) Allow(key string, now time.Time) bool {
	s := l.shardFor(key)
	s.mu.Lock()
	defer s.mu.Unlock()

	b, ok := s.buckets[key]
	if !ok {
		b = &bucket{tokens: l.burst, lastSeen: now}
		s.buckets[key] = b
	} else {
		elapsed := now.Sub(b.lastSeen).Seconds()
		if elapsed > 0 {
			b.tokens = min(l.burst, b.tokens+elapsed*l.rate)
			b.lastSeen = now
		}
	}
	if b.tokens < 1 {
		return false
	}
	b.tokens -= 1
	return true
}

func (l *ShardedLimiter) EvictIdle(now time.Time, idleTTL time.Duration) int {
	removed := 0
	for i := range l.shards {
		s := &l.shards[i]
		s.mu.Lock()
		for k, b := range s.buckets {
			if now.Sub(b.lastSeen) > idleTTL {
				delete(s.buckets, k)
				removed++
			}
		}
		s.mu.Unlock()
	}
	return removed
}
