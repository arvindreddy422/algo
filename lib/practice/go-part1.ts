import type { PracticeProblem } from "./types";

export const goProblemsPart1: PracticeProblem[] = [
  {
    number: 1,
    slug: "odd-even-goroutines",
    track: "go",
    title: "Alternating Odd / Even & N-Goroutine Turn Ring",
    tier: "Beginner",
    difficulty: "Easy",
    timeboxMinutes: 30,
    topics: ["Unbuffered Channels", "WaitGroup", "Determinism", "Deadlock Safety"],
    summary: "Coordinate two (and then N) goroutines to print or emit numbers in strict alternating order without sleep, polling, or race conditions.",
    openingPrompt:
      "Write a Go program using two goroutines—one printing odd numbers and the other printing even numbers from 1 to N—in strict alternating order (`1, 2, 3, ..., N`).",
    generalConversation: [
      {
        question: "Should we rely on `time.Sleep` or `runtime.Gosched()` to alternate?",
        answer: "Never! Coordination must be strictly deterministic using channels or synchronization primitives.",
      },
      {
        question: "What happens if N is odd (e.g., 9) vs. even (10), or if a context cancels halfway?",
        answer: "Both goroutines must exit cleanly without hanging on a blocked channel send—verify under `go test -race ./...`.",
      },
    ],
    functionalRequirements: [
      "Spawn separate goroutines for odd and even emission from `1..N`.",
      "Output strictly ordered sequence `[1, 2, 3, ..., N]` (collect into a slice or channel for testing).",
      "Wait for both goroutines to terminate before returning.",
    ],
    nonFunctionalRequirements: [
      "Zero busy-waiting (`for { select { default: } }`) and zero `time.Sleep`.",
      "Pass `go test -race -count=100 ./...` with zero leaked goroutines.",
    ],
    outOfScope: ["Distributed coordination across OS processes."],
    followUps: [
      "Generalize from 2 goroutines to **K goroutines** printing `1..N` in round-robin (`G0 -> G1 -> ... -> G(k-1) -> G0`)!",
      "How do you support early cancellation via `ctx.Done()` without deadlocking the sender on an unbuffered handoff?",
    ],
    hints: [
      {
        level: 1,
        title: "Unbuffered Signaling Channels",
        content: "Use two `chan struct{}` channels (`oddTurn`, `evenTurn`) and a `sync.WaitGroup`. Kick off by sending `oddTurn <- struct{}{}`.",
      },
      {
        level: 2,
        title: "Avoid the Final-Iteration Deadlock",
        content: "On the final number `N`, the last goroutine must **not** send to the other turn channel unless the other goroutine is still expecting a signal (or use `select { case ch <- struct{}{}: case <-ctx.Done(): }`).",
      },
      {
        level: 3,
        title: "Generalizing to K Goroutines",
        content: "Create a slice `turns := make([]chan struct{}, k)`. Goroutine `i` waits on `turns[i]`, emits when `next <= n`, and wakes `turns[(i+1)%k]`.",
      },
    ],
    useChecklist: [
      "Unbuffered `chan struct{}` handoff channels",
      "`sync.WaitGroup` + `defer wg.Done()`",
      "`select` with `ctx.Done()` for safe early exit",
    ],
    avoidChecklist: [
      "`time.Sleep` or `runtime.Gosched()` timing hacks",
      "Busy-spin loops polling an `atomic.Int64`",
      "Forgetting the final-turn guard when `i == N`",
    ],
    references: [
      { title: "Go Machine Coding #01: Odd/Even", href: "/go-machine-coding", kind: "Solution" },
      { title: "Concurrency Lab #03: Channels & Close Rules", href: "/go-concurrency-labs", kind: "Concurrency" },
      { title: "Go Level 5: Concurrency", href: "/golang/level-05-concurrency", kind: "Guide" },
    ],
  },
  {
    number: 2,
    slug: "resilient-http-client",
    track: "go",
    title: "Resilient HTTP Client (Timeouts, Retries & Body Caps)",
    tier: "Beginner",
    difficulty: "Easy",
    timeboxMinutes: 45,
    topics: ["net/http", "context.WithTimeout", "io.LimitReader", "Backoff", "httptest"],
    summary: "Build a production-safe HTTP client wrapper enforcing per-request/overall timeouts, bounded response reads, jittered retries on 5xx, and httptest verification.",
    openingPrompt:
      "Implement a resilient `FetchWithRetry(ctx, client, url)` client in Go that safely handles slow upstreams, transient 5xx responses, and unbounded response bodies.",
    generalConversation: [
      {
        question: "Which status codes should be retried vs. failed immediately?",
        answer: "Retry network errors, `429`, and `500/502/503/504` (only for idempotent GET/HEAD or explicit retry-safe calls). Never retry `400/401/403/404`!",
      },
      {
        question: "How should timeouts work across retries?",
        answer: "Respect parent `ctx` deadline across all attempts AND bound each individual attempt; drain/close `resp.Body` cleanly so HTTP keep-alive connections reuse!",
      },
    ],
    functionalRequirements: [
      "Enforce bounded retries (`maxAttempts`) with exponential backoff + jitter.",
      "Stop immediately when `ctx.Err() != nil` (cancel or deadline exceeded) even while sleeping between retries.",
      "Cap response body read with `io.LimitReader` (e.g., 1 MiB) and classify errors with sentinel errors (`errors.Is`).",
    ],
    nonFunctionalRequirements: [
      "Never use `http.DefaultClient` (no timeout!). Configure custom `http.Transport` + `Timeout`.",
      "Always close `resp.Body` on every code path so sockets/descriptors never leak.",
      "Write deterministic unit tests using `net/http/httptest.NewServer`.",
    ],
    outOfScope: ["OAuth2 token refresh middleware or HTTP/3 QUIC."],
    followUps: [
      "Why must you drain remaining bytes (up to a cap) before `resp.Body.Close()` if you want `http.Transport` connection reuse?",
      "How do you honor a `Retry-After` header returned on `429`?",
    ],
    hints: [
      {
        level: 1,
        title: "Context-Aware Request & Sleep",
        content: "Build requests with `http.NewRequestWithContext(attemptCtx, ...)` and sleep between attempts using `select { case <-time.After(delay): case <-ctx.Done(): return ctx.Err() }` (or `time.NewTimer`).",
      },
      {
        level: 2,
        title: "Avoid `defer resp.Body.Close()` Inside a Loop",
        content: "Deferred closes inside a retry `for` loop don't run until the *entire function* returns! Close `resp.Body` at the end of each iteration (or wrap each attempt in a helper function).",
      },
      {
        level: 3,
        title: "Body Cap + Connection Reuse",
        content: "Read via `io.LimitReader(resp.Body, maxBytes+1)`—if length exceeds `maxBytes`, return `ErrBodyTooLarge` instead of OOMing.",
      },
    ],
    useChecklist: [
      "Custom `http.Client` + `http.NewRequestWithContext`",
      "Per-iteration helper closing `resp.Body` (not `defer` inside loop)",
      "`io.LimitReader` + `select` on `ctx.Done()` during backoff",
      "`httptest.NewServer` simulation tests",
    ],
    avoidChecklist: [
      "`http.Get(url)` or `http.DefaultClient`",
      "`time.Sleep(backoff)` ignoring `ctx.Done()`",
      "`defer resp.Body.Close()` inside a retry loop",
    ],
    references: [
      { title: "Go Machine Coding #02: Resilient HTTP Client", href: "/go-machine-coding", kind: "Solution" },
      { title: "Go Level 7: HTTP Services & Clients", href: "/golang/level-07-http", kind: "Guide" },
      { title: "Concurrency Lab #05: Context Propagation", href: "/go-concurrency-labs", kind: "Concurrency" },
    ],
  },
  {
    number: 3,
    slug: "graceful-http-server",
    track: "go",
    title: "Graceful Shutdown HTTP Server + /readyz Drain",
    tier: "Beginner",
    difficulty: "Easy",
    timeboxMinutes: 45,
    topics: ["signal.NotifyContext", "http.Server", "atomic.Bool", "Kubernetes Drain"],
    summary: "Build a dual-probe stdlib HTTP server with Slowloris timeouts, structured slog logging, immediate /readyz 503 flip on SIGTERM, and zero-drop Shutdown.",
    openingPrompt:
      "Build an HTTP service in Go using stdlib `net/http` and `log/slog` that survives Kubernetes rolling updates with zero dropped in-flight requests.",
    generalConversation: [
      {
        question: "What endpoints and timeouts should the server configure?",
        answer: "`/work` (simulates a 200ms–1s request), `/healthz` (local alive), `/readyz` (returns 503 once draining starts), plus `ReadHeaderTimeout`, `ReadTimeout`, `WriteTimeout`, `IdleTimeout`.",
      },
      {
        question: "What happens if an active request ignores cancellation vs. respects `r.Context()`?",
        answer: "In-flight requests get up to `shutdownTimeout` via `srv.Shutdown(drainCtx)` to finish `200 OK`; if timeout expires, force `srv.Close()`.",
      },
    ],
    functionalRequirements: [
      "Listen for `SIGINT` / `SIGTERM` via `signal.NotifyContext`.",
      "Flip `draining.Store(true)` immediately on signal so `/readyz` returns `503` while `/work` finishes active requests.",
      "Bind an optional private admin server (`127.0.0.1:9090`) separate from public `:8080`.",
    ],
    nonFunctionalRequirements: [
      "Ignore `errors.Is(err, http.ErrServerClosed)` on clean `Shutdown()`.",
      "Include Slowloris protection (`ReadHeaderTimeout: 5 * time.Second`).",
      "Pass `go test -race ./...` verifying an in-flight `/work` returns `200` after shutdown starts.",
    ],
    outOfScope: ["TLS certificate hot-reload via SIGHUP (good follow-up)."],
    followUps: [
      "Why do Kubernetes pods still drop traffic if `srv.Shutdown` runs immediately on `SIGTERM` without a `preStop` sleep?",
      "How does `http.Server.BaseContext` let you propagate shutdown cancellation to streaming/SSE handlers?",
    ],
    hints: [
      {
        level: 1,
        title: "Atomic Draining Flag",
        content: "Keep `var draining atomic.Bool`. `/readyz` checks `if draining.Load() { w.WriteHeader(503); return }`.",
      },
      {
        level: 2,
        title: "Separate Server Error Channel",
        content: "Run `srv.ListenAndServe()` in a goroutine sending non-`ErrServerClosed` errors to `errCh`. Wait on `select { case err := <-errCh: ... case <-ctx.Done(): ... }`.",
      },
      {
        level: 3,
        title: "Testing Shutdown Without Signals",
        content: "Factor `runServer(ctx context.Context, addr string)` so tests simply pass a cancellable `context.WithCancel` instead of sending OS `SIGTERM`!",
      },
    ],
    useChecklist: [
      "`signal.NotifyContext` + `srv.Shutdown(drainCtx)`",
      "`atomic.Bool` flipping `/readyz` to `503` immediately",
      "`ReadHeaderTimeout`, `ReadTimeout`, `WriteTimeout`, `IdleTimeout`",
    ],
    avoidChecklist: [
      "`http.ListenAndServe(...)` directly (no timeouts, no `Shutdown` handle!)",
      "Fatal-exiting on `http.ErrServerClosed`",
    ],
    references: [
      { title: "Concurrency Lab #07: Graceful Shutdown", href: "/go-concurrency-labs", kind: "Concurrency" },
      { title: "Kubernetes: Graceful SIGTERM Drain", href: "/kubernetes", kind: "Guide" },
      { title: "Go Level 7: HTTP Services", href: "/golang/level-07-http", kind: "Guide" },
    ],
  },
  {
    number: 4,
    slug: "bounded-worker-pool",
    track: "go",
    title: "Bounded Worker Pool with Context Cancellation & Drain",
    tier: "Beginner",
    difficulty: "Medium",
    timeboxMinutes: 60,
    topics: ["Worker Pool", "Channel Ownership", "Context", "WaitGroup", "Race Free"],
    summary: "Implement a fixed-N worker pool supporting Submit(ctx, job), bounded backpressure, clean cancellation, and deterministic result/error collection.",
    openingPrompt:
      "Design a bounded worker pool in Go (`NewPool(workers, queueSize)`) that processes submitted tasks concurrently, supports context cancellation, and drains cleanly on `Close()`.",
    generalConversation: [
      {
        question: "What should `Submit(ctx, job)` do when the queue is full?",
        answer: "Block until space opens OR `ctx.Done()` fires—never spawn unbounded goroutines!",
      },
      {
        question: "Who closes the jobs channel, and what if `Submit` is called after `Shutdown`?",
        answer: "Only the producer/pool owner closes the queue once no more `Submit` calls can enter; `Submit` after `Shutdown` must return `ErrPoolClosed`, never panic on send-to-closed-channel!",
      },
    ],
    functionalRequirements: [
      "Spawn exactly `numWorkers` worker goroutines at startup (no per-job goroutine explosion).",
      "`Submit(ctx, task) error` respects `ctx` cancellation and returns `ErrPoolClosed` after shutdown begins.",
      "`Shutdown(ctx) error` stops accepting new tasks and waits for queued/in-flight tasks (or returns `ctx.Err()` on timeout).",
    ],
    nonFunctionalRequirements: [
      "Zero panics (`send on closed channel`) under concurrent `Submit` + `Shutdown` fuzzing with `go test -race`.",
      "Zero leaked goroutines after `Shutdown()` returns.",
    ],
    outOfScope: ["Priority ordering or delayed execution (see Delayed Heap Scheduler)."],
    followUps: [
      "How do you make `Submit` + `Shutdown` race-free without sending on a closed channel?",
      "What if a worker panics inside a user task—how do you recover so the worker pool doesn't silently lose capacity?",
    ],
    hints: [
      {
        level: 1,
        title: "Safe Close Pattern (`sync.RWMutex` + `closed` bool)",
        content: "Protect `Submit` with `mu.RLock()` checking `if p.closed { return ErrPoolClosed }` while sending under `select { case p.jobs <- task: case <-ctx.Done(): ... }`. `Shutdown` takes `mu.Lock()`, sets `closed = true`, and closes `p.jobs`!",
      },
      {
        level: 2,
        title: "Panic Recovery Inside Workers",
        content: "Wrap each `task(ctx)` invocation in an anonymous helper with `defer func() { if r := recover(); r != nil { ... } }()` so one panicking job doesn't kill the worker goroutine.",
      },
      {
        level: 3,
        title: "Timeout-Aware Shutdown Wait",
        content: "Wait for `wg.Wait()` inside a goroutine closing `done := make(chan struct{})`, then `select { case <-done: return nil; case <-ctx.Done(): return ctx.Err() }`.",
      },
    ],
    useChecklist: [
      "`sync.RWMutex` gating `Submit` vs. `Shutdown` close ownership",
      "Fixed worker count + bounded channel capacity",
      "Panic `recover()` per task execution",
      "Concurrent `Submit` + `Shutdown` stress test under `-race`",
    ],
    avoidChecklist: [
      "`go worker(task)` per request (unbounded goroutine leak under load!)",
      "Closing `jobs` from a worker or without guarding concurrent `Submit()`",
    ],
    references: [
      { title: "Go Machine Coding #03: Bounded Worker Pool", href: "/go-machine-coding", kind: "Solution" },
      { title: "Concurrency Lab #08: Bounded Pool & errgroup", href: "/go-concurrency-labs", kind: "Concurrency" },
    ],
  },
  {
    number: 5,
    slug: "fanout-fanin-pipeline",
    track: "go",
    title: "Fan-Out / Fan-In Pipeline (errgroup & First-Error Cancel)",
    tier: "Beginner",
    difficulty: "Medium",
    timeboxMinutes: 60,
    topics: ["errgroup", "Fan-Out / Fan-In", "Pipelines", "Context Cancellation"],
    summary: "Process a stream of inputs across bounded concurrent workers, merge results preserving or tagging order, and abort all stages cleanly on first error.",
    openingPrompt:
      "Write a multi-stage Go pipeline that fans out work across N concurrent workers (`Stage 1 -> N Workers -> Fan-In Aggregator`) and cancels every goroutine immediately if any stage fails.",
    generalConversation: [
      {
        question: "Should results preserve input order or stream in completion order?",
        answer: "Discuss both: indexed slice assignment (`results[i] = res`) for bounded slices vs. fan-in channel for unbounded streams!",
      },
      {
        question: "What if downstream stops reading or an upstream worker errors halfway?",
        answer: "Every channel send/receive must select on `ctx.Done()` so no goroutine ever remains blocked forever.",
      },
    ],
    functionalRequirements: [
      "Stage 1 emits items onto a channel (respecting `ctx.Done()`).",
      "Stage 2 runs `M` bounded workers (`errgroup.SetLimit` or fixed goroutines) transforming items.",
      "Stage 3 merges outputs into a single closed channel or aggregated slice, returning the first error via `errgroup.Wait()`.",
    ],
    nonFunctionalRequirements: [
      "Zero goroutine leaks when a worker fails at item 3 out of 1,000.",
      "Verified under `go test -race` checking `runtime.NumGoroutine()` before & after.",
    ],
    outOfScope: ["External Kafka/NATS streaming."],
    followUps: [
      "Compare `errgroup.WithContext` + `g.SetLimit(M)` vs. manual worker channels—when is each cleaner?",
      "What if you want **partial results** (collect all successes + errors) instead of failing fast on the first error?",
    ],
    hints: [
      {
        level: 1,
        title: "Use `errgroup.WithContext(parentCtx)`",
        content: "When any goroutine launched via `g.Go(...)` returns a non-nil error, `errgroup` automatically cancels its derived `ctx` for every sibling stage!",
      },
      {
        level: 2,
        title: "Fan-In Channel Close Rule",
        content: "Spawn a tiny closer goroutine waiting on a worker `wg.Wait()` to `close(outCh)`, OR write into pre-allocated `results[idx]` slots (disjoint indices = zero mutex needed!).",
      },
      {
        level: 3,
        title: "Avoid Blocked Sends After Cancel",
        content: "Never write `out <- val` nakedly in a pipeline—always write `select { case out <- val: case <-ctx.Done(): return ctx.Err() }`.",
      },
    ],
    useChecklist: [
      "`errgroup.WithContext` for coordinated cancellation",
      "`select` on `ctx.Done()` on every send and receive",
      "Single explicit close owner for fan-in channel",
    ],
    avoidChecklist: [
      "Naked `ch <- x` inside cancellable stages (leaks goroutines on early error!)",
      "Closing a shared channel from multiple workers",
    ],
    references: [
      { title: "Go Machine Coding #04: Fan-Out / Fan-In", href: "/go-machine-coding", kind: "Solution" },
      { title: "Concurrency Lab #08: errgroup", href: "/go-concurrency-labs", kind: "Concurrency" },
    ],
  },
  {
    number: 6,
    slug: "concurrent-web-crawler",
    track: "go",
    title: "Concurrent Deduplicated Web Crawler",
    tier: "Intermediate",
    difficulty: "Medium",
    timeboxMinutes: 60,
    topics: ["Bounded Concurrency", "Visited Set", "Depth Limit", "Deadlock-Free Discovery"],
    summary: "Classic Go interview question: crawl a URL graph concurrently up to maxDepth without revisiting URLs, leaking goroutines, or starving WaitGroup.",
    openingPrompt:
      "Implement `Crawl(ctx context.Context, seedURL string, maxDepth int, maxConcurrency int, fetcher Fetcher)` to fetch linked pages concurrently up to `maxDepth`, visiting each URL at most once.",
    generalConversation: [
      {
        question: "How do we test it without hitting real internet sites?",
        answer: "Accept a `Fetcher` interface (`Fetch(ctx, url) (body string, urls []string, err error)`) and test with an in-memory mock graph (including cycles!).",
      },
      {
        question: "What's the classic termination bug in concurrent BFS crawlers?",
        answer: "Knowing *when* crawling is completely done (zero active fetches and zero pending URLs) without closing the work channel too early or deadlocking!",
      },
    ],
    functionalRequirements: [
      "Visit each reachable URL within `maxDepth` at most once.",
      "Limit concurrent `Fetcher.Fetch` calls to `maxConcurrency` (e.g., semaphore or worker pool).",
      "Handle graph cycles (`A -> B -> A`) and fetcher errors gracefully.",
    ],
    nonFunctionalRequirements: [
      "Thread-safe `visited` map protected by `sync.Mutex` (check-and-mark atomically *before* launching fetch!).",
      "Respect `ctx` cancellation cleanly with zero goroutine leaks.",
    ],
    outOfScope: ["`robots.txt` parsing or politeness per-host rate limiting (great follow-up!)."],
    followUps: [
      "How do you add per-domain politeness delay (max 1 req/sec per host) without blocking crawls to other domains?",
      "If two paths reach URL `X` at depth `3` and depth `1`, how do you avoid skipping the shorter-depth discovery?",
    ],
    hints: [
      {
        level: 1,
        title: "Track In-Flight Count (Not Just Queue Empty)",
        content: "With recursive/BFS spawning, either use `wg.Add(1)` before spawning each fetch guarded by semaphore `sem <- struct{}{}`, OR run a coordinator loop tracking `pendingTasks` integer and closing `workCh` only when `pendingTasks == 0`.",
      },
      {
        level: 2,
        title: "Check-and-Insert Atomically",
        content: "Under `mu.Lock()`: check `if visited[u] { continue }`; set `visited[u] = true` *immediately* before unlocking and fetching—never check, unlock, fetch, then mark!",
      },
      {
        level: 3,
        title: "Acquire Semaphore Without Holding Mutex",
        content: "Never acquire `sem` while holding `mu`, and never run `fetcher.Fetch` while holding `mu`.",
      },
    ],
    useChecklist: [
      "Interface `Fetcher` for deterministic cycle/mock tests",
      "Atomic check-and-mark in `visited` map under `sync.Mutex`",
      "Bounded semaphore `chan struct{}` + `ctx.Done()` exit path",
    ],
    avoidChecklist: [
      "Check-then-fetch-then-mark (causes duplicate concurrent fetches of same URL!)",
      "Spawning unbounded goroutines when a page has 500 links",
    ],
    references: [
      { title: "Go Level 5: Concurrency", href: "/golang/level-05-concurrency", kind: "Guide" },
      { title: "Concurrency Lab #01: WaitGroup Placement", href: "/go-concurrency-labs", kind: "Concurrency" },
    ],
  },
  {
    number: 7,
    slug: "bounded-blocking-queue",
    track: "go",
    title: "Bounded Blocking Queue & Context-Aware Ring Buffer",
    tier: "Intermediate",
    difficulty: "Medium",
    timeboxMinutes: 60,
    topics: ["Ring Buffer", "sync.Cond vs Channels", "Context Timeout", "Backpressure"],
    summary: "Implement a generic thread-safe bounded queue supporting blocking Push/Pop with context cancellation and non-blocking TryPush/TryPop.",
    openingPrompt:
      "Design a generic `BlockingQueue[T]` in Go with fixed capacity `cap` supporting `Push(ctx, item)`, `Pop(ctx)`, `TryPush(item)`, and `Close()`.",
    generalConversation: [
      {
        question: "Why not just wrap a buffered `chan T`? What can a custom queue do that `chan T` struggles with?",
        answer: "Great discussion! A `chan T` works for simple FIFO, whereas `Close()` + draining remaining items + peeking/prioritizing + zero-panic `Push` after `Close` or `sync.Cond` broadcast semantics are common interview twists.",
      },
      {
        question: "How does `sync.Cond` interact with `ctx.Done()`?",
        answer: "`sync.Cond.Wait()` cannot select on `ctx.Done()` natively! Explain how `context.AfterFunc` or channel signaling solves this cleanly.",
      },
    ],
    functionalRequirements: [
      "`Push(ctx, val)`: blocks if full until space frees, `ctx` cancels, or queue closes.",
      "`Pop(ctx)`: blocks if empty until an item arrives or queue closes AND is drained (`ErrClosed`).",
      "`TryPush` / `TryPop`: immediate non-blocking return (`bool`).",
    ],
    nonFunctionalRequirements: [
      "O(1) circular ring buffer (no `slice[1:]` memory leak!).",
      "Safe under multi-producer / multi-consumer stress tests with `-race`.",
    ],
    outOfScope: ["Disk-backed WAL persistence."],
    followUps: [
      "Why does `queue = queue[1:]` leak memory in Go, and how does a circular ring buffer `(head + 1) % cap` + zeroing popped slots fix it?",
      "Compare `sync.Cond` + `context.AfterFunc(ctx, cond.Broadcast)` vs. channel-based signaling.",
    ],
    hints: [
      {
        level: 1,
        title: "Zero Popped Pointer Slots in Ring Buffer",
        content: "When popping `val := buf[head]`, set `var zero T; buf[head] = zero` before advancing `head` so GC can collect popped pointers!",
      },
      {
        level: 2,
        title: "Context Wakeup with `sync.Cond`",
        content: "With `stop := context.AfterFunc(ctx, func() { mu.Lock(); cond.Broadcast(); mu.Unlock() })` and `defer stop()`, a cancelled `ctx` wakes `cond.Wait()` immediately without extra goroutines!",
      },
      {
        level: 3,
        title: "Always Use `for` Around `cond.Wait()`",
        content: "Wait inside `for q.count == q.cap && !q.closed && ctx.Err() == nil { q.notFull.Wait() }` so multiple woken consumers re-check the invariant.",
      },
    ],
    useChecklist: [
      "Circular ring buffer zeroing popped slots (`var zero T`)",
      "`for` loop condition re-check around `cond.Wait()`",
      "`context.AfterFunc` to wake blocked waiters on `ctx.Done()`",
    ],
    avoidChecklist: [
      "`items = items[1:]` retaining backing-array pointers forever",
      "`if q.count == 0 { cond.Wait() }` (single `if` fails on spurious/competing wakeups!)",
    ],
    references: [
      { title: "Concurrency Lab #10: Slice Backing Array Trap", href: "/go-concurrency-labs", kind: "Concurrency" },
      { title: "Go Level 2: Values & Slices", href: "/golang/level-02-values", kind: "Guide" },
    ],
  },
  {
    number: 8,
    slug: "singleflight-coalescer",
    track: "go",
    title: "Stampede-Proof Request Coalescer (Build singleflight)",
    tier: "Intermediate",
    difficulty: "Medium",
    timeboxMinutes: 60,
    topics: ["singleflight", "Cache Stampede", "sync.WaitGroup", "Caller Cancellation"],
    summary: "Implement singleflight.Group from scratch (using WaitGroup + map) and explain how to handle panicked calls and individual caller context cancellation.",
    openingPrompt:
      "Implement your own `Group.Do(ctx, key, fn)` request coalescer from scratch in Go so 100 concurrent callers asking for the same cold cache key trigger exactly 1 upstream call.",
    generalConversation: [
      {
        question: "Can we use `golang.org/x/sync/singleflight` or build it from scratch?",
        answer: "In this machine-coding round, **build it from scratch** using `sync.Mutex` + `sync.WaitGroup` so you prove how coalescing works internally!",
      },
      {
        question: "What if Caller 1 cancels its `ctx` after 10ms while Caller 2 is also waiting on the shared upstream call?",
        answer: "Caller 1 should return `ctx.Err()` promptly without cancelling the shared execution for Caller 2 (unless *all* waiters cancelled)!",
      },
    ],
    functionalRequirements: [
      "`Do(ctx, key, fn) (val, err, shared bool)`: deduplicates concurrent calls with identical `key`.",
      "Share `val`, `err`, and `shared=true` across all coalesced callers; clean up `key` from map once `fn` completes.",
      "Allow a single caller whose `ctx` times out to unblock immediately without poisoning other callers.",
    ],
    nonFunctionalRequirements: [
      "Recover panics inside `fn` cleanly so waiters don't deadlock on `wg.Wait()` forever.",
      "Verified with 100 goroutines hitting the same key and asserting upstream `atomic.Int64` call count == `1` under `-race`.",
    ],
    outOfScope: ["Distributed singleflight across cluster nodes."],
    followUps: [
      "How does `Forget(key)` help when `fn` returns a transient error or stale read?",
      "Why shouldn't Caller 1's `ctx` be passed directly to `fn` if Caller 2 is still waiting?",
    ],
    hints: [
      {
        level: 1,
        title: "In-Flight `call` Struct",
        content: "Map `key -> *call` where `call` holds `wg sync.WaitGroup`, `val any`, `err error`. Leader sets `wg.Add(1)`, unlocks `g.mu`, runs `fn()`, stores result, deletes `key` under lock, and calls `wg.Done()`.",
      },
      {
        level: 2,
        title: "Waiter Context Cancellation",
        content: "Wait on `wg.Wait()` inside a helper goroutine closing `done := make(chan struct{})` so a waiter can `select { case <-done: return c.val, c.err, true; case <-ctx.Done(): return zero, ctx.Err(), false }`.",
      },
      {
        level: 3,
        title: "Panic Guard",
        content: "Always `defer` cleanup (`delete(g.m, key)` + `c.wg.Done()`) so even if `fn()` panics, waiting goroutines never hang forever.",
      },
    ],
    useChecklist: [
      "`call` struct with `sync.WaitGroup` + `inFlight` map",
      "`defer` cleanup so panics never wedge waiters",
      "Per-waiter `select` on `ctx.Done()`",
      "100-goroutine test asserting `upstreamCalls.Load() == 1` under `-race`",
    ],
    avoidChecklist: [
      "Holding `g.mu.Lock()` while running `fn()` (serializes ALL keys!)",
      "Passing Caller 1's `ctx` directly into shared `fn()` when Caller 2 has a longer timeout",
    ],
    references: [
      { title: "Go Machine Coding #05: singleflight", href: "/go-machine-coding", kind: "Solution" },
      { title: "Concurrency Lab #09: singleflight Stampede Defense", href: "/go-concurrency-labs", kind: "Concurrency" },
    ],
  },
  {
    number: 9,
    slug: "ttl-cache-reaper",
    track: "go",
    title: "Thread-Safe TTL + LRU Cache with Reaper & HTTP API",
    tier: "Intermediate",
    difficulty: "Medium",
    timeboxMinutes: 75,
    topics: ["sync.RWMutex", "container/list", "Context Reaper", "HTTP Handlers", "FakeClock"],
    summary: "Build a Go in-memory TTL+LRU cache with O(1) operations, context-cancelled background reaper goroutine, injected clock, and JSON HTTP endpoints.",
    openingPrompt:
      "Build a thread-safe in-memory TTL + LRU cache in Go exposed over `net/http` (`GET/PUT/DELETE /cache/{key}`) with a background reaper that cleans expired entries without leaking goroutines.",
    generalConversation: [
      {
        question: "Should `Get` use `RLock()` or `Lock()` if it also updates LRU recency?",
        answer: "Updating `container/list` `MoveToFront` mutates pointers, so LRU `Get` requires `Lock()` (or sharding into 32 shards to scale!).",
      },
      {
        question: "How should tests verify TTL expiry and reaper shutdown?",
        answer: "Inject a `func() time.Time` clock for instant expiry tests, and assert zero leaked goroutines when `ctx` cancels the reaper!",
      },
    ],
    functionalRequirements: [
      "`Set(key, val, ttl)`, `Get(key) (val, ok)`, `Delete(key)` in O(1) using `container/list` + `map`.",
      "Lazy expiry on `Get` plus periodic active sweep via `time.NewTicker` stopped cleanly on `ctx.Done()`.",
      "Expose `PUT /cache/{key}`, `GET /cache/{key}`, `DELETE /cache/{key}` using Go 1.22+ `http.ServeMux`.",
    ],
    nonFunctionalRequirements: [
      "Always call `ticker.Stop()` via `defer` inside the reaper goroutine.",
      "Zero races under `go test -race ./...`.",
    ],
    outOfScope: ["Persistence to disk or Redis RESP protocol compatibility."],
    followUps: [
      "How do you convert this to a 32-shard cache to slash lock contention under `go test -bench`?",
      "What happens if the HTTP client sends a 50 MB body on `PUT`? (Add `http.MaxBytesReader`!)",
    ],
    hints: [
      {
        level: 1,
        title: "O(1) LRU + Expiry Entry",
        content: "Store `items map[string]*list.Element` and `evictList *list.List`. Each element holds `entry{key, value, expiresAt}`.",
      },
      {
        level: 2,
        title: "Clean Reaper Lifecycle",
        content: "`StartReaper(ctx context.Context, interval time.Duration)` launches a single goroutine with `ticker := time.NewTicker(interval); defer ticker.Stop()`, exiting on `<-ctx.Done()`.",
      },
      {
        level: 3,
        title: "HTTP Guardrails",
        content: "Wrap request bodies with `http.MaxBytesReader(w, r.Body, 1<<20)` and return clean JSON status codes (`200`, `404`, `400`, `413`).",
      },
    ],
    useChecklist: [
      "`container/list` + `map` for O(1) LRU + `expiresAt` check on `Get`",
      "`time.NewTicker` + `defer ticker.Stop()` + `<-ctx.Done()` exit",
      "Injected `nowFn func() time.Time` for zero-sleep tests",
    ],
    avoidChecklist: [
      "`time.Tick(...)` (leaks ticker forever!)",
      "Using `RLock()` while calling `evictList.MoveToFront(elem)` (data race!)",
    ],
    references: [
      { title: "Go Machine Coding #06: TTL Cache + HTTP", href: "/go-machine-coding", kind: "Solution" },
      { title: "Go Level 7: HTTP Services", href: "/golang/level-07-http", kind: "Guide" },
    ],
  },
];
