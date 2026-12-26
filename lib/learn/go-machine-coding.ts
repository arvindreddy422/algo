import type { LearnLesson } from "./types";

export const goMachineCodingLesson: LearnLesson = {
  slug: "go-machine-coding",
  eyebrow: "Round 2 Go Machine Coding · Beginner to Deep",
  title: "Go Machine Coding Ladder: 10 Runnable Drills & Simulations",
  subtitle:
    "Follow the 80/20 rule: use Go strictly for machine-coding rounds and flagship projects. Progress from Beginner goroutine handoffs to Deep sharded limiters, circuit breakers, deadlock-free ledgers, and heap schedulers—every problem includes a complete runnable `main()` simulation.",
  accent: "indigo",
  readTime: "30 min read",
  objectives: [
    "Build muscle memory by typing each solution into `main.go` and running **`go run -race main.go`** (not just reading!).",
    "Clear every Month 1–2 & Month 6 timed machine-coding drill: odd/even goroutines, bounded worker pool, HTTP TTL cache, 45-min sharded rate limiter, circuit breaker, and `singleflight`.",
    "Speak the 3 concurrency invariants out loud before coding: **bound**, **close owner**, and **`ctx.Done()` exit path**.",
  ],
  prev: { href: "/go-concurrency-labs", label: "Prev: Go Concurrency Simulations" },
  next: { href: "/projects-blueprint", label: "Next: Flagship Projects (sentinel-gw)" },
  relatedLinks: [
    { href: "/go-concurrency-labs", label: "Go Concurrency Simulations" },
    { href: "/machine-coding", label: "Python LLD Ladder (15 Archetypes)" },
    { href: "/interview/golang", label: "Go Interview Bank" },
  ],
  sections: [
    {
      id: "go-mc-01-odd-even",
      title: "01 [Beginner] · Alternating Odd / Even Goroutines",
      summary: "Month 1 Week 2 warm-up: deterministic turn-taking across two goroutines via unbuffered signaling channels.",
      blocks: [
        {
          type: "p",
          text: "**What it builds:** Zero-busy-wait turn coordination using `chan struct{}` handoffs. Always pass a `done` / `WaitGroup` so `main` waits for the final number cleanly.",
        },
        {
          type: "code",
          lang: "go",
          label: "GO · Complete Solution + Simulation (go run -race main.go)",
          code: `package main

import (
    "fmt"
    "sync"
)

func main() {
    oddTurn := make(chan struct{})
    evenTurn := make(chan struct{})
    var wg sync.WaitGroup
    wg.Add(2)

    go func() {
        defer wg.Done()
        for i := 1; i <= 9; i += 2 {
            <-oddTurn
            fmt.Println("odd :", i)
            evenTurn <- struct{}{}
        }
    }()

    go func() {
        defer wg.Done()
        for i := 2; i <= 10; i += 2 {
            <-evenTurn
            fmt.Println("even:", i)
            if i < 10 {
                oddTurn <- struct{}{}
            }
        }
    }()

    oddTurn <- struct{}{} // Kick off with 1
    wg.Wait()
}`,
          output: `odd : 1
even: 2
odd : 3
even: 4
...
odd : 9
even: 10`,
        },
      ],
    },
    {
      id: "go-mc-02-http-client",
      title: "02 [Beginner] · Resilient CLI HTTP Client (Timeout + Retries)",
      summary: "Month 1 Week 1 drill: explicit `http.Client` timeout, `context.WithTimeout`, body size cap, and `errors.Is` wrapping.",
      blocks: [
        {
          type: "code",
          lang: "go",
          label: "GO · Complete Solution + httptest Simulation",
          caption: "Simulates 2 transient `503`s followed by `200 OK` against an in-process `httptest.Server`.",
          code: `package main

import (
    "context"
    "errors"
    "fmt"
    "io"
    "net/http"
    "net/http/httptest"
    "sync/atomic"
    "time"
)

var ErrUpstream5xx = errors.New("upstream 5xx")

func fetchWithRetry(ctx context.Context, client *http.Client, url string) (string, error) {
    var lastErr error
    for attempt := range 3 {
        req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
        if err != nil {
            return "", err
        }
        resp, err := client.Do(req)
        if err == nil {
            body, readErr := io.ReadAll(io.LimitReader(resp.Body, 1<<20))
            resp.Body.Close()
            if resp.StatusCode == http.StatusOK && readErr == nil {
                return string(body), nil
            }
            lastErr = fmt.Errorf("%w: status=%d", ErrUpstream5xx, resp.StatusCode)
        } else {
            lastErr = err
        }
        if attempt < 2 {
            select {
            case <-ctx.Done():
                return "", ctx.Err()
            case <-time.After(time.Duration(20*(1<<attempt)) * time.Millisecond):
            }
        }
    }
    return "", lastErr
}

func main() {
    var hits atomic.Int32
    srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        if hits.Add(1) < 3 {
            http.Error(w, "busy", http.StatusServiceUnavailable)
            return
        }
        w.Write([]byte("ok-after-retry"))
    }))
    defer srv.Close()

    ctx, cancel := context.WithTimeout(context.Background(), time.Second)
    defer cancel()
    client := &http.Client{Timeout: 300 * time.Millisecond}

    body, err := fetchWithRetry(ctx, client, srv.URL)
    fmt.Printf("hits=%d body=%q err=%v\\n", hits.Load(), body, err)
}`,
          output: `hits=3 body="ok-after-retry" err=<nil>`,
        },
      ],
    },
    {
      id: "go-mc-03-worker-pool",
      title: "03 [Core] · Bounded Worker Pool (Context + Clean Drain)",
      summary: "Month 1 Week 2 & Month 6 drill: fixed `N` workers, backpressure queue, `ctx.Done()` exit, and single-owner close.",
      blocks: [
        {
          type: "code",
          lang: "go",
          label: "GO · Complete Solution + Simulation",
          code: `package main

import (
    "context"
    "fmt"
    "sync"
    "time"
)

type Job struct{ ID int }
type Result struct {
    JobID int
    Value int
}

func RunWorkerPool(ctx context.Context, workers int, jobs <-chan Job) <-chan Result {
    out := make(chan Result)
    var wg sync.WaitGroup
    wg.Add(workers)

    for range workers {
        go func() {
            defer wg.Done()
            for {
                select {
                case <-ctx.Done():
                    return
                case j, ok := <-jobs:
                    if !ok {
                        return
                    }
                    time.Sleep(15 * time.Millisecond)
                    select {
                    case <-ctx.Done():
                        return
                    case out <- Result{JobID: j.ID, Value: j.ID * j.ID}:
                    }
                }
            }
        }()
    }
    go func() {
        wg.Wait()
        close(out)
    }()
    return out
}

func main() {
    jobs := make(chan Job, 5)
    for i := 1; i <= 5; i++ {
        jobs <- Job{ID: i}
    }
    close(jobs)

    for res := range RunWorkerPool(context.Background(), 3, jobs) {
        fmt.Printf("job=%d -> %d\\n", res.JobID, res.Value)
    }
}`,
          output: `job=2 -> 4
job=1 -> 1
job=3 -> 9
job=4 -> 16
job=5 -> 25`,
        },
      ],
    },
    {
      id: "go-mc-04-fanin-pipeline",
      title: "04 [Core] · Fan-Out / Fan-In Pipeline (Cancel on First Error)",
      summary: "Month 6 Week 21 drill: fan out across workers, collect ordered or streaming results, and abort siblings on first error.",
      blocks: [
        {
          type: "code",
          lang: "go",
          label: "GO · Complete Pipeline + Simulation",
          code: `package main

import (
    "context"
    "errors"
    "fmt"
    "sync"
)

func fetchAll(ctx context.Context, ids []int) ([]string, error) {
    ctx, cancel := context.WithCancelCause(ctx)
    defer cancel(nil)

    out := make([]string, len(ids))
    sem := make(chan struct{}, 3)
    var wg sync.WaitGroup

    for i, id := range ids {
        wg.Add(1)
        go func(idx, itemID int) {
            defer wg.Done()
            select {
            case <-ctx.Done():
                return
            case sem <- struct{}{}:
                defer func() { <-sem }()
            }
            if itemID == 99 {
                cancel(fmt.Errorf("item %d missing", itemID))
                return
            }
            out[idx] = fmt.Sprintf("ok-%d", itemID) // disjoint slot -> race-free!
        }(i, id)
    }
    wg.Wait()
    if err := context.Cause(ctx); err != nil && !errors.Is(err, context.Canceled) {
        return nil, err
    }
    return out, nil
}

func main() {
    res, err := fetchAll(context.Background(), []int{1, 2, 3})
    fmt.Println("happy:", res, err)
    res2, err2 := fetchAll(context.Background(), []int{1, 99, 3})
    fmt.Println("fail-fast:", res2, err2)
}`,
          output: `happy: [ok-1 ok-2 ok-3] <nil>
fail-fast: [] item 99 missing`,
        },
      ],
    },
    {
      id: "go-mc-05-singleflight",
      title: "05 [Intermediate] · `singleflight` Request Coalescer",
      summary: "Month 1 Week 4 drill: collapse 100 concurrent cold misses for the same key into 1 backend call.",
      blocks: [
        {
          type: "code",
          lang: "go",
          label: "GO · Complete Coalescer + 100-Goroutine Simulation",
          code: `package main

import (
    "fmt"
    "sync"
    "sync/atomic"
    "time"
)

type inflight struct {
    wg  sync.WaitGroup
    val any
    err error
}

type SingleFlight struct {
    mu sync.Mutex
    m  map[string]*inflight
}

func (g *SingleFlight) Do(key string, fn func() (any, error)) (any, error, bool) {
    g.mu.Lock()
    if g.m == nil {
        g.m = make(map[string]*inflight)
    }
    if c, ok := g.m[key]; ok {
        g.mu.Unlock()
        c.wg.Wait()
        return c.val, c.err, true
    }
    c := &inflight{}
    c.wg.Add(1)
    g.m[key] = c
    g.mu.Unlock()

    c.val, c.err = fn()
    c.wg.Done()

    g.mu.Lock()
    delete(g.m, key)
    g.mu.Unlock()
    return c.val, c.err, false
}

func main() {
    var sf SingleFlight
    var upstreamCalls atomic.Int32
    var wg sync.WaitGroup

    for range 100 {
        wg.Add(1)
        go func() {
            defer wg.Done()
            _, _, _ = sf.Do("tenantA:/products", func() (any, error) {
                upstreamCalls.Add(1)
                time.Sleep(30 * time.Millisecond)
                return "cached-json", nil
            })
        }()
    }
    wg.Wait()
    fmt.Printf("100 concurrent requests -> upstreamCalls=%d\\n", upstreamCalls.Load())
}`,
          output: `100 concurrent requests -> upstreamCalls=1`,
        },
      ],
    },
    {
      id: "go-mc-06-ttl-cache-http",
      title: "06 [Intermediate] · Thread-Safe TTL Cache + Reaper + HTTP API",
      summary: "Month 1 Week 1 & Month 2 Week 6 (45-min round): `RWMutex`, injected clock, context-stopped reaper, and HTTP handlers.",
      blocks: [
        {
          type: "code",
          lang: "go",
          label: "GO · Complete TTL Cache + HTTP API Simulation",
          code: `package main

import (
    "context"
    "fmt"
    "net/http"
    "net/http/httptest"
    "sync"
    "time"
)

type entry struct {
    val string
    exp time.Time
}

type TTLCache struct {
    mu   sync.RWMutex
    data map[string]entry
    now  func() time.Time
}

func NewTTLCache(ctx context.Context, sweepEvery time.Duration, now func() time.Time) *TTLCache {
    c := &TTLCache{data: make(map[string]entry), now: now}
    go func() {
        t := time.NewTicker(sweepEvery)
        defer t.Stop()
        for {
            select {
            case <-ctx.Done():
                return
            case <-t.C:
                c.evictExpired()
            }
        }
    }()
    return c
}

func (c *TTLCache) evictExpired() {
    now := c.now()
    c.mu.Lock()
    for k, e := range c.data {
        if !now.Before(e.exp) {
            delete(c.data, k)
        }
    }
    c.mu.Unlock()
}

func (c *TTLCache) Set(k, v string, ttl time.Duration) {
    c.mu.Lock()
    c.data[k] = entry{val: v, exp: c.now().Add(ttl)}
    c.mu.Unlock()
}

func (c *TTLCache) Get(k string) (string, bool) {
    now := c.now()
    c.mu.RLock()
    e, ok := c.data[k]
    c.mu.RUnlock()
    if !ok || !now.Before(e.exp) {
        return "", false
    }
    return e.val, true
}

func main() {
    ctx, cancel := context.WithCancel(context.Background())
    defer cancel()

    cur := time.Unix(1000, 0)
    cache := NewTTLCache(ctx, time.Minute, func() time.Time { return cur })
    cache.Set("k1", "hello", 5*time.Second)

    mux := http.NewServeMux()
    mux.HandleFunc("GET /cache/{key}", func(w http.ResponseWriter, r *http.Request) {
        v, ok := cache.Get(r.PathValue("key"))
        if !ok {
            http.NotFound(w, r)
            return
        }
        w.Write([]byte(v))
    })

    rec1 := httptest.NewRecorder()
    mux.ServeHTTP(rec1, httptest.NewRequest("GET", "/cache/k1", nil))
    cur = cur.Add(6 * time.Second) // Advance fake clock past TTL!
    rec2 := httptest.NewRecorder()
    mux.ServeHTTP(rec2, httptest.NewRequest("GET", "/cache/k1", nil))

    fmt.Printf("t=0s: %d (%s) | t=6s: %d\\n", rec1.Code, rec1.Body.String(), rec2.Code)
}`,
          output: `t=0s: 200 (hello) | t=6s: 404`,
        },
      ],
    },
    {
      id: "go-mc-07-sharded-ratelimiter",
      title: "07 [Advanced] · 32-Shard Per-Tenant Token-Bucket Rate Limiter",
      summary: "Month 1 Week 3 (45-min round): sharded buckets, lazy refill, context-stopped cleanup, and benchmark-ready design.",
      blocks: [
        {
          type: "code",
          lang: "go",
          label: "GO · Complete Sharded Rate Limiter + Simulation",
          caption: "Verify with `go test -bench=. -benchmem` comparing `shards=1` vs `shards=32` under `-race`.",
          code: `package main

import (
    "fmt"
    "hash/fnv"
    "sync"
    "time"
)

type bucket struct {
    tokens float64
    last   time.Time
}

type shard struct {
    mu sync.Mutex
    m  map[string]*bucket
}

type RateLimiter struct {
    shards [32]shard
    cap    float64
    rate   float64
    now    func() time.Time
}

func NewRateLimiter(cap int, refillPerSec float64, now func() time.Time) *RateLimiter {
    rl := &RateLimiter{cap: float64(cap), rate: refillPerSec, now: now}
    for i := range rl.shards {
        rl.shards[i].m = make(map[string]*bucket)
    }
    return rl
}

func (r *RateLimiter) shardFor(tenant string) *shard {
    h := fnv.New32a()
    _, _ = h.Write([]byte(tenant))
    return &r.shards[h.Sum32()%32]
}

func (r *RateLimiter) Allow(tenant string) (allowed bool, retryAfter time.Duration) {
    sh := r.shardFor(tenant)
    sh.mu.Lock()
    defer sh.mu.Unlock()

    now := r.now()
    b, ok := sh.m[tenant]
    if !ok {
        b = &bucket{tokens: r.cap, last: now}
        sh.m[tenant] = b
    }
    elapsed := now.Sub(b.last).Seconds()
    if elapsed > 0 {
        b.tokens = min(r.cap, b.tokens+elapsed*r.rate)
        b.last = now
    }
    if b.tokens >= 1.0 {
        b.tokens -= 1.0
        return true, 0
    }
    waitSec := (1.0 - b.tokens) / r.rate
    return false, time.Duration(waitSec * float64(time.Second))
}

func main() {
    cur := time.Unix(100, 0)
    rl := NewRateLimiter(2, 1.0, func() time.Time { return cur }) // burst=2, 1 req/s

    for i := 1; i <= 3; i++ {
        ok, retry := rl.Allow("tenant-a")
        fmt.Printf("req %d tenant-a: allowed=%v retry=%v\\n", i, ok, retry)
    }
    okB, _ := rl.Allow("tenant-b")
    fmt.Println("tenant-b isolated:", okB)
}`,
          output: `req 1 tenant-a: allowed=true retry=0s
req 2 tenant-a: allowed=true retry=0s
req 3 tenant-a: allowed=false retry=1s
tenant-b isolated: true`,
        },
      ],
    },
    {
      id: "go-mc-08-circuit-breaker",
      title: "08 [Advanced] · 3-State Circuit Breaker (`Closed -> Open -> Half-Open`)",
      summary: "Month 1 Week 4 (`sentinel-gw`): fail fast during upstream degradation, probe once after cooldown, and recover cleanly.",
      blocks: [
        {
          type: "code",
          lang: "go",
          label: "GO · Complete Circuit Breaker + State Transition Simulation",
          code: `package main

import (
    "errors"
    "fmt"
    "sync"
    "time"
)

type State int

const (
    Closed State = iota
    Open
    HalfOpen
)

var ErrCircuitOpen = errors.New("circuit open")

type CircuitBreaker struct {
    mu          sync.Mutex
    state       State
    failures    int
    threshold   int
    cooldown    time.Duration
    openUntil   time.Time
    halfProbeIn bool
    now         func() time.Time
}

func NewCB(threshold int, cooldown time.Duration, now func() time.Time) *CircuitBreaker {
    return &CircuitBreaker{threshold: threshold, cooldown: cooldown, now: now}
}

func (cb *CircuitBreaker) Call(fn func() error) error {
    cb.mu.Lock()
    switch cb.state {
    case Open:
        if cb.now().Before(cb.openUntil) {
            cb.mu.Unlock()
            return ErrCircuitOpen
        }
        cb.state = HalfOpen
        cb.halfProbeIn = true
    case HalfOpen:
        if cb.halfProbeIn {
            cb.mu.Unlock()
            return ErrCircuitOpen // Cap concurrent half-open probes to 1!
        }
        cb.halfProbeIn = true
    }
    cb.mu.Unlock()

    err := fn()

    cb.mu.Lock()
    defer cb.mu.Unlock()
    cb.halfProbeIn = false
    if err == nil {
        cb.state, cb.failures = Closed, 0
        return nil
    }
    cb.failures++
    if cb.state == HalfOpen || cb.failures >= cb.threshold {
        cb.state = Open
        cb.openUntil = cb.now().Add(cb.cooldown)
    }
    return err
}

func main() {
    cur := time.Unix(100, 0)
    cb := NewCB(2, 5*time.Second, func() time.Time { return cur })
    fail := func() error { return errors.New("500") }
    ok := func() error { return nil }

    fmt.Println("1:", cb.Call(fail))
    fmt.Println("2 (trips Open):", cb.Call(fail))
    fmt.Println("3 (fast fail):", cb.Call(ok))

    cur = cur.Add(6 * time.Second) // Cooldown expires -> HalfOpen probe succeeds!
    fmt.Println("4 (HalfOpen -> Closed):", cb.Call(ok))
}`,
          output: `1: 500
2 (trips Open): 500
3 (fast fail): circuit open
4 (HalfOpen -> Closed): <nil>`,
        },
      ],
    },
    {
      id: "go-mc-09-deadlock-free-ledger",
      title: "09 [Deep] · Deadlock-Free Ledger (Ordered Locks + Idempotency)",
      summary: "Acquire locks in sorted account-ID order + idempotency map so 200 concurrent opposite transfers never deadlock.",
      blocks: [
        {
          type: "code",
          lang: "go",
          label: "GO · Complete Ledger + 200-Goroutine Deadlock Stress Test",
          code: `package main

import (
    "errors"
    "fmt"
    "sync"
)

type Account struct {
    ID  string
    mu  sync.Mutex
    bal int64
}

type Ledger struct {
    mu   sync.Mutex
    seen map[string]bool
    accs map[string]*Account
}

func NewLedger() *Ledger {
    return &Ledger{seen: map[string]bool{}, accs: map[string]*Account{}}
}

func (l *Ledger) Open(id string, cents int64) {
    l.accs[id] = &Account{ID: id, bal: cents}
}

func (l *Ledger) Transfer(fromID, toID string, cents int64, idemKey string) error {
    if fromID == toID || cents <= 0 {
        return errors.New("invalid transfer")
    }
    l.mu.Lock()
    if l.seen[idemKey] {
        l.mu.Unlock()
        return nil
    }
    l.seen[idemKey] = true
    a, b := l.accs[fromID], l.accs[toID]
    l.mu.Unlock()

    first, second := a, b
    if b.ID < a.ID {
        first, second = b, a // Canonical lock order prevents AB-BA deadlock!
    }
    first.mu.Lock()
    defer first.mu.Unlock()
    second.mu.Lock()
    defer second.mu.Unlock()

    if a.bal < cents {
        return errors.New("insufficient funds")
    }
    a.bal -= cents
    b.bal += cents
    return nil
}

func main() {
    lg := NewLedger()
    lg.Open("A", 10000)
    lg.Open("B", 10000)

    var wg sync.WaitGroup
    for i := range 100 {
        wg.Add(2)
        go func(n int) {
            defer wg.Done()
            _ = lg.Transfer("A", "B", 10, fmt.Sprintf("ab-%d", n))
        }(i)
        go func(n int) {
            defer wg.Done()
            _ = lg.Transfer("B", "A", 10, fmt.Sprintf("ba-%d", n))
        }(i)
    }
    wg.Wait()
    fmt.Printf("A=%d B=%d (sum=%d, expected 20000)\\n",
        lg.accs["A"].bal, lg.accs["B"].bal, lg.accs["A"].bal+lg.accs["B"].bal)
}`,
          output: `A=10000 B=10000 (sum=20000, expected 20000)`,
        },
      ],
    },
    {
      id: "go-mc-10-heap-scheduler",
      title: "10 [Deep Capstone] · Delayed Task Scheduler (`container/heap` + Timer)",
      summary: "Zero-busy-wait delayed job scheduler waking immediately when an earlier task arrives, with graceful `Shutdown()`.",
      blocks: [
        {
          type: "code",
          lang: "go",
          label: "GO · Complete Heap Scheduler + Simulation",
          code: `package main

import (
    "container/heap"
    "fmt"
    "sync"
    "time"
)

type task struct {
    runAt time.Time
    fn    func()
}

type taskHeap []task

func (h taskHeap) Len() int           { return len(h) }
func (h taskHeap) Less(i, j int) bool { return h[i].runAt.Before(h[j].runAt) }
func (h taskHeap) Swap(i, j int)      { h[i], h[j] = h[j], h[i] }
func (h *taskHeap) Push(x any)        { *h = append(*h, x.(task)) }
func (h *taskHeap) Pop() any {
    old := *h
    x := old[len(old)-1]
    *h = old[:len(old)-1]
    return x
}

type Scheduler struct {
    mu   sync.Mutex
    q    taskHeap
    wake chan struct{}
    stop chan struct{}
    wg   sync.WaitGroup
}

func NewScheduler() *Scheduler {
    s := &Scheduler{wake: make(chan struct{}, 1), stop: make(chan struct{})}
    s.wg.Add(1)
    go s.loop()
    return s
}

func (s *Scheduler) Schedule(delay time.Duration, fn func()) {
    s.mu.Lock()
    heap.Push(&s.q, task{runAt: time.Now().Add(delay), fn: fn})
    s.mu.Unlock()
    select {
    case s.wake <- struct{}{}:
    default:
    }
}

func (s *Scheduler) loop() {
    defer s.wg.Done()
    timer := time.NewTimer(time.Hour)
    defer timer.Stop()

    for {
        s.mu.Lock()
        if len(s.q) == 0 {
            s.mu.Unlock()
            select {
            case <-s.stop:
                return
            case <-s.wake:
                continue
            }
        }
        wait := time.Until(s.q[0].runAt)
        if wait <= 0 {
            t := heap.Pop(&s.q).(task)
            s.mu.Unlock()
            t.fn()
            continue
        }
        s.mu.Unlock()

        timer.Reset(wait)
        select {
        case <-s.stop:
            return
        case <-s.wake:
        case <-timer.C:
        }
    }
}

func (s *Scheduler) Stop() { close(s.stop); s.wg.Wait() }

func main() {
    sched := NewScheduler()
    var wg sync.WaitGroup
    wg.Add(2)

    sched.Schedule(80*time.Millisecond, func() { fmt.Println("2nd (80ms)"); wg.Done() })
    sched.Schedule(20*time.Millisecond, func() { fmt.Println("1st (20ms — woke early!)"); wg.Done() })

    wg.Wait()
    sched.Stop()
}`,
          output: `1st (20ms — woke early!)
2nd (80ms)`,
        },
      ],
    },
  ],
};
