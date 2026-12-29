# Level 8 — Pieces you are asked to write

Crisp invariants and minimal skeletons for timed Go machine-coding rounds. Speak 30 seconds before typing: **bound**, **close owner**, and **`ctx.Done()` exit path**.

Full problem specs, FR/NFR, hints, and `-race` checklists live in **[Go Coding Arena](/go-practice)**.

## 1. Concurrent Web Crawler
- **Invariant**: Single coordinator owns `seen` + `pending` + `inflight`. Workers only fetch and emit `found`; `nil` the send channel when `pending` is empty.
- **Trap**: Workers pushing back onto `jobs` deadlock when all workers block on send.
- Practice: [Problem #06](/go-practice/concurrent-web-crawler)

## 2. Deadlock-Free Ledger Transfer
- **Invariant**: Lock accounts in deterministic global ID order (`if a < b { lock(a); lock(b) }`), never transfer direction.
- **Trap**: Concurrent `Transfer(A, B)` and `Transfer(B, A)` causes AB-BA deadlock.
- Practice: [Problem #16](/go-practice/deadlock-free-ledger)

## 3. Slow-Consumer-Safe Pub/Sub
- **Invariant**: Non-blocking `select { case sub.ch <- msg: default: dropOrEvict() }` while holding `RLock`; `sync.Once` on unsubscribe/close.
- **Trap**: Blocking `sub.ch <- msg` under hub lock stalls every publisher and subscriber.
- Practice: [Problem #14](/go-practice/pubsub-broker-go)

## 4. TTL + O(1) LRU Cache
- **Invariant**: `sync.Mutex` (not `RWMutex`, because `Get` mutates LRU list), lazy expiry check on `Get`, periodic reaper goroutine stopped via `Close()`.
- **Trap**: Using `RLock()` in `Get()` races on doubly-linked list pointer swaps.
- Practice: [Problem #09](/go-practice/ttl-cache-reaper)

## 5. `singleflight` Request Coalescer
- **Invariant**: Lock map -> lookup `inFlight[key]` -> if present, unlock + `wg.Wait()`; if absent, insert `call` (`wg.Add(1)`), unlock, run `fn()`, `defer` map delete + `wg.Done()`.
- **Trap**: Holding map lock while executing `fn()` serializes all keys!
- Practice: [Problem #08](/go-practice/singleflight-coalescer)

## 6. Token-Bucket Rate Limiter (Sharded)
- **Invariant**: Lazy refill on `Allow(now)` (`tokens = min(burst, tokens + elapsed*rate)`), sharded across 32/64 buckets via FNV-1a hash—zero background ticker goroutines per tenant.
- **Trap**: Spawning 1 ticker goroutine per tenant leaks goroutines & memory.
- Practice: [Problem #12](/go-practice/sharded-rate-limiter)

## 7. 3-State Circuit Breaker
- **Invariant**: `Closed -> Open -> Half-Open` with monotonic `generation` counter so stale slow results from an older epoch never mutate the new state.
- **Trap**: Holding lock across upstream `fn()` call or forgetting `defer` decrement of `halfOpenInFlight` on panic.
- Practice: [Problem #13](/go-practice/circuit-breaker)

## 8. Delayed Heap Scheduler
- **Invariant**: `container/heap` ordered by `runAt` + single `time.Timer` + buffered-1 `wakeup` channel. Always `timer.Stop()` before resetting when an earlier job arrives.
- **Trap**: Polling with `time.Sleep` or spawning `time.AfterFunc` per task.
- Practice: [Problem #17](/go-practice/delayed-heap-scheduler)

## Exit Checklist
- Before coding any piece, state: **bound**, **close owner**, and **`ctx.Done()` exit path**.
- Verify every implementation with `go test -race -count=20 ./...`.

Next: [level-09-data.md](level-09-data.md).
