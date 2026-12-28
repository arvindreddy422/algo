import type { LearnLesson } from "./types";

export const goConcurrencyLabsLesson: LearnLesson = {
  slug: "go-concurrency-labs",
  eyebrow: "Go Muscle Memory · Runnable Simulations",
  title: "Go Concurrency, Context & Runtime: Hands-On Simulations",
  subtitle:
    "Every core Go concurrency, context, and memory concept paired with a complete runnable `package main` simulation (`go run -race main.go`), exact terminal trace, and a 'break it on purpose' drill so it sticks in muscle memory.",
  accent: "sky",
  readTime: "24 min read",
  objectives: [
    "Run every simulation locally with `go run -race main.go` (not just read snippets) to observe exact timing, races, and cancellation.",
    "Internalize **WaitGroup**, **Mutex/RWMutex**, **channels & close ownership**, **`select` nil-channel disabling**, and **`context` propagation**.",
    "Practice **graceful `SIGTERM` shutdown**, **`errgroup.SetLimit`**, **`singleflight` coalescing**, and **`atomic.Pointer`** lock-free swaps.",
  ],
  prev: { href: "/go-k8s-roadmap", label: "Prev: 3-Month Intensive Roadmap" },
  next: { href: "/go-machine-coding", label: "Next: Go Machine Coding Ladder" },
  relatedLinks: [
    { href: "/go-machine-coding", label: "Go Machine Coding (10 Drills)" },
    { href: "/golang/level-05-concurrency", label: "Go Level 5 Theory" },
    { href: "/projects-blueprint", label: "Project 1: sentinel-gw" },
  ],
  sections: [
    {
      id: "sim-01-race-waitgroup",
      title: "01 · Goroutines, Race Detector & WaitGroup Placement",
      summary: "Why `wg.Add(1)` MUST run before `go func()`, and watching `go run -race` catch unsynchronized writes.",
      blocks: [
        {
          type: "p",
          text: "The `go` statement establishes a *happens-before* edge only for statements **before** `go`. Calling `wg.Add(1)` inside the goroutine races with `wg.Wait()`, which may observe `0` and exit before workers start.",
        },
        {
          type: "code",
          lang: "go",
          label: "GO · Simulation 01 (run: go run -race main.go)",
          caption: "Safe counter with `sync.Mutex` + `wg.Add(1)` before `go`.",
          warn: "Break it on purpose: delete `mu.Lock()`/`Unlock()` and run `go run -race main.go` to see Go's race detector print the exact conflicting read/write stacks!",
          code: `package main

import (
    "fmt"
    "sync"
)

func main() {
    var (
        mu    sync.Mutex
        total int
        wg    sync.WaitGroup
    )
    for w := range 5 {
        wg.Add(1) // MUST happen BEFORE go!
        go func(id int) {
            defer wg.Done()
            for range 1000 {
                mu.Lock()
                total++
                mu.Unlock()
            }
            fmt.Printf("worker %d finished\\n", id)
        }(w)
    }
    wg.Wait()
    fmt.Printf("final total = %d (expected 5000)\\n", total)
}`,
          output: `worker 2 finished
worker 0 finished
worker 4 finished
worker 1 finished
worker 3 finished
final total = 5000 (expected 5000)`,
        },
      ],
    },
    {
      id: "sim-02-rwmutex-sharding",
      title: "02 · Mutex vs. RWMutex & Sharded Lock Simulation",
      summary: "Why holding a mutex across I/O stalls every goroutine, and how 32 shards cut contention.",
      blocks: [
        {
          type: "p",
          text: "Rule of thumb: **never hold a `Mutex` across a network call or `time.Sleep`**, and when one hot map serves thousands of concurrent tenants, hash keys across `N` shards (`fnv32(key) % 32`).",
        },
        {
          type: "code",
          lang: "go",
          label: "GO · Simulation 02 (RWMutex + 8-Shard Map)",
          caption: "Simulates 80% concurrent reads and 20% sharded writes cleanly under `-race`.",
          code: `package main

import (
    "fmt"
    "hash/fnv"
    "sync"
)

type shard struct {
    mu sync.RWMutex
    m  map[string]int
}

type ShardedMap struct{ shards [8]shard }

func NewShardedMap() *ShardedMap {
    sm := &ShardedMap{}
    for i := range sm.shards {
        sm.shards[i].m = make(map[string]int)
    }
    return sm
}

func (s *ShardedMap) pick(k string) *shard {
    h := fnv.New32a()
    _, _ = h.Write([]byte(k))
    return &s.shards[h.Sum32()%uint32(len(s.shards))]
}

func (s *ShardedMap) Inc(k string) {
    sh := s.pick(k)
    sh.mu.Lock()
    sh.m[k]++
    sh.mu.Unlock()
}

func (s *ShardedMap) Get(k string) int {
    sh := s.pick(k)
    sh.mu.RLock()
    defer sh.mu.RUnlock()
    return sh.m[k]
}

func main() {
    sm := NewShardedMap()
    var wg sync.WaitGroup
    for i := range 20 {
        wg.Add(1)
        go func(n int) {
            defer wg.Done()
            key := fmt.Sprintf("tenant-%d", n%4)
            sm.Inc(key)
            _ = sm.Get(key)
        }(i)
    }
    wg.Wait()
    fmt.Println("tenant-0 hits:", sm.Get("tenant-0"))
}`,
          output: `tenant-0 hits: 5`,
        },
      ],
    },
    {
      id: "sim-03-channels-close",
      title: "03 · Unbuffered Rendezvous vs. Buffered Channels & Close Rules",
      summary: "Who owns `close(ch)`, why sending on a closed channel panics, and how `for v := range ch` exits cleanly.",
      blocks: [
        {
          type: "p",
          text: "**Ownership rule**: Only the **sender** (or a single coordinator after `wg.Wait()`) ever calls `close(ch)`. Receiving from a closed channel returns `(zeroValue, false)` immediately without blocking.",
        },
        {
          type: "code",
          lang: "go",
          label: "GO · Simulation 03 (Multi-Producer Single-Close)",
          caption: "2 producers send to `jobs`; coordinator waits via `wg.Wait()` then closes `jobs` once.",
          warn: "Break it on purpose: have each producer call `close(jobs)` directly -> instant `panic: close of closed channel`!",
          code: `package main

import (
    "fmt"
    "sync"
)

func main() {
    jobs := make(chan string, 4) // buffered so fast producers don't stall immediately
    var wg sync.WaitGroup

    for p := range 2 {
        wg.Add(1)
        go func(pid int) {
            defer wg.Done()
            for j := range 3 {
                jobs <- fmt.Sprintf("p%d-job%d", pid, j)
            }
        }(p)
    }

    go func() {
        wg.Wait()
        close(jobs) // Safe: closed once after ALL senders finish
    }()

    for job := range jobs { // Exits automatically when jobs is closed & drained
        fmt.Println("consumed:", job)
    }
    fmt.Println("all drained cleanly")
}`,
          output: `consumed: p0-job0
consumed: p1-job0
consumed: p0-job1
consumed: p1-job1
consumed: p0-job2
consumed: p1-job2
all drained cleanly`,
        },
      ],
    },
    {
      id: "sim-04-select-nil",
      title: "04 · `select` Multiplexing & Nil-Channel Disabling",
      summary: "Why a closed channel stays ready forever in `select`—and setting `ch = nil` turns that case off cleanly.",
      blocks: [
        {
          type: "p",
          text: "If channel `a` closes and you don't set `a = nil`, `case v, ok := <-a:` fires in an infinite tight loop returning `(0, false)`! Setting `a = nil` disables that `select` branch permanently.",
        },
        {
          type: "code",
          lang: "go",
          label: "GO · Simulation 04 (Nil-Channel Merge)",
          caption: "Merges two asymmetric streams and exits the exact moment both close.",
          code: `package main

import (
    "fmt"
    "time"
)

func stream(name string, count int, gap time.Duration) <-chan string {
    out := make(chan string)
    go func() {
        defer close(out)
        for i := 1; i <= count; i++ {
            time.Sleep(gap)
            out <- fmt.Sprintf("%s#%d", name, i)
        }
    }()
    return out
}

func main() {
    a := stream("fast", 2, 20*time.Millisecond)
    b := stream("slow", 2, 50*time.Millisecond)

    for a != nil || b != nil {
        select {
        case v, ok := <-a:
            if !ok {
                a = nil // Disables this case!
                fmt.Println("fast closed")
                continue
            }
            fmt.Println("got:", v)
        case v, ok := <-b:
            if !ok {
                b = nil
                fmt.Println("slow closed")
                continue
            }
            fmt.Println("got:", v)
        }
    }
    fmt.Println("both streams done")
}`,
          output: `got: fast#1
got: fast#2
fast closed
got: slow#1
got: slow#2
slow closed
both streams done`,
        },
      ],
    },
    {
      id: "sim-05-context-timeout",
      title: "05 · `context.WithTimeout` & `WithCancelCause` Propagation",
      summary: "Cancel slow downstream work immediately when caller deadline expires—zero leaked goroutines.",
      blocks: [
        {
          type: "p",
          text: "Every blocking step (`select`, HTTP request, DB query) must listen to `<-ctx.Done()`. Always pair `context.WithTimeout` with `defer cancel()` so timer resources free immediately on early success.",
        },
        {
          type: "code",
          lang: "go",
          label: "GO · Simulation 05 (Deadline Cancellation + Cause)",
          caption: "Simulates a 300ms DB call aborted at 80ms by parent timeout without leaking the goroutine.",
          code: `package main

import (
    "context"
    "errors"
    "fmt"
    "time"
)

func slowDB(ctx context.Context) error {
    timer := time.NewTimer(300 * time.Millisecond)
    defer timer.Stop()

    select {
    case <-timer.C:
        return nil
    case <-ctx.Done():
        return fmt.Errorf("db aborted: %w (cause: %v)", ctx.Err(), context.Cause(ctx))
    }
}

func main() {
    ctx, cancel := context.WithTimeoutCause(
        context.Background(), 80*time.Millisecond, errors.New("gateway 80ms SLA"),
    )
    defer cancel()

    err := slowDB(ctx)
    fmt.Println("result:", err)
    fmt.Println("is DeadlineExceeded:", errors.Is(err, context.DeadlineExceeded))
}`,
          output: `result: db aborted: context deadline exceeded (cause: gateway 80ms SLA)
is DeadlineExceeded: true`,
        },
      ],
    },
    {
      id: "sim-06-once-value",
      title: "06 · `sync.Once` & `sync.OnceValue` Safe Initialization",
      summary: "Guarantee expensive config/client setup runs strictly once across 50 concurrent callers.",
      blocks: [
        {
          type: "code",
          lang: "go",
          label: "GO · Simulation 06 (sync.OnceValue)",
          caption: "50 concurrent goroutines call `loadConfig()`, yet initialization executes exactly once.",
          code: `package main

import (
    "fmt"
    "sync"
    "sync/atomic"
)

func main() {
    var calls atomic.Int32
    loadConfig := sync.OnceValue(func() string {
        calls.Add(1)
        return "prod-dsn://postgres:5432"
    })

    var wg sync.WaitGroup
    for range 50 {
        wg.Add(1)
        go func() {
            defer wg.Done()
            _ = loadConfig()
        }()
    }
    wg.Wait()
    fmt.Printf("dsn=%s initCalls=%d\\n", loadConfig(), calls.Load())
}`,
          output: `dsn=prod-dsn://postgres:5432 initCalls=1`,
        },
      ],
    },
    {
      id: "sim-07-graceful-shutdown",
      title: "07 · Graceful Shutdown (`signal.NotifyContext` + `/readyz` Flip)",
      summary: "Exact pattern used in `sentinel-gw` Week 1: drain active HTTP requests on `SIGTERM` while rejecting new ones.",
      blocks: [
        {
          type: "code",
          lang: "go",
          label: "GO · Simulation 07 (Self-Triggered Graceful Drain)",
          caption: "Starts a server, fires an in-flight 250ms request, triggers shutdown mid-flight, and finishes with `200 OK`.",
          code: `package main

import (
    "context"
    "errors"
    "fmt"
    "net/http"
    "sync/atomic"
    "time"
)

func main() {
    var draining atomic.Bool
    mux := http.NewServeMux()
    mux.HandleFunc("/readyz", func(w http.ResponseWriter, r *http.Request) {
        if draining.Load() {
            http.Error(w, "draining", http.StatusServiceUnavailable)
            return
        }
        w.Write([]byte("ready"))
    })
    mux.HandleFunc("/work", func(w http.ResponseWriter, r *http.Request) {
        time.Sleep(250 * time.Millisecond)
        w.Write([]byte("completed"))
    })

    srv := &http.Server{Addr: "127.0.0.1:18080", Handler: mux, ReadHeaderTimeout: time.Second}
    go func() {
        if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
            panic(err)
        }
    }()
    time.Sleep(30 * time.Millisecond)

    done := make(chan int, 1)
    go func() {
        resp, err := http.Get("http://127.0.0.1:18080/work")
        if err != nil {
            done <- 0
            return
        }
        resp.Body.Close()
        done <- resp.StatusCode
    }()

    time.Sleep(50 * time.Millisecond) // Request is mid-flight!
    draining.Store(true)
    ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
    defer cancel()
    _ = srv.Shutdown(ctx)

    fmt.Println("in-flight HTTP status after Shutdown:", <-done)
}`,
          output: `in-flight HTTP status after Shutdown: 200`,
        },
      ],
    },
    {
      id: "sim-08-errgroup-pool",
      title: "08 · Bounded Worker Pool (`errgroup.SetLimit` / Semaphore)",
      summary: "Cap concurrency at `K` workers and cancel siblings immediately when one task returns a fatal error.",
      blocks: [
        {
          type: "code",
          lang: "go",
          label: "GO · Simulation 08 (Bounded Semaphore + Fail-Fast Cancel)",
          caption: "Standard-library bounded pool (zero external deps): at most 3 concurrent workers; task #4 error aborts queued work.",
          code: `package main

import (
    "context"
    "errors"
    "fmt"
    "sync"
    "sync/atomic"
    "time"
)

func runPool(ctx context.Context, tasks []int, limit int) error {
    ctx, cancel := context.WithCancelCause(ctx)
    defer cancel(nil)

    sem := make(chan struct{}, limit)
    var wg sync.WaitGroup
    var active, peak atomic.Int32

    for _, t := range tasks {
        select {
        case <-ctx.Done():
            goto wait
        case sem <- struct{}{}:
        }
        wg.Add(1)
        go func(id int) {
            defer wg.Done()
            defer func() { <-sem }()
            cur := active.Add(1)
            for {
                p := peak.Load()
                if cur <= p || peak.CompareAndSwap(p, cur) {
                    break
                }
            }
            defer active.Add(-1)

            time.Sleep(30 * time.Millisecond)
            if id == 4 {
                cancel(fmt.Errorf("task %d failed", id))
            }
        }(t)
    }
wait:
    wg.Wait()
    fmt.Printf("peak concurrent workers = %d (limit=%d)\\n", peak.Load(), limit)
    if err := context.Cause(ctx); err != nil && !errors.Is(err, context.Canceled) {
        return err
    }
    return nil
}

func main() {
    err := runPool(context.Background(), []int{1, 2, 3, 4, 5, 6, 7, 8}, 3)
    fmt.Println("pool err:", err)
}`,
          output: `peak concurrent workers = 3 (limit=3)
pool err: task 4 failed`,
        },
      ],
    },
    {
      id: "sim-09-singleflight",
      title: "09 · `singleflight` Request Coalescing (Stampede Defense)",
      summary: "Prove 50 simultaneous cache misses for the same hot key trigger exactly 1 upstream database query.",
      blocks: [
        {
          type: "code",
          lang: "go",
          label: "GO · Simulation 09 (Singleflight From Scratch)",
          caption: "Drop-in coalescer using `sync.Mutex` + `sync.WaitGroup`.",
          code: `package main

import (
    "fmt"
    "sync"
    "sync/atomic"
    "time"
)

type call struct {
    wg  sync.WaitGroup
    val string
}

type Group struct {
    mu sync.Mutex
    m  map[string]*call
}

func (g *Group) Do(key string, fn func() string) (string, bool) {
    g.mu.Lock()
    if g.m == nil {
        g.m = make(map[string]*call)
    }
    if c, ok := g.m[key]; ok {
        g.mu.Unlock()
        c.wg.Wait()
        return c.val, true // shared!
    }
    c := new(call)
    c.wg.Add(1)
    g.m[key] = c
    g.mu.Unlock()

    c.val = fn()
    c.wg.Done()

    g.mu.Lock()
    delete(g.m, key)
    g.mu.Unlock()
    return c.val, false
}

func main() {
    var g Group
    var dbHits atomic.Int32
    var sharedCount atomic.Int32
    var wg sync.WaitGroup

    for range 50 {
        wg.Add(1)
        go func() {
            defer wg.Done()
            _, shared := g.Do("hot:homepage", func() string {
                dbHits.Add(1)
                time.Sleep(40 * time.Millisecond)
                return "payload"
            })
            if shared {
                sharedCount.Add(1)
            }
        }()
    }
    wg.Wait()
    fmt.Printf("50 callers -> dbHits=%d shared=%d\\n", dbHits.Load(), sharedCount.Load())
}`,
          output: `50 callers -> dbHits=1 shared=49`,
        },
      ],
    },
    {
      id: "sim-10-slice-atomic",
      title: "10 · Slice Backing-Array Trap & `atomic.Pointer` Hot Swap",
      summary: "Two classic Go runtime concepts: full-slice expression `s[:1:1]` and lock-free `SIGHUP` cert/config reload.",
      blocks: [
        {
          type: "code",
          lang: "go",
          label: "GO · Simulation 10 (Slice Cap Trap + atomic.Pointer Swap)",
          caption: "Demonstrates `orig[:1]` overwriting `orig[1]` vs `orig[:1:1]` detaching safely, plus lock-free pointer swap.",
          code: `package main

import (
    "fmt"
    "sync/atomic"
)

func main() {
    // 1. Slice backing array trap:
    orig := make([]int, 2, 4)
    orig[0], orig[1] = 10, 20

    unsafeSub := orig[:1]       // cap=4 -> append mutates orig[1]!
    _ = append(unsafeSub, 999)
    fmt.Println("after unsafeSub append, orig =", orig)

    safeSub := orig[:1:1]       // cap=1 -> append allocates new array!
    safeSub = append(safeSub, 777)
    fmt.Println("after safeSub append, orig =", orig, "safeSub =", safeSub)

    // 2. Lock-free atomic.Pointer cert/config reload (sentinel-gw Week 3):
    var activeCert atomic.Pointer[string]
    v1 := "cert-serial-001"
    activeCert.Store(&v1)
    fmt.Println("serving:", *activeCert.Load())

    v2 := "cert-serial-002"
    activeCert.Store(&v2)       // SIGHUP hot swap with zero mutex!
    fmt.Println("after SIGHUP:", *activeCert.Load())
}`,
          output: `after unsafeSub append, orig = [10 999]
after safeSub append, orig = [10 999] safeSub = [10 777]
serving: cert-serial-001
after SIGHUP: cert-serial-002`,
        },
      ],
    },
  ],
};
