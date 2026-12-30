package pgredis_test

import (
	"context"
	"fmt"
	"os"
	"sync"
	"testing"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/redis/go-redis/v9"
)

func dsn() string {
	if v := os.Getenv("DATABASE_URL"); v != "" {
		return v
	}
	return "postgres://app:app@127.0.0.1:5432/appdb?sslmode=disable"
}

func redisAddr() string {
	if v := os.Getenv("REDIS_ADDR"); v != "" {
		return v
	}
	return "127.0.0.1:6379"
}

func TestLivePostgresOutbox_SkipLocked(t *testing.T) {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	cfg, err := pgxpool.ParseConfig(dsn())
	if err != nil {
		t.Fatal(err)
	}
	cfg.MaxConns = 10
	pool, err := pgxpool.NewWithConfig(ctx, cfg)
	if err != nil {
		t.Skipf("postgres unavailable: %v", err)
	}
	defer pool.Close()
	if err := pool.Ping(ctx); err != nil {
		t.Skipf("postgres ping failed (start docker compose up -d): %v", err)
	}

	_, _ = pool.Exec(ctx, `TRUNCATE orders, outbox RESTART IDENTITY`)

	// 1. Atomic Order + Outbox write (idempotent on idem_key)
	for i := range 6 {
		orderID := fmt.Sprintf("ord-%d", i)
		tx, err := pool.Begin(ctx)
		if err != nil {
			t.Fatal(err)
		}
		tag, err := tx.Exec(ctx,
			`INSERT INTO orders (id, amount_cents, idem_key) VALUES ($1, $2, $3) ON CONFLICT (idem_key) DO NOTHING`,
			orderID, 1500, "idem-"+orderID,
		)
		if err != nil {
			_ = tx.Rollback(ctx)
			t.Fatal(err)
		}
		if tag.RowsAffected() == 1 {
			_, err = tx.Exec(ctx, `INSERT INTO outbox (order_id, payload) VALUES ($1, $2)`, orderID, `{"event":"created"}`)
			if err != nil {
				_ = tx.Rollback(ctx)
				t.Fatal(err)
			}
		}
		if err := tx.Commit(ctx); err != nil {
			t.Fatal(err)
		}
	}

	// 2. Concurrent workers lease disjoint rows via FOR UPDATE SKIP LOCKED
	var mu sync.Mutex
	claimed := map[int64]int{}
	var wg sync.WaitGroup
	for range 3 {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for {
				tx, err := pool.Begin(ctx)
				if err != nil {
					return
				}
				var id int64
				err = tx.QueryRow(ctx, `
					UPDATE outbox
					SET status = 'leased', lease_until = now() + interval '30 seconds', attempts = attempts + 1
					WHERE id = (
						SELECT id FROM outbox
						WHERE status = 'ready' AND run_at <= now()
						ORDER BY run_at, id
						FOR UPDATE SKIP LOCKED
						LIMIT 1
					)
					RETURNING id`).Scan(&id)
				if err != nil {
					_ = tx.Rollback(ctx)
					return
				}
				_ = tx.Commit(ctx)

				mu.Lock()
				claimed[id]++
				mu.Unlock()

				_, _ = pool.Exec(ctx, `UPDATE outbox SET status = 'sent' WHERE id = $1`, id)
			}
		}()
	}
	wg.Wait()

	if len(claimed) != 6 {
		t.Fatalf("expected 6 leased events, got %d", len(claimed))
	}
}

var tokenBucketLua = redis.NewScript(`
local key = KEYS[1]
local rate, burst, now = tonumber(ARGV[1]), tonumber(ARGV[2]), tonumber(ARGV[3])
local data = redis.call("HMGET", key, "tokens", "ts")
local tokens = tonumber(data[1]) or burst
local ts = tonumber(data[2]) or now
tokens = math.min(burst, tokens + math.max(0, now - ts) * rate)
if tokens < 1 then
    redis.call("HMSET", key, "tokens", tokens, "ts", now)
    redis.call("PEXPIRE", key, math.ceil((burst / rate) * 1000))
    return 0
end
redis.call("HMSET", key, "tokens", tokens - 1, "ts", now)
redis.call("PEXPIRE", key, math.ceil((burst / rate) * 1000))
return 1
`)

func TestLiveRedisLuaLimiter(t *testing.T) {
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	rdb := redis.NewClient(&redis.Options{Addr: redisAddr()})
	defer rdb.Close()
	if err := rdb.Ping(ctx).Err(); err != nil {
		t.Skipf("redis unavailable (start docker compose up -d): %v", err)
	}

	key := fmt.Sprintf("rl:test:%d", time.Now().UnixNano())
	now := float64(time.Now().UnixMicro()) / 1e6

	for i := range 3 {
		allowed, err := tokenBucketLua.Run(ctx, rdb, []string{key}, 1, 3, now).Int()
		if err != nil || allowed != 1 {
			t.Fatalf("burst %d failed: allowed=%d err=%v", i, allowed, err)
		}
	}
	allowed, err := tokenBucketLua.Run(ctx, rdb, []string{key}, 1, 3, now).Int()
	if err != nil || allowed != 0 {
		t.Fatalf("expected 4th request denied, got allowed=%d err=%v", allowed, err)
	}
}
