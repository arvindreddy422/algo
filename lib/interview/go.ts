import type { InterviewTrack } from "./types";

export const goInterview: InterviewTrack = {
  slug: "golang",
  title: "Golang Interview Question Bank",
  blurb:
    "Curated Go interview prep ranked by interview frequency — from slices, interfaces, and errors to concurrency internals, production SQL/HTTP, tricky output bugs, and live machine coding.",
  levels: [
    {
      id: "core",
      title: "1. Core Fundamentals",
      subtitle: "SDE-1 · Backend Transition",
      focus: "Slices, maps, interfaces, errors, defer, and value vs pointer semantics.",
      topics: [
        {
          id: "core-data",
          title: "Slices, Arrays & Maps",
          questions: [
            {
              q: "How does a slice work internally, and why can appending to a sub-slice mutate the parent slice?",
              hint: "3-word header: pointer, len, cap. Appending mutates shared backing array when len < cap.",
              a: "A slice is a 24-byte header (`ptr`, `len`, `cap`) pointing into a backing array. Passing a slice copies only the header. If `append` fits within `cap`, it writes directly into the shared backing array past the caller's `len`; if `len == cap`, `append` allocates a larger backing array and detaches. Use a full slice expression `s[a:b:b]` to cap capacity and force copy-on-append.",
              code: `orig := make([]int, 2, 4) // len=2, cap=4: [0, 0 | _, _]
orig[0], orig[1] = 1, 2

sub := orig[:1]           // len=1, cap=4 (shares backing array)
sub = append(sub, 99)     // fits in cap! overwrites orig[1] -> orig is [1, 99]

safe := orig[:1:1]        // len=1, cap=1 (full slice expression)
safe = append(safe, 77)   // allocates new backing array; orig stays [1, 99]`,
            },
            {
              q: "How do you safely copy a slice or preallocate without extra allocations?",
              hint: "make([]T, len) before copy; make([]T, 0, n) before append loop.",
              a: "`copy(dst, src)` copies `min(len(dst), len(src))` elements—if `dst` has length 0 (`var dst []int`), `copy` writes nothing. When building a slice in a loop of known size, allocate `make([]T, 0, n)` once to avoid repeated doubling copies.",
              code: `src := []int{1, 2, 3}
dst := make([]int, len(src))
copy(dst, src) // len(dst) must be > 0

// Building from scratch with known capacity:
out := make([]int, 0, len(src))
for _, v := range src {
    out = append(out, v*2)
}`,
            },
            {
              q: "Why are Go maps not safe for concurrent writes, and how do you inspect a nil map vs an initialized map?",
              hint: "Reads from nil map work; writes panic. Concurrent read+write throws fatal error (unrecoverable).",
              a: "Reading a `nil` map returns the zero value safely, whereas writing to a `nil` map panics immediately. Concurrent map read + write (or write + write) causes the runtime to throw a fatal `concurrent map read and map write` crash that `recover()` cannot catch. Protect shared maps with `sync.RWMutex` or shard by key hash; use `sync.Map` mostly for write-once/read-many or disjoint-key caches.",
              code: `var nilMap map[string]int
_ = nilMap["missing"] // ok -> 0, false
// nilMap["k"] = 1    // PANIC: assignment to entry in nil map

type SafeCounter struct {
    mu sync.RWMutex
    m  map[string]int
}

func (c *SafeCounter) Inc(k string) {
    c.mu.Lock()
    defer c.mu.Unlock()
    if c.m == nil {
        c.m = make(map[string]int)
    }
    c.m[k]++
}`,
            },
          ],
        },
        {
          id: "core-types",
          title: "Pointers, Interfaces & Errors",
          questions: [
            {
              q: "When should a method have a pointer receiver `*T` vs a value receiver `T`?",
              hint: "Mutation, struct size/sync fields, and receiver consistency.",
              a: "Use a pointer receiver `*T` when the method mutates the receiver, when the struct contains a non-copyable field like `sync.Mutex`, or when the struct is large enough that copying is expensive. Stay consistent across all methods on a type. Remember: only `*T` (not `T`) implements an interface if any method has a pointer receiver.",
              code: `type BankAccount struct {
    mu      sync.Mutex
    balance int64
}

func (a *BankAccount) Deposit(amount int64) { // must be *BankAccount
    a.mu.Lock()
    defer a.mu.Unlock()
    a.balance += amount
}`,
            },
            {
              q: "What is the typed-nil interface trap, and how do you avoid it?",
              hint: "Interface = (concrete type, data pointer). An interface holding (*MyErr)(nil) is != nil.",
              a: "An interface value is two words: `(type, value)`. It equals `nil` only when **both** words are `nil`. Returning a typed nil pointer like `var err *CustomErr = nil` as `error` produces `(type=*CustomErr, val=nil)`, so `err != nil` evaluates to `true`. Always return untyped `nil` directly from functions returning `error`.",
              code: `type CustomErr struct{ msg string }
func (e *CustomErr) Error() string { return e.msg }

func broken() error {
    var e *CustomErr // nil pointer of concrete type *CustomErr
    return e         // interface is (*CustomErr, nil) -> err != nil is TRUE!
}

func fixed(ok bool) error {
    if ok {
        return nil // untyped nil -> (nil, nil) -> err == nil
    }
    return &CustomErr{msg: "failed"}
}`,
            },
            {
              q: "How do `fmt.Errorf(\"%w\")`, `errors.Is`, `errors.As`, and `errors.Join` work together?",
              hint: "%w preserves the error chain; Is checks sentinel equality, As extracts typed errors.",
              a: "`%w` wraps an error so its causal chain stays inspectable (`%v` formats as text and breaks the chain). `errors.Is(err, target)` walks the tree for a matching sentinel value, while `errors.As(err, &target)` extracts the first matching concrete/interface error type so you can read fields like HTTP status codes. `errors.Join` combines multiple independent errors cleanly.",
              code: `var ErrNotFound = errors.New("not found")

type QueryError struct {
    Code int
    Err  error
}
func (e *QueryError) Error() string { return fmt.Sprintf("code %d: %v", e.Code, e.Err) }
func (e *QueryError) Unwrap() error { return e.Err }

func handle(err error) {
    if errors.Is(err, ErrNotFound) { /* 404 */ }
    var qe *QueryError
    if errors.As(err, &qe) { /* inspect qe.Code */ }
}`,
            },
            {
              q: "In what order do `defer` statements execute, and when are their arguments evaluated?",
              hint: "LIFO execution; arguments evaluated immediately at the defer statement.",
              a: "`defer` pushes a function call onto a LIFO stack executed when the surrounding function returns (or unwinds during a panic). Crucially, the deferred function's arguments are evaluated **immediately** when `defer` runs—not when the function exits. To observe an updated variable or modify a named return value, wrap it in a closure.",
              code: `func inspect() (res int) {
    x := 10
    defer fmt.Println("immediate arg:", x) // prints 10!
    defer func() {
        res += 5 // modifies named return value after return sets res=20
    }()
    x = 99
    return 20 // final return value is 25
}`,
            },
          ],
        },
      ],
    },
    {
      id: "intermediate",
      title: "2. Intermediate / Mid-Level",
      subtitle: "SDE-1 / SDE-2 · Concurrency & Services",
      focus: "Goroutines, channels, context cancellation, sync primitives, and HTTP/SQL craft.",
      topics: [
        {
          id: "mid-concurrency",
          title: "Concurrency & Context",
          questions: [
            {
              q: "What happens when you send, receive, or close on nil, closed, or open channels?",
              hint: "Send to closed panics; receive from closed returns zero value immediately; nil blocks forever.",
              a: "Sending to a closed channel or closing an already-closed (or `nil`) channel panics. Receiving from a closed channel never blocks—it drains buffered elements and then returns `(zero, false)`. Operations on a `nil` channel block forever, which makes `nil` channels great for dynamically disabling a `select` branch.",
              code: `// Rule of thumb: the sender closes the channel, never the receiver.
select {
case v, ok := <-ch:
    if !ok {
        ch = nil // disable this case cleanly without spinning!
        continue
    }
    process(v)
case <-ctx.Done():
    return ctx.Err()
}`,
            },
            {
              q: "How do you prevent goroutine leaks when a downstream operation or producer is canceled?",
              hint: "Buffered channel of size 1 for single results, or select on ctx.Done().",
              a: "If a goroutine tries to send on an unbuffered channel after the caller returned early on timeout, that goroutine leaks forever. Fix single-result timeouts with a buffered channel of capacity 1 (`make(chan T, 1)`), and wrap multi-item sends in `select { case ch <- v: case <-ctx.Done(): return }`.",
              code: `func fetchWithTimeout(ctx context.Context) (string, error) {
    ch := make(chan string, 1) // buffer=1 prevents leak if caller times out
    go func() {
        ch <- slowCall()
    }()
    select {
    case res := <-ch:
        return res, nil
    case <-ctx.Done():
        return "", ctx.Err()
    }
}`,
            },
            {
              q: "When do you use `WaitGroup`, `errgroup.Group`, `Mutex`, `RWMutex`, `Once`, or `atomic`?",
              hint: "Match primitive to ownership: cancellation + error -> errgroup; hot counter -> atomic.",
              a: "`sync.WaitGroup` waits for fan-out tasks with no return value. `errgroup.WithContext` (from `golang.org/x/sync/errgroup`) adds first-error propagation, shared `ctx` cancellation, and `SetLimit(n)` bounded concurrency. Use `sync.Mutex` by default (use `RWMutex` only with heavy reads + non-trivial read lock duration), `sync.Once` for lazy thread-safe init, and `atomic.Int64`/`atomic.Pointer` for lock-free counters or immutable config swaps.",
              code: `g, ctx := errgroup.WithContext(parentCtx)
g.SetLimit(16) // bounded concurrency without manual semaphore

for _, id := range ids {
    g.Go(func() error {
        return syncUser(ctx, id) // cancels sibling tasks on first non-nil error
    })
}
if err := g.Wait(); err != nil {
    return err
}`,
            },
            {
              q: "How do you propagate deadlines cleanly across HTTP handlers, outbound calls, and SQL queries?",
              hint: "Thread r.Context() all the way down; always defer cancel().",
              a: "Every HTTP request carries `r.Context()`, which cancels automatically if the client disconnects. Wrap it with `context.WithTimeout` for SLA bounds, **always `defer cancel()`** to avoid timer leaks, and pass `ctx` to `http.NewRequestWithContext`, `db.QueryContext`, and Redis/gRPC calls. Only store trace/auth metadata in context—never large payloads or optional function parameters.",
              code: `func (h *Handler) GetOrder(w http.ResponseWriter, r *http.Request) {
    ctx, cancel := context.WithTimeout(r.Context(), 2*time.Second)
    defer cancel()

    order, err := h.repo.FindByID(ctx, r.PathValue("id"))
    if errors.Is(err, context.DeadlineExceeded) {
        http.Error(w, "upstream timeout", http.StatusGatewayTimeout)
        return
    }
    // ...
}`,
            },
          ],
        },
        {
          id: "mid-services",
          title: "Production HTTP, SQL & Resilience",
          questions: [
            {
              q: "What breaks if you deploy `http.ListenAndServe` and `http.Get` with default settings?",
              hint: "No timeouts anywhere + unbounded idle wait on deploy + connection reuse leaks if Body isn't drained.",
              a: "Default `http.Server` and `http.DefaultClient` have **zero timeouts**—Slowloris clients or hung upstreams exhaust file descriptors and goroutines. Always set `ReadHeaderTimeout`, `ReadTimeout`, `WriteTimeout`, `IdleTimeout`, reuse one `http.Client` with a configured `Timeout`/`Transport`, drain+close `resp.Body` so TCP connections return to the pool, and call `srv.Shutdown(ctx)` on `SIGTERM`.",
              code: `srv := &http.Server{
    Addr:              ":8080",
    Handler:           mux,
    ReadHeaderTimeout: 5 * time.Second,
    ReadTimeout:       10 * time.Second,
    WriteTimeout:      15 * time.Second,
    IdleTimeout:       60 * time.Second,
}
// On SIGTERM/SIGINT:
shutdownCtx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
defer cancel()
_ = srv.Shutdown(shutdownCtx) // stops accepting new conns, drains in-flight`,
            },
            {
              q: "How do you configure `database/sql` pooling and write a safe transaction helper?",
              hint: "SetMaxOpenConns, SetMaxIdleConns, SetConnMaxLifetime; defer Rollback before Commit.",
              a: "`*sql.DB` is a thread-safe connection pool, not a single connection. Always configure `SetMaxOpenConns`, `SetMaxIdleConns`, and `SetConnMaxLifetime` (shorter than DB/proxy idle timeouts). Inside a transaction, call `defer tx.Rollback()` right after `BeginTx` (no-op after `Commit`), and remember DB connections hold locks across network hops—never make external HTTP calls inside a SQL transaction.",
              code: `db.SetMaxOpenConns(25)
db.SetMaxIdleConns(25)
db.SetConnMaxLifetime(5 * time.Minute)

func withTx(ctx context.Context, db *sql.DB, fn func(*sql.Tx) error) error {
    tx, err := db.BeginTx(ctx, nil)
    if err != nil {
        return err
    }
    defer tx.Rollback() // safe no-op if Commit succeeds
    if err := fn(tx); err != nil {
        return err
    }
    return tx.Commit()
}`,
            },
          ],
        },
      ],
    },
    {
      id: "advanced",
      title: "3. Advanced / Production",
      subtitle: "SDE-2 / Senior Go · Runtime & Profiling",
      focus: "GMP scheduler, escape analysis, GC tuning (GOGC/GOMEMLIMIT), race detector, pprof.",
      topics: [
        {
          id: "adv-runtime",
          title: "Scheduler, Memory & GC",
          questions: [
            {
              q: "Explain the Go GMP scheduler and how it handles blocking syscalls vs network I/O.",
              hint: "G (goroutine), M (OS thread), P (logical processor + local run queue); netpoller parks Gs without blocking Ms.",
              a: "Go maps **G** (goroutines, ~2KB starting stack) onto **M** (OS threads) via **P** (logical processors, count = `GOMAXPROCS`). Each `P` maintains a lock-free local run queue and steals half of another `P`'s queue when idle (work stealing). Network I/O uses non-blocking epoll/kqueue (`netpoller`): the `G` parks without tying up `M`. Synchronous Cgo/file syscalls block `M`, so `sysmon` detaches `P` to another `M` so other goroutines keep running.",
              code: `// GOMAXPROCS defaults to CPU count (container-aware on modern Go + Linux cgroups).
// Never call runtime.GOMAXPROCS blindly unless benchmarking CPU-bound work.
fmt.Println("CPUs/Ps:", runtime.GOMAXPROCS(0), "Goroutines:", runtime.NumGoroutine())`,
            },
            {
              q: "What causes variables to escape to the heap, and how do you inspect and reduce allocations?",
              hint: "Returning pointers, interface boxing, closure capture, unknown slice capacity; go build -gcflags=-m.",
              a: "A value stays on the fast stack when the compiler proves its lifetime cannot outlive the stack frame. Common heap escapes: returning a pointer `&T{}`, storing a value into `any`/an interface, exceeding stack size limits, or growing a slice dynamically. Run `go build -gcflags='-m'` to see escape reasons, preallocate slices, and accept `io.Writer` or reusable `sync.Pool` buffers on hot paths.",
              code: `// Check escapes with: go test -bench=. -benchmem && go build -gcflags='-m'
var bufPool = sync.Pool{
    New: func() any { return new(bytes.Buffer) },
}

func render(fn func(*bytes.Buffer)) []byte {
    b := bufPool.Get().(*bytes.Buffer)
    b.Reset()
    defer bufPool.Put(b) // reset before reuse; don't return internal b.Bytes() slice directly
    fn(b)
    out := make([]byte, b.Len())
    copy(out, b.Bytes())
    return out
}`,
            },
            {
              q: "How do `GOGC` and `GOMEMLIMIT` work together in containers, and how do you diagnose a leak in production?",
              hint: "GOGC controls CPU vs heap growth ratio (100% default); GOMEMLIMIT sets soft ceiling (~80% of container limit).",
              a: "`GOGC=100` runs GC whenever live heap doubles; `GOMEMLIMIT` (e.g., `800MiB` in a `1GiB` Kubernetes pod) provides a soft memory ceiling so Go triggers GC more aggressively instead of getting OOMKilled. In production, expose `net/http/pprof` internally, compare two heap profiles (`inuse_space`), run `go test -race ./...` in CI, and check `/debug/pprof/goroutine?debug=2` for stuck blocked goroutines.",
              code: `// Compare memory between two points:
// go tool pprof -http=:9090 -diff_base=heap1.pb.gz heap2.pb.gz
// Always run race detector on unit + integration tests:
// go test -race -count=1 ./...`,
            },
            {
              q: "What are Go's memory model guarantees around `sync` primitives and lock-free `atomic` code?",
              hint: "Data race = unsynchronized concurrent access with at least one write -> undefined behavior.",
              a: "Two goroutines accessing the same memory without a happens-before relationship—where at least one is a write—is a data race (even for a `bool` flag). Never spin-wait on a non-atomic variable hoping the compiler reloads it. Channel send happens-before corresponding receive; closing happens-before zero receive; `Unlock` happens-before subsequent `Lock`; `atomic.Pointer` / `atomic.Bool` establish safe publication.",
              code: `type Snapshot struct{ Routes map[string]string }

var current atomic.Pointer[Snapshot]

func reload(routes map[string]string) {
    current.Store(&Snapshot{Routes: routes}) // immutable replacement, race-free
}
func lookup(path string) string {
    if snap := current.Load(); snap != nil {
        return snap.Routes[path]
    }
    return ""
}`,
            },
          ],
        },
      ],
    },
    {
      id: "tricky",
      title: "4. Tricky Output & Code Reading",
      subtitle: "Bug Spotting · Screeners",
      focus: "Predict what prints, panics, or races—and explain why cleanly.",
      topics: [
        {
          id: "tricky-snippets",
          title: "Classic Go Gotchas",
          questions: [
            {
              q: "What does this `defer` inside a loop / named-return closure print?",
              hint: "Loop defers run at function return, not per iteration; defer runs after return expression assigns.",
              a: "First, `defer f.Close()` inside a `for` loop does not close files until the **enclosing function** returns—potentially exhausting file descriptors (`EMFILE`). Wrap the iteration body in a helper function. Second, `defer` runs *after* `return` assigns the return slot, so closures can read/mutate named returns.",
              code: `func processAll(paths []string) error {
    for _, p := range paths {
        if err := processOne(p); err != nil { // helper scopes defer per file!
            return err
        }
    }
    return nil
}

func processOne(p string) error {
    f, err := os.Open(p)
    if err != nil { return err }
    defer f.Close()
    return nil
}`,
            },
            {
              q: "Why does `sync.WaitGroup` + `wg.Add(1)` inside the goroutine cause flaky bugs, and what about copying a `Mutex`?",
              hint: "wg.Wait() can race past wg.Add(1) before the child goroutine starts; never copy sync.Mutex by value.",
              a: "Calling `wg.Add(1)` *inside* `go func()` races with `wg.Wait()`—`Wait()` may return `0` before the spawned goroutine even executes `Add(1)`. Always call `wg.Add(1)` in the parent goroutine before `go func()`, or use Go's `wg.Go(...)` helper where supported. Similarly, copying a struct containing a `sync.Mutex` by value copies a locked mutex state—caught by `go vet`.",
              code: `// BUG: wg.Wait() may finish before goroutine runs wg.Add(1)!
// go func() { wg.Add(1); defer wg.Done(); work() }()

// FIX: Add before spawning
wg.Add(1)
go func() {
    defer wg.Done()
    work()
}()`,
            },
            {
              q: "Does a `recover()` inside a helper function or in the parent goroutine catch a child goroutine panic?",
              hint: "recover() only catches panics in the SAME goroutine and when called directly inside a deferred function.",
              a: "No to both. A `recover()` in the parent goroutine **never** catches a panic thrown in a spawned goroutine—an unrecovered panic in any goroutine crashes the entire process. Also, `recover()` must be called directly inside the deferred function (`defer func() { recover() }()`), not via `defer helper()` where `helper` calls another helper.",
              code: `func SafeGo(fn func()) {
    go func() {
        defer func() {
            if r := recover(); r != nil {
                log.Printf("goroutine panic recovered: %v\n%s", r, debug.Stack())
            }
        }()
        fn()
    }()
}`,
            },
            {
              q: "Why does `strings.Index` / indexing `s[i]` behave differently from `for _, r := range s` on UTF-8 strings?",
              hint: "Go strings are arbitrary byte slices; s[i] indexes bytes, range decodes UTF-8 runes.",
              a: "`len(s)` and `s[i]` operate on raw **bytes** (`uint8`), so splitting `s[:3]` mid-rune corrupts multi-byte UTF-8 characters like emojis or accented letters. `for i, r := range s` decodes full Unicode **runes** (`int32`), jumping `i` by 1–4 bytes per rune. Use `utf8.RuneCountInString(s)` or `[]rune(s)` when you truly need character counts.",
              code: `s := "go🚀"
fmt.Println(len(s))                    // 6 bytes! ('g'=1, 'o'=1, '🚀'=4)
fmt.Println(utf8.RuneCountInString(s)) // 3 runes
for i, r := range s {
    fmt.Printf("byteIdx=%d rune=%q\n", i, r) // 0:'g', 1:'o', 2:'🚀'
}`,
            },
          ],
        },
      ],
    },
    {
      id: "live-coding",
      title: "5. Live Coding Prompts",
      subtitle: "Machine Coding · 30–45 Min",
      focus: "Write clean, race-free, context-aware Go code during live interviews.",
      topics: [
        {
          id: "live-patterns",
          title: "High-Frequency Live Implementations",
          questions: [
            {
              q: "Implement a bounded Worker Pool that cancels cleanly on `ctx` or first error, and collects ordered or streamed results.",
              hint: "Fixed N workers reading jobs channel, WaitGroup closing results, context awareness on send/recv.",
              a: "Spawn `workers` goroutines reading from `jobs`. Close `jobs` after feeding (respecting `ctx.Done()`), and wait in a separate goroutine to close `results` so callers can range over `results` cleanly without deadlocking.",
              code: `func RunPool[T, R any](ctx context.Context, workers int, items []T, fn func(context.Context, T) (R, error)) ([]R, error) {
    type job struct { idx int; val T }
    jobs := make(chan job)
    out := make([]R, len(items))

    g, ctx := errgroup.WithContext(ctx)
    for range workers {
        g.Go(func() error {
            for j := range jobs {
                res, err := fn(ctx, j.val)
                if err != nil { return err }
                out[j.idx] = res // disjoint indices -> race-free!
            }
            return nil
        })
    }
    go func() {
        defer close(jobs)
        for i, v := range items {
            select {
            case jobs <- job{idx: i, val: v}:
            case <-ctx.Done():
                return
            }
        }
    }()
    return out, g.Wait()
}`,
            },
            {
              q: "Implement a thread-safe Token Bucket rate limiter (or per-key rate limiter) in Go.",
              hint: "Track tokens (float64), rate/sec, burst capacity, lastRefill time under mutex.",
              a: "Instead of running a background ticker goroutine per client (which leaks memory), compute elapsed time lazily on `Allow()` under a mutex: `tokens = min(burst, tokens + elapsed * rate)`. If `tokens >= 1`, consume `1` and return `true`.",
              code: `type Limiter struct {
    mu         sync.Mutex
    rate       float64 // tokens per second
    burst      float64
    tokens     float64
    lastRefill time.Time
}

func NewLimiter(rate, burst float64) *Limiter {
    return &Limiter{rate: rate, burst: burst, tokens: burst, lastRefill: time.Now()}
}

func (l *Limiter) Allow(now time.Time) bool {
    l.mu.Lock()
    defer l.mu.Unlock()
    elapsed := now.Sub(l.lastRefill).Seconds()
    if elapsed > 0 {
        l.tokens = min(l.burst, l.tokens+elapsed*l.rate)
        l.lastRefill = now
    }
    if l.tokens < 1 {
        return false
    }
    l.tokens -= 1
    return true
}`,
            },
            {
              q: "Implement a thread-safe In-Memory Cache with TTL expiration and singleflight deduplication.",
              hint: "Shard mutexes (or RWMutex map) + background/lazy cleanup + coalesced loader.",
              a: "Store `{val, exp}` under a mutex (or sharded buckets to reduce lock contention). Check expiration lazily on `Get`, and optionally trigger background cleanup or `singleflight` on misses so 1,000 concurrent callers only hit the DB once.",
              code: `type entry[V any] struct {
    val V
    exp time.Time
}
type TTLCache[K comparable, V any] struct {
    mu sync.RWMutex
    m  map[K]entry[V]
}

func (c *TTLCache[K, V]) Get(k K, now time.Time) (V, bool) {
    c.mu.RLock()
    e, ok := c.m[k]
    c.mu.RUnlock()
    if !ok || now.After(e.exp) {
        var zero V
        return zero, false
    }
    return e.val, true
}

func (c *TTLCache[K, V]) Set(k K, v V, ttl time.Duration, now time.Time) {
    c.mu.Lock()
    defer c.mu.Unlock()
    if c.m == nil { c.m = make(map[K]entry[V]) }
    c.m[k] = entry[V]{val: v, exp: now.Add(ttl)}
}`,
            },
            {
              q: "Implement `singleflight` (request coalescing) from scratch without external dependencies.",
              hint: "Map of key -> *call{wg sync.WaitGroup, val, err}. First caller executes fn; others wait on wg.",
              a: "Under a mutex protecting an `inFlight` map, look up `key`. If an entry exists, release the mutex, call `c.wg.Wait()`, and share `(c.val, c.err)`. Otherwise create a `call` with `wg.Add(1)`, store it, unlock, execute `fn()`, delete the key under lock, call `wg.Done()`, and return.",
              code: `type Group[K comparable, V any] struct {
    mu sync.Mutex
    m  map[K]*call[V]
}
type call[V any] struct {
    wg  sync.WaitGroup
    val V
    err error
}

func (g *Group[K, V]) Do(key K, fn func() (V, error)) (V, error) {
    g.mu.Lock()
    if g.m == nil { g.m = make(map[K]*call[V]) }
    if c, ok := g.m[key]; ok {
        g.mu.Unlock()
        c.wg.Wait()
        return c.val, c.err
    }
    c := new(call[V])
    c.wg.Add(1)
    g.m[key] = c
    g.mu.Unlock()

    c.val, c.err = fn()
    c.wg.Done()

    g.mu.Lock()
    delete(g.m, key)
    g.mu.Unlock()
    return c.val, c.err
}`,
            },
          ],
        },
      ],
    },
    {
      id: "behavioral-go",
      title: "6. Explain & Tradeoff Questions",
      subtitle: "System Judgment · Python-to-Go Bridge",
      focus: "Articulate clear engineering tradeoffs, Go idioms, and real production incidents.",
      topics: [
        {
          id: "tradeoff-prompts",
          title: "Architecture & Language Tradeoffs",
          questions: [
            {
              q: "Coming from Python / FastAPI, what are the biggest architectural differences when building a service in Go?",
              hint: "Static binary, true multi-core M:N concurrency, explicit error values, accept-interfaces/return-structs.",
              a: "In Python/FastAPI, CPU-bound work hits the GIL and requires multi-process workers (Uvicorn/Gunicorn), whereas Go schedules thousands of cheap goroutines across all cores in one static binary with ~10x lower memory baseline and predictable tail latency. Structurally, Go avoids deep class inheritance and global ORM magic in favor of small consumer-defined interfaces, explicit `ctx` plumbing, and errors handled right where they happen.",
            },
            {
              q: "Why does Go say 'Accept interfaces, return structs' and 'Don't communicate by sharing memory; share memory by communicating'?",
              hint: "Consumer-side decoupling + structural satisfaction; channels for ownership handoff vs mutex for state.",
              a: "Returning a concrete struct lets callers access all fields and methods cleanly, while functions accepting a tiny 1–2 method interface are trivial to mock in tests without giant interface hierarchies. For concurrency, use channels when handing off ownership or building pipelines/worker pools, and use `sync.Mutex` when simply guarding shared state in place—don't force channels where a 3-line mutex is simpler and faster.",
            },
            {
              q: "How would you design and benchmark a Go microservice before shipping it to production?",
              hint: "Graceful shutdown, timeouts, pooled SQL/HTTP, structured slog, pprof, -race tests, GOMEMLIMIT.",
              a: "Start with strict server/client/DB timeouts, connection pool bounds (`MaxOpenConns`, `ConnMaxLifetime`), `slog` JSON logs with `request_id`, `/readyz` vs `/healthz` probes, and `SIGTERM` graceful shutdown. Before rollout, run `go test -race ./...`, write `testing.B` benchmarks with `-benchmem` for hot paths, load-test with p99 tracking, capture `pprof` CPU/heap profiles, and set `GOMEMLIMIT` to ~80% of container RAM.",
            },
          ],
        },
      ],
    },
    {
      id: "cloud-native",
      title: "7. gRPC, Streaming & Kubernetes (2027–28)",
      subtitle: "Cloud-Native · AI Infra · Operators",
      focus: "gRPC backpressure, Kafka/NATS consumer groups, K8s Reconcile loops, OTel & Prometheus.",
      topics: [
        {
          id: "cloud-grpc-streaming",
          title: "gRPC, Streaming & Observability",
          questions: [
            {
              q: "How does `grpc-go` enforce backpressure on bidirectional streams, and why shouldn't two goroutines call `stream.Send`?",
              hint: "HTTP/2 WINDOW_UPDATE flow control + single-sender/single-receiver rule.",
              a: "`grpc-go` runs over HTTP/2, which throttles senders via stream/connection `WINDOW_UPDATE` frames—unless you buffer incoming `Recv()` frames into an unbounded Go channel. Furthermore, `ServerStream.SendMsg` and `RecvMsg` are **not** concurrency-safe: dedicate one goroutine to `Recv`, one to `Send` over bounded channels, and use `stream.Context().Done()` for exit.",
            },
            {
              q: "Why must you NEVER put raw URLs or `user_id` into Prometheus labels, and how do you correlate async worker traces?",
              hint: "Cardinality explosion -> OOM; detach span context instead of passing r.Context() to background jobs.",
              a: "Unbounded label values allocate a new time series per unique ID and crash Prometheus (`OOM`). Always use the route template (`r.Pattern`, e.g. `/users/{id}`). For async jobs enqueued by HTTP handlers, extract the `SpanContext`/trace ID and attach it to a non-cancelling context (`context.WithoutCancel(ctx)`) so the worker finishes after the HTTP response returns.",
            },
          ],
        },
        {
          id: "cloud-k8s-operators",
          title: "Kubernetes Operators & Control Loops",
          questions: [
            {
              q: "Why must `controller-runtime` `Reconcile(ctx, req)` be idempotent, and how do Informer caches and `resourceVersion` conflicts work?",
              hint: "Level-triggered events, optimistic concurrency (409 Conflict), and never spawn untracked goroutines inside Reconcile.",
              a: "`Reconcile` only tells you *which* object changed, not what changed—restarts or resyncs redeliver keys, so logic must converge `actual -> desired` idempotently. Reads hit the local Informer cache (stale immediately after `Create`), writes use optimistic locking via `metadata.resourceVersion` (`409 Conflict` requeues), and you must **never** spawn raw `go watch()` inside `Reconcile` (use `manager.Runnable` instead).",
            },
          ],
        },
      ],
    },
  ],
};

export function countGoInterviewQuestions(): number {
  let n = 0;
  for (const level of goInterview.levels) {
    for (const topic of level.topics) {
      n += topic.questions.length;
    }
  }
  return n;
}
