import type { PracticeProblem } from "./types";

export const goProblemsPart2: PracticeProblem[] = [
  {
    number: 10,
    slug: "concurrent-task-queue",
    track: "go",
    title: "Concurrent In-Memory Task Queue (Retries, Backoff & DLQ)",
    tier: "Intermediate",
    difficulty: "Medium",
    timeboxMinutes: 75,
    topics: ["Worker Pool", "Exponential Backoff", "Dead-Letter Queue", "Idempotency"],
    summary: "LevelUpGo core project: concurrent task queue supporting bounded workers, per-task retry limits with context-aware backoff, DLQ routing, and graceful drain.",
    openingPrompt:
      "Build an in-memory concurrent Task Queue in Go where producers enqueue jobs (`TaskID`, `Payload`, `MaxRetries`), workers execute handlers concurrently, transient failures retry with backoff, and permanent failures move to a Dead-Letter Queue.",
    generalConversation: [
      {
        question: "Should a failing task block a worker goroutine during its retry backoff?",
        answer: "Good catch! For short backoffs in simple queues you can sleep with `ctx.Done()`, or even better, re-schedule via a delayed timer/heap so workers stay free for healthy jobs!",
      },
      {
        question: "What if the same `TaskID` is enqueued twice?",
        answer: "Deduplicate active/completed task IDs or document at-least-once vs. idempotent behavior cleanly.",
      },
    ],
    functionalRequirements: [
      "`Enqueue(ctx, Task) error`, `RegisterHandler(taskType, HandlerFunc)`, `InspectDLQ() []DeadLetter`.",
      "Retry failing tasks up to `MaxRetries` with exponential backoff + jitter; move exhausted tasks to DLQ with error history.",
      "`Shutdown(ctx)` stops new enqueues and drains active jobs cleanly.",
    ],
    nonFunctionalRequirements: [
      "Recover panics inside `HandlerFunc` as task failures instead of crashing workers.",
      "Zero goroutine leaks and zero races under `go test -race ./...`.",
    ],
    outOfScope: ["External Redis/Postgres durability (covered in Month 2 flagship!)."],
    followUps: [
      "How would you persist this queue in PostgreSQL using `SELECT FOR UPDATE SKIP LOCKED` across multiple Go worker pods?",
      "How do you prevent a 'poison pill' task from consuming all retry slots repeatedly?",
    ],
    hints: [
      {
        level: 1,
        title: "Separate Queue Dispatch from Retry Tracking",
        content: "Track `attempt int` on `taskEnvelope`. On error, if `attempt < maxRetries`, compute `backoff(attempt)` and re-enqueue (respecting `ctx.Done()`).",
      },
      {
        level: 2,
        title: "Never Block Shutdown on Long Backoffs",
        content: "Select on `ctx.Done()` during backoff timers; on shutdown cancellation, move interrupted tasks cleanly or return `ctx.Err()`.",
      },
      {
        level: 3,
        title: "Thread-Safe Metrics & DLQ",
        content: "Track `processed`, `retried`, `dlqCount` with `atomic.Int64` and guard the `dlq []DeadLetter` slice with a `sync.Mutex`.",
      },
    ],
    useChecklist: [
      "Bounded worker pool + panic `recover()` around handlers",
      "Context-aware retry backoff + DLQ slice with error metadata",
      "`atomic.Int64` counters + `-race` stress tests",
    ],
    avoidChecklist: [
      "Infinite retry loops without `MaxRetries` cap",
      "Dropping tasks silently without DLQ visibility",
    ],
    references: [
      { title: "Go Machine Coding #03 & #10", href: "/go-machine-coding", kind: "Solution" },
      { title: "Postgres Internals: SKIP LOCKED", href: "/internals", kind: "Architecture" },
    ],
  },
  {
    number: 11,
    slug: "billing-idempotency-api",
    track: "go",
    title: "Billing & Wallet HTTP API (Transactions, Idempotency & Limits)",
    tier: "Intermediate",
    difficulty: "Medium",
    timeboxMinutes: 75,
    topics: ["net/http", "Idempotency-Key", "Integer Cents", "slog", "Rate Limiting"],
    summary: "LevelUpGo core project: framework-free Go HTTP Billing API handling account charges/refunds, idempotency-key deduplication, per-tenant limits, and atomic state.",
    openingPrompt:
      "Build a framework-free Go HTTP Billing API (`net/http`, `log/slog`) supporting account creation, charges, refunds, and strict `Idempotency-Key` safety under concurrent retries.",
    generalConversation: [
      {
        question: "What happens if a client sends two concurrent `POST /charges` with the exact same `Idempotency-Key`?",
        answer: "Only ONE charge may execute! The second concurrent request either receives `409 Conflict (in-flight)` or waits and returns the exact cached receipt—and if the payload body differs for the same key, return `422 Unprocessable Entity`!",
      },
      {
        question: "Can we use `float64` for amounts?",
        answer: "Never—use `int64` minor units (`amount_cents`) everywhere.",
      },
    ],
    functionalRequirements: [
      "`POST /accounts`, `GET /accounts/{id}`, `POST /charges` (requires `Idempotency-Key` header), `POST /refunds`.",
      "Validate `amount_cents > 0`, sufficient balance / refundable cap, and payload hash match on idempotent replay.",
      "Enforce basic per-tenant rate limit returning `429 Too Many Requests` + `Retry-After`.",
    ],
    nonFunctionalRequirements: [
      "Framework-free stdlib `net/http` + `log/slog` structured JSON logs (`request_id`, `tenant_id`, `status`, `latency_ms`).",
      "Concurrent duplicate-charge test under `go test -race` verifies balance is debited exactly once.",
    ],
    outOfScope: ["Stripe SDK integration or multi-region Postgres sharding (design repository interface cleanly for `pgx`)."],
    followUps: [
      "How would you implement the `Store` interface in PostgreSQL (`BEGIN`, `INSERT ... ON CONFLICT`, `SELECT ... FOR UPDATE`)?",
      "What if an in-flight request crashes midway—how do you avoid leaving the `Idempotency-Key` stuck in `IN_PROGRESS` forever?",
    ],
    hints: [
      {
        level: 1,
        title: "Repository / Store Port",
        content: "Define a `BillingStore` interface so handlers stay thin and testable with an in-memory concurrent store (and cleanly swappable to `pgx`!).",
      },
      {
        level: 2,
        title: "Idempotency State Machine",
        content: "Store `idemRecord{payloadHash, state: inFlight|done, statusCode, body}`. Atomically insert `inFlight` under lock before charging; reject payload mismatch with `422` and concurrent duplicate with `409`.",
      },
      {
        level: 3,
        title: "Middleware Chain in Stdlib Go",
        content: "Compose clean `func(http.Handler) http.Handler` middlewares: `withRequestID` -> `withSlog` -> `withRateLimit` -> `mux`.",
      },
    ],
    useChecklist: [
      "`int64` cents + `Idempotency-Key` payload-hash verification",
      "Stdlib `http.ServeMux` + `log/slog` + middleware chaining",
      "`BillingStore` interface decoupling HTTP from storage/locking",
    ],
    avoidChecklist: [
      "Checking idempotency outside the transaction/lock (TOCTOU double-charge!)",
      "Reusing an `Idempotency-Key` with a different amount without rejecting `422`",
    ],
    references: [
      { title: "Go Level 7: HTTP Services", href: "/golang/level-07-http", kind: "Guide" },
      { title: "Go Level 9: Data & Transactions", href: "/golang/level-09-data", kind: "Guide" },
      { title: "HLD: Idempotent Payment Service", href: "/hld", kind: "Architecture" },
    ],
  },
  {
    number: 12,
    slug: "sharded-rate-limiter",
    track: "go",
    title: "32-Shard Per-Tenant Token-Bucket Rate Limiter",
    tier: "Advanced",
    difficulty: "Hard",
    timeboxMinutes: 75,
    topics: ["Sharded Locks", "FNV-1a Hash", "Token Bucket", "Benchmarks", "Context Reaper"],
    summary: "Classic 45–60 min Go backend round: build a low-contention 32-shard token-bucket limiter with lazy refill, Retry-After headers, stale eviction, and benchmarks.",
    openingPrompt:
      "Implement a high-throughput, thread-safe per-tenant Token Bucket rate limiter in Go that minimizes lock contention across tenants and cleans up idle tenant entries.",
    generalConversation: [
      {
        question: "Why 32/64 shards instead of one global `sync.Mutex` or `sync.Map`?",
        answer: "One global mutex serializes Tenant A and Tenant B; `sync.Map` still needs per-bucket synchronization for read-modify-write token math. 32 shards with FNV-1a hashing cut contention by ~32×!",
      },
      {
        question: "What benchmark proof should we run?",
        answer: "`go test -bench=. -benchmem -race` comparing 1 shard vs. 32 shards under `b.RunParallel`!",
      },
    ],
    functionalRequirements: [
      "`Allow(tenantID string) Decision` returning `Allowed`, `Remaining`, and `RetryAfter time.Duration`.",
      "Support lazy token refill (`elapsed * rate`) capped at burst `capacity`.",
      "Background reaper evicts tenants idle longer than `idleTTL` (stopped via `ctx.Done()`).",
    ],
    nonFunctionalRequirements: [
      "Zero allocation in hot path (`Allow`) when hashing `tenantID` (use `fnv.New32a` or inline FNV-1a loop without `[]byte(string)` heap allocs!).",
      "Pass `go test -race` and `b.RunParallel` benchmarks cleanly.",
    ],
    outOfScope: ["Redis Cluster distributed Lua script (discuss as extension)."],
    followUps: [
      "How do you prevent an attacker sending 10 million random `X-Tenant-ID` headers from OOMing the limiter?",
      "Show how to wrap this in `net/http` middleware returning `429` + `Retry-After`.",
    ],
    hints: [
      {
        level: 1,
        title: "Zero-Alloc FNV-1a Shard Index",
        content: "Hash `tenantID` byte-by-byte with inline FNV-1a (`h = 2166136261; for i := 0; i < len(s); i++ { h = (h ^ uint32(s[i])) * 16777619 }`) and select `shards[h & 31]`.",
      },
      {
        level: 2,
        title: "Lazy Refill Formula",
        content: "Inside `shard.mu.Lock()`: `now := clock(); elapsed := now.Sub(b.last).Seconds(); b.tokens = min(cap, b.tokens + elapsed*rate); b.last = now`.",
      },
      {
        level: 3,
        title: "Shard-by-Shard Eviction",
        content: "When sweeping stale buckets, iterate `shard` 0..31 locking one shard at a time so sweeping never freezes the whole limiter.",
      },
      {
        level: 4,
        title: "Parallel Benchmark Proof",
        content: "Write `BenchmarkLimiterParallel` with `b.RunParallel` formatting `fmt.Sprintf(\"tenant-%d\", i%100)` to prove sharding scales across cores.",
      },
    ],
    useChecklist: [
      "32/64 shards with inline zero-alloc FNV-1a hashing",
      "Lazy `elapsed * rate` refill + `RetryAfter` calculation",
      "Per-shard eviction reaper stopped via `ctx.Done()`",
      "`b.RunParallel` benchmark + `-race` verification",
    ],
    avoidChecklist: [
      "Single global mutex on `Allow()`",
      "One background refill goroutine per tenant (leaks goroutines!)",
      "Allocating `[]byte(tenantID)` on every `Allow()` hot-path call",
    ],
    references: [
      { title: "Go Machine Coding #07: 32-Shard Rate Limiter", href: "/go-machine-coding", kind: "Solution" },
      { title: "Concurrency Lab #02: Sharded Lock Simulation", href: "/go-concurrency-labs", kind: "Concurrency" },
      { title: "Flagship Blueprint: sentinel-gw", href: "/projects-blueprint", kind: "Architecture" },
    ],
  },
  {
    number: 13,
    slug: "circuit-breaker",
    track: "go",
    title: "3-State Circuit Breaker (Closed -> Open -> Half-Open)",
    tier: "Advanced",
    difficulty: "Hard",
    timeboxMinutes: 75,
    topics: ["State Machine", "Half-Open Probe", "Injected Clock", "Resilience"],
    summary: "Implement a concurrency-safe 3-state circuit breaker preventing cascading upstream failures, with bounded half-open probes and httptest fault simulation.",
    openingPrompt:
      "Design and implement a `CircuitBreaker` in Go (`Execute(ctx, fn)`) that trips `Open` after consecutive upstream failures, fails fast during cooldown, and recovers cleanly through `Half-Open` probes.",
    generalConversation: [
      {
        question: "In `Half-Open` state, what happens if 50 concurrent requests arrive at the exact moment cooldown expires?",
        answer: "Great question! You MUST cap `Half-Open` probes (e.g., `maxHalfOpenProbes = 1` or `2`); the other 48 requests must still fail fast with `ErrCircuitOpen`!",
      },
      {
        question: "Should `context.Canceled` from the *caller* trip the circuit breaker?",
        answer: "No—distinguish caller cancellation vs. real upstream failures (configurable `isFailure(err)` predicate).",
      },
    ],
    functionalRequirements: [
      "States: `Closed` (count failures -> trip at `failureThreshold`), `Open` (reject immediately until `openTimeout`), `Half-Open` (allow up to `maxProbes`; succeed `successThreshold` -> `Closed`, any failure -> `Open`).",
      "Return `ErrCircuitOpen` when open or probe cap reached.",
      "Expose current state and metrics hook on state transitions.",
    ],
    nonFunctionalRequirements: [
      "Lock only around state inspection (`beforeCall`) and result recording (`afterCall`)—NEVER hold the mutex while `fn()` runs!",
      "Injected `nowFn` for zero-sleep deterministic state transition tests.",
    ],
    outOfScope: ["Distributed shared breaker state across pods."],
    followUps: [
      "How do you handle a panicked `fn()` inside `Execute` so `halfOpenInFlight` doesn't leak above 0 forever?",
      "When would you switch from consecutive failure count to a rolling sliding-window failure percentage (e.g. `> 50%` over last 20 calls)?",
    ],
    hints: [
      {
        level: 1,
        title: "Two Short Critical Sections (`beforeCall` + `afterCall`)",
        content: "`beforeCall()` locks `cb.mu`, transitions `Open -> HalfOpen` if `now >= openUntil`, checks `halfOpenInFlight < maxProbes`, increments `halfOpenInFlight`, unlocks, and returns a `generation` ID!",
      },
      {
        level: 2,
        title: "Stale Result Guard (`generation`)",
        content: "If `fn()` takes 4 seconds and the state already transitioned before it finished, comparing `gen == cb.generation` in `afterCall()` prevents an old failure from corrupting a new `Closed` epoch!",
      },
      {
        level: 3,
        title: "Panic-Safe `halfOpenInFlight` Decrement",
        content: "Wrap `afterCall` in `defer` or record `ok := false` before calling `fn()` so even a panic decrements `halfOpenInFlight` cleanly.",
      },
      {
        level: 4,
        title: "Fault-Injection Simulation",
        content: "Use `httptest.NewServer` returning `500` for the first 5 calls, then `200`, advancing a `fakeClock` past `openTimeout` to prove `Closed -> Open -> Half-Open -> Closed`.",
      },
    ],
    useChecklist: [
      "Short mutex locks before/after `fn()` (never during I/O)",
      "Bounded `halfOpenInFlight` probe cap + `generation` epoch counter",
      "Injected `nowFn` + panic-safe `afterCall` cleanup",
    ],
    avoidChecklist: [
      "Holding `cb.mu.Lock()` across `fn(ctx)`",
      "Letting 100 concurrent requests stampede an upstream in `Half-Open`",
      "Tripping the breaker on client `context.Canceled`",
    ],
    references: [
      { title: "Go Machine Coding #08: Circuit Breaker", href: "/go-machine-coding", kind: "Solution" },
      { title: "Flagship Blueprint: Resilience Chain", href: "/projects-blueprint", kind: "Architecture" },
    ],
  },
  {
    number: 14,
    slug: "pubsub-broker-go",
    track: "go",
    title: "Concurrent Go Pub/Sub Broker (Slow-Consumer Isolation)",
    tier: "Advanced",
    difficulty: "Hard",
    timeboxMinutes: 75,
    topics: ["Channels", "Fan-Out", "Slow Consumer Policy", "Unsubscribe Safety"],
    summary: "Build a topic-based Go Pub/Sub broker where publishing never deadlocks on a slow or disconnected subscriber, with clean unsubscribe and shutdown.",
    openingPrompt:
      "Implement an in-memory `Broker[T]` in Go supporting `Subscribe(topic, bufSize)`, `Unsubscribe`, `Publish(ctx, topic, msg)`, and `Close()`—ensuring one slow subscriber never blocks `Publish` to fast subscribers.",
    generalConversation: [
      {
        question: "What should happen when a subscriber's buffered channel is full?",
        answer: "Support a configurable slow-consumer policy: either **non-blocking drop + increment dropped metric** (default for real-time feeds) or **drop-oldest**, never blocking `Publish` forever!",
      },
      {
        question: "Who closes a subscriber's channel—`Publish` or `Unsubscribe`/`Close`?",
        answer: "Guard closing with `sync.Once` or `mu.Lock()` + remove from map *before* closing, and never send to a closed subscriber channel!",
      },
    ],
    functionalRequirements: [
      "`Subscribe(topic string, bufSize int) (sub *Subscription, err error)` returning a read-only `<-chan T`.",
      "`Publish(topic string, msg T) PublishStats` delivers to all current subscribers without blocking on any single slow subscriber.",
      "`Unsubscribe` & `Broker.Close()` close subscriber channels cleanly once.",
    ],
    nonFunctionalRequirements: [
      "Zero panics (`send on closed channel` or `close of closed channel`) under concurrent `Publish` + `Unsubscribe` + `Close` stress tests with `-race`.",
      "Track `delivered` and `dropped` counts per subscriber.",
    ],
    outOfScope: ["Networked NATS/Kafka clustering."],
    followUps: [
      "Why does holding `b.mu.RLock()` while copying the subscriber slice and sending non-blockingly (`select { case sub.ch <- msg: default: }`) work—and what if `Unsubscribe` runs simultaneously?",
      "How do you add wildcard topic matching (`orders.*`) efficiently?",
    ],
    hints: [
      {
        level: 1,
        title: "Keep `sub.mu` or Hold `b.mu.RLock` Across Non-Blocking Send",
        content: "Because `select { case sub.ch <- msg: default: }` never blocks, holding `b.mu.RLock()` while iterating `topics[topic]` guarantees `Unsubscribe` (`b.mu.Lock()`) cannot `close(sub.ch)` concurrently with a send!",
      },
      {
        level: 2,
        title: "Idempotent Unsubscribe with `sync.Once`",
        content: "Wrap `close(sub.ch)` inside `sub.closeOnce.Do(...)` after removing `sub` under `b.mu.Lock()` so double-unsubscribe or `Unsubscribe` + `Broker.Close()` never panics.",
      },
      {
        level: 3,
        title: "Wildcard or Sharded Topics",
        content: "Keep per-topic `RWMutex` or shard by topic name if hot topics contend with unrelated topics.",
      },
    ],
    useChecklist: [
      "Non-blocking `select { case sub.ch <- msg: default: }` for slow-consumer isolation",
      "Idempotent `closeOnce` + lock-protected unsubscribe",
      "Concurrent `Publish` + `Subscribe` + `Unsubscribe` `-race` stress test",
    ],
    avoidChecklist: [
      "Blocking send `sub.ch <- msg` inside `Publish` (one hung subscriber freezes the whole broker!)",
      "Closing `sub.ch` while another goroutine may still hold a reference and send without synchronization",
    ],
    references: [
      { title: "Concurrency Lab #03 & #04: Channel Close & select", href: "/go-concurrency-labs", kind: "Concurrency" },
      { title: "Go Level 5: Concurrency", href: "/golang/level-05-concurrency", kind: "Guide" },
    ],
  },
  {
    number: 15,
    slug: "sharded-metrics-aggregator",
    track: "go",
    title: "High-Throughput Sharded Metrics / Event Aggregator",
    tier: "Advanced",
    difficulty: "Hard",
    timeboxMinutes: 75,
    topics: ["Sharding", "sync.Pool", "Batch Flush", "pprof / Benchmarks", "Backpressure"],
    summary: "Build a concurrent event/metrics ingestion aggregator with sharded buffers, periodic batch flushing, sync.Pool allocation minimization, and pprof benchmarks.",
    openingPrompt:
      "Design an in-process high-throughput event & metrics aggregator in Go (`Ingest(event)` + periodic `Flush(batch)`) that sustains tens of thousands of concurrent writes with minimal GC pressure.",
    generalConversation: [
      {
        question: "What happens if the downstream sink (`Flush`) slows down and buffers fill up?",
        answer: "Apply bounded backpressure (drop newest or return `ErrBufferFull`) rather than letting memory grow unboundedly!",
      },
      {
        question: "How do we prove allocation and contention efficiency?",
        answer: "Run `go test -bench=. -benchmem` and inspect `allocs/op`, eliminating hot-path slice/struct allocations via `sync.Pool` or pre-allocated ring buffers.",
      },
    ],
    functionalRequirements: [
      "`Ingest(ctx, Event) error` writes events safely from hundreds of goroutines.",
      "Flush automatically when batch reaches `maxBatchSize` OR `flushInterval` elapses (whichever comes first).",
      "`Close(ctx)` flushes all buffered events before returning.",
    ],
    nonFunctionalRequirements: [
      "Swap active slice under lock (O(1) pointer swap) so sink `Flush(batch)` executes outside lock!",
      "Minimize heap allocations in `Ingest` verified via `go test -benchmem`.",
    ],
    outOfScope: ["Disk WAL or OTLP protobuf wire encoding."],
    followUps: [
      "Why is double-buffering (swapping `activeBuf` with a fresh/pooled slice under lock) dramatically faster than copying elements?",
      "When does `sync.Pool` help vs. hurt (e.g. pooled slices holding large underlying arrays)?",
    ],
    hints: [
      {
        level: 1,
        title: "Double-Buffering Slice Swap",
        content: "Hold `buf []Event` under `mu`. On flush, swap `batch := a.buf; a.buf = getCleanSliceFromPool(); mu.Unlock()`, then pass `batch` to sink and return cleared slice (`batch[:0]`) to pool.",
      },
      {
        level: 2,
        title: "Dual Trigger: Size OR Ticker",
        content: "When `len(a.buf) >= maxBatchSize`, signal a buffered-1 `flushNowCh` non-blockingly (`select { case ch <- struct{}{}: default: }`) so the flusher wakes early.",
      },
      {
        level: 3,
        title: "Resetting Pooled Slices Safely",
        content: "Before `pool.Put(s)`, zero references inside `s` if `Event` contains pointers/strings (`clear(s)` in Go 1.21+), and drop oversized slices (`cap(s) > maxKeepCap`) so one spike doesn't pin memory forever.",
      },
    ],
    useChecklist: [
      "O(1) slice swap under lock + flush I/O outside lock",
      "Dual trigger (`maxBatchSize` signal OR `time.NewTicker`)",
      "`sync.Pool` + `clear(batch)` + `-benchmem` verification",
    ],
    avoidChecklist: [
      "Holding mutex during downstream HTTP/DB batch write",
      "Pooling unboundedly grown slices without a `cap` ceiling",
    ],
    references: [
      { title: "Go Level 6: Runtime, GC & pprof", href: "/golang/level-06-runtime", kind: "Guide" },
      { title: "Concurrency Lab #02: Sharded Locks", href: "/go-concurrency-labs", kind: "Concurrency" },
    ],
  },
  {
    number: 16,
    slug: "deadlock-free-ledger",
    track: "go",
    title: "Deadlock-Free Concurrent Ledger (Ordered Locks & Idempotency)",
    tier: "Capstone",
    difficulty: "Hard",
    timeboxMinutes: 90,
    topics: ["Ordered Locking", "Idempotency", "Int64 Cents", "Audit Invariant", "Race Stress"],
    summary: "Build a concurrent multi-account financial ledger that sustains bidirectional transfers (A->B and B->A simultaneously) with zero deadlocks and invariant conservation.",
    openingPrompt:
      "Implement a concurrent in-memory `Ledger` in Go supporting `CreateAccount`, `Transfer(ctx, idempotencyKey, fromID, toID, amountCents)`, and `TotalBalance()`—proving zero deadlocks and exact money conservation under heavy contention.",
    generalConversation: [
      {
        question: "What invariant must always hold even during concurrent transfers and audits?",
        answer: "`sum(all balances)` remains constant across transfers, no balance ever goes negative, and `Transfer(A->B)` + `Transfer(B->A)` running in 100 goroutines never deadlock!",
      },
      {
        question: "What if the same `idempotencyKey` is sent concurrently with different parameters?",
        answer: "Return `ErrIdempotencyMismatch`; if identical and already completed, return the cached transfer receipt!",
      },
    ],
    functionalRequirements: [
      "Reject `amountCents <= 0`, `fromID == toID`, missing accounts, and insufficient funds.",
      "Maintain immutable `Entry` audit log alongside account balances.",
      "Guarantee `IdempotencyKey` deduplication across concurrent retries.",
    ],
    nonFunctionalRequirements: [
      "Canonical lock ordering (`if from.id < to.id` lock `from` then `to`, else `to` then `from`) instead of one coarse global ledger lock!",
      "1,000+ concurrent bidirectional transfers under `go test -race` asserting zero deadlocks and exact conserved sum.",
    ],
    outOfScope: ["Distributed 2PC / Saga across microservices."],
    followUps: [
      "How do you compute a consistent `TotalBalance()` snapshot across all accounts without deadlocking with `Transfer`?",
      "Explain how this maps directly to PostgreSQL `SELECT ... FROM accounts WHERE id IN ($1, $2) ORDER BY id FOR UPDATE`!",
    ],
    hints: [
      {
        level: 1,
        title: "Account Map Lock vs. Per-Account Lock",
        content: "Guard the `accounts map[string]*Account` lookup with `ledger.mu.RLock()`, copy pointers `a, b`, release `ledger.mu.RUnlock()`, then lock `first, second` in sorted `ID` order!",
      },
      {
        level: 2,
        title: "Consistent Global Audit Lock Order",
        content: "If `TotalBalance()` locks accounts in sorted `ID` order (matching `Transfer`'s ascending ID lock order), global audits can NEVER deadlock with concurrent transfers!",
      },
      {
        level: 3,
        title: "Idempotency Before Account Locks",
        content: "Check/reserve `idempotencyKey` in an `idemMu` map *before* locking accounts; never hold `idemMu` while acquiring account locks (or keep lock hierarchy strictly `idemMu -> accLow -> accHigh`).",
      },
    ],
    useChecklist: [
      "Canonical ascending `ID` lock order (`first.mu.Lock(); second.mu.Lock()`)",
      "Consistent global lock hierarchy (`idemMu` -> sorted `acc.mu`)",
      "`int64` cents + 1,000-goroutine bidirectional `-race` conservation test",
    ],
    avoidChecklist: [
      "Locking `from.mu` then `to.mu` in caller argument order (guaranteed AB/BA deadlock!)",
      "Holding `ledger.mu` exclusively across the whole transfer (zero parallelism)",
    ],
    references: [
      { title: "Go Machine Coding #09: Deadlock-Free Ledger", href: "/go-machine-coding", kind: "Solution" },
      { title: "Postgres Internals: Locking & Deadlocks", href: "/internals", kind: "Architecture" },
    ],
  },
  {
    number: 17,
    slug: "delayed-heap-scheduler",
    track: "go",
    title: "Zero-Busy-Wait Delayed Task Scheduler (container/heap + Timer)",
    tier: "Capstone",
    difficulty: "Hard",
    timeboxMinutes: 90,
    topics: ["container/heap", "time.Timer", "Worker Pool", "Cancellation", "Shutdown"],
    summary: "Deep Go capstone: build a single-dispatcher delayed task scheduler using container/heap, time.NewTimer wakeup signaling, task cancellation, and bounded workers.",
    openingPrompt:
      "Design a delayed task scheduler in Go (`ScheduleAt`, `ScheduleAfter`, `Cancel`, `Shutdown`) backed by `container/heap` and a bounded worker pool—with zero polling tickers.",
    generalConversation: [
      {
        question: "If the earliest task is 1 hour away and someone calls `ScheduleAfter(50ms, fn)`, how does the dispatcher wake up?",
        answer: "Push onto the min-heap and signal a `wakeupCh` (`chan struct{}` buffered 1) so the dispatcher recalculates `time.NewTimer(untilNext)` immediately!",
      },
      {
        question: "How does `Cancel(taskID)` work in `O(1)` or `O(log N)`?",
        answer: "Either store `index` on the heap item for `heap.Remove(h, item.index)` in `O(log N)` OR mark `cancelled` lazily (and `heap.Remove` avoids memory retention for long-cancelled tasks!).",
      },
    ],
    functionalRequirements: [
      "`ScheduleAt(runAt time.Time, fn func(context.Context)) (TaskID, error)` and `ScheduleAfter(d time.Duration, fn)`.",
      "`Cancel(id TaskID) bool` returning `true` if cancelled before dispatch.",
      "`Shutdown(ctx)` cancels dispatcher timer, stops accepting tasks, and waits for active workers.",
    ],
    nonFunctionalRequirements: [
      "Zero busy-wait polling (`time.NewTicker(10ms)` is forbidden!).",
      "Use `container/heap` with `index` tracking + `time.Timer` properly stopped/drained before reset.",
      "Dispatch task execution to a bounded worker pool—never block the timer loop on `fn`.",
    ],
    outOfScope: ["Distributed cron consensus (Raft/etcd)."],
    followUps: [
      "Why is `heap.Remove` better than lazy cancellation when users schedule and cancel millions of 24-hour TTL timeouts?",
      "What happens to `time.Timer` firing between unlocking and `select` in Go <1.23 vs Go 1.23+ (timer channel GC/reset fixes)?",
    ],
    hints: [
      {
        level: 1,
        title: "`container/heap` Interface + `index` Field",
        content: "Keep `index int` on `scheduledTask` updated in `Swap` and `Push`/`Pop` so `Cancel` can call `heap.Remove(&s.pq, task.index)` in O(log N)!",
      },
      {
        level: 2,
        title: "Dispatcher Loop With Buffered-1 Wakeup",
        content: "In dispatcher goroutine: lock heap, peek `h[0]`. If empty, wait on `select { case <-wakeup: case <-ctx.Done(): }`. Else compute `d := time.Until(h[0].runAt)`: if `d <= 0`, pop & send to worker pool; else arm `timer := time.NewTimer(d)` and `select` on `timer.C`, `wakeup`, `ctx.Done()`!",
      },
      {
        level: 3,
        title: "Always `timer.Stop()` When Woken Early",
        content: "If `<-wakeup` or `<-ctx.Done()` fires before `timer.C`, call `timer.Stop()` so timers don't accumulate.",
      },
      {
        level: 4,
        title: "Injected Clock + Deterministic Verification",
        content: "Keep `ScheduleAfter(10ms..50ms)` integration tests verifying execution order (out-of-order submissions run in chronological `runAt` order) and `Cancel` preventing execution under `-race`.",
      },
    ],
    useChecklist: [
      "`container/heap` with `index` field for O(log N) `heap.Remove`",
      "Buffered-1 `wakeupCh` + `time.NewTimer` (zero polling!)",
      "Separate bounded worker pool executing tasks outside heap lock",
    ],
    avoidChecklist: [
      "`time.NewTicker(10 * time.Millisecond)` polling loop",
      "Calling `fn(ctx)` inside the dispatcher goroutine",
      "Forgetting to stop timers on early wakeup / shutdown",
    ],
    references: [
      { title: "Go Machine Coding #10: Heap Scheduler", href: "/go-machine-coding", kind: "Solution" },
      { title: "Go Level 5: Concurrency", href: "/golang/level-05-concurrency", kind: "Guide" },
    ],
  },
  {
    number: 18,
    slug: "mini-api-gateway",
    track: "go",
    title: "Capstone: Load-Shedding Reverse Proxy Gateway",
    tier: "Capstone",
    difficulty: "Hard",
    timeboxMinutes: 90,
    topics: ["httputil.ReverseProxy", "Load Shedding", "Rate Limiter", "Circuit Breaker", "Graceful Drain"],
    summary: "Full Month-2 flagship micro-version: build a concurrency-bounded reverse proxy with sharded rate limiting, semaphore load shedding (503), circuit breaking, and graceful shutdown.",
    openingPrompt:
      "Build a production-grade mini API Gateway in Go (`httputil.ReverseProxy`) protecting an upstream service with a per-tenant rate limiter, bounded concurrency load shedder, circuit breaker, and graceful shutdown.",
    generalConversation: [
      {
        question: "In what order should middleware defenses run on an incoming request?",
        answer: "1) Request ID + recovery/logging -> 2) Rate limiter (`429`) -> 3) Bounded concurrency load shedder (`503` if saturated) -> 4) Circuit breaker (`503` if upstream dead) -> 5) `httputil.ReverseProxy`!",
      },
      {
        question: "What `http.Transport` settings matter on the reverse proxy?",
        answer: "Never use `http.DefaultTransport` defaults blindly: tune `MaxIdleConns`, `MaxIdleConnsPerHost`, `DialContext` timeout, and `ResponseHeaderTimeout`!",
      },
    ],
    functionalRequirements: [
      "Proxy requests to configurable upstream with custom `http.Transport` connection pooling.",
      "Enforce per-tenant token-bucket rate limit (`429` + `Retry-After`) and max concurrent in-flight semaphore (`503` fast fail respecting `r.Context().Done()`).",
      "Trip circuit breaker on upstream 5xx/timeouts and expose `/healthz`, `/readyz`, `/metrics` on a separate admin mux.",
    ],
    nonFunctionalRequirements: [
      "Strip untrusted spoofed headers (`X-Forwarded-*`, `X-Internal-*`) before forwarding.",
      "End-to-end `httptest` suite proving: `429` on burst, `503` on concurrency saturation, circuit opening on upstream 500s, and `200` completion on graceful `SIGTERM` drain.",
    ],
    outOfScope: ["mTLS cert rotation via SIGHUP and OpenTelemetry Jaeger exporter (full `sentinel-gw` extensions)."],
    followUps: [
      "How do you add `singleflight` GET caching cleanly in front of the load shedder?",
      "How do you profile this gateway under `k6` with `/debug/pprof` to eliminate per-request allocations?",
    ],
    hints: [
      {
        level: 1,
        title: "Buffered Semaphore Load Shedder",
        content: "Use `sem := make(chan struct{}, maxInFlight)`. Acquire via `select { case sem <- struct{}{}: defer func(){ <-sem }(); case <-time.After(acquireWait): write503(); return; case <-r.Context().Done(): return }`.",
      },
      {
        level: 2,
        title: "Custom `ReverseProxy` ErrorHandler",
        content: "Set `proxy.ErrorHandler` to return clean `502`/`504` JSON without leaking internal upstream IP/stack details—and feed upstream 5xx/dial errors back to the circuit breaker!",
      },
      {
        level: 3,
        title: "Dual Listeners (Public vs. Admin)",
        content: "Never register `/debug/pprof` or `/metrics` on the public proxy `ServeMux`; attach them strictly to an internal `127.0.0.1:9090` server.",
      },
      {
        level: 4,
        title: "Transport Pool Sizing",
        content: "Go's default `MaxIdleConnsPerHost` is only `2`! Set `MaxIdleConnsPerHost: 100` so high-concurrency proxying reuses keep-alive sockets instead of hitting TIME_WAIT port exhaustion.",
      },
    ],
    useChecklist: [
      "Ordered defense chain (`RateLimit -> LoadShedder -> CircuitBreaker -> Proxy`)",
      "Custom `http.Transport` with `MaxIdleConnsPerHost >= 100`",
      "Dual listeners (`:8443` public vs `127.0.0.1:9090` admin) + graceful drain",
    ],
    avoidChecklist: [
      "`http.DefaultTransport` (only 2 idle conns per host!)",
      "Letting goroutines pile up waiting on a hung upstream (OOM!)",
      "Exposing `/debug/pprof` on the public internet port",
    ],
    references: [
      { title: "Flagship Blueprint: sentinel-gw", href: "/projects-blueprint", kind: "Architecture" },
      { title: "Go Machine Coding #07 & #08", href: "/go-machine-coding", kind: "Solution" },
      { title: "Go Level 7 & Level 8: HTTP & Pieces", href: "/golang/level-08-pieces", kind: "Guide" },
    ],
  },
];
