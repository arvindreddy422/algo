import type { CheatSection } from "@/lib/cheatsheets/types";
import { go, sh } from "@/lib/cheatsheets/go/snippet";

export const goRuntimeSections: CheatSection[] = [
  {
    id: "structs",
    title: "Structs, Methods & Interfaces",
    groups: [
      {
        title: "Structs & receivers",
        snippets: [
          go(
            "Named literals & pointer receivers",
            "Use pointer receivers when mutating state, avoiding large copies, or when any method on the type needs a pointer.",
            `type Rect struct{ W, H float64 }

func (r Rect) Area() float64     { return r.W * r.H }
func (r *Rect) Scale(f float64)  { r.W *= f; r.H *= f }

r := Rect{W: 2, H: 3}
r.Scale(2) // Go takes &r automatically`
          ),
          go(
            "Implicit interfaces & type assertions",
            "Accept small interfaces where used; return concrete types. Use comma-ok or a type switch to unwrap.",
            `type Reader interface{ Read(p []byte) (int, error) }

s, ok := v.(string)
switch x := v.(type) {
case int:
    fmt.Println("int", x)
case fmt.Stringer:
    fmt.Println(x.String())
}`
          ),
          go(
            "Typed nil interface trap",
            "An interface is nil only when both its dynamic type and value are nil. Always return bare nil on the success path.",
            `func find() error {
    var e *MyErr // typed nil pointer
    return e     // err != nil is TRUE! Return nil instead.
}`,
            { warn: "Never return a typed nil pointer as an error interface." }
          ),
        ],
      },
    ],
  },
  {
    id: "errors",
    title: "Errors, Defer & Panic",
    groups: [
      {
        title: "Wrapping, cleanup & recovery",
        snippets: [
          go(
            "Wrap with %w and inspect with Is / As",
            "Always wrap with %w (not %v) so callers can match sentinel errors or typed errors across layers.",
            `var ErrNotFound = errors.New("not found")

return fmt.Errorf("load user %d: %w", id, ErrNotFound)

if errors.Is(err, ErrNotFound) { /* handle */ }
var pathErr *os.PathError
if errors.As(err, &pathErr) { /* inspect */ }`
          ),
          go(
            "defer LIFO & loop gotcha",
            "Deferred calls run in LIFO order when the enclosing function returns—not at block end.",
            `f, err := os.Open(path)
if err != nil {
    return err
}
defer f.Close() // runs at function return

// Inside a loop: wrap body in a helper function so Close runs each iteration.`
          ),
        ],
      },
    ],
  },
  {
    id: "generics",
    title: "Generics",
    groups: [
      {
        title: "Constraints & generic types",
        snippets: [
          go(
            "Generic functions & type unions",
            "Use any, comparable, cmp.Ordered, or ~T union constraints. Write plain functions if only one type exists.",
            `type Number interface{ ~int | ~int64 | ~float64 }

func Sum[T Number](xs []T) T {
    var total T
    for _, x := range xs {
        total += x
    }
    return total
}

type Stack[T any] struct{ items []T }
func (s *Stack[T]) Push(v T) { s.items = append(s.items, v) }`
          ),
        ],
      },
    ],
  },
  {
    id: "concurrency",
    title: "Concurrency & Context",
    groups: [
      {
        title: "Goroutines, channels & synchronization",
        snippets: [
          go(
            "WaitGroup: Add before go",
            "Call wg.Add(1) before starting the goroutine so wg.Wait() never returns early.",
            `var wg sync.WaitGroup
for _, item := range items {
    wg.Add(1)
    go func(it Item) {
        defer wg.Done()
        process(it)
    }(item)
}
wg.Wait()`
          ),
          go(
            "Channels, close, and select",
            "Only the sender closes a channel. Receiving from a closed channel returns (zero, false) immediately.",
            `ch := make(chan Job, 16)
close(ch) // receiver range exits cleanly

select {
case v := <-ch:
    handle(v)
case <-ctx.Done():
    return ctx.Err()
case <-time.After(time.Second):
    return errors.New("timeout")
}`
          ),
          go(
            "Mutex, RWMutex, and Once",
            "Never copy a struct containing a sync.Mutex. Use RWMutex for read-heavy shared state.",
            `type SafeMap struct {
    mu sync.RWMutex
    m  map[string]int
}
func (s *SafeMap) Get(k string) int {
    s.mu.RLock()
    defer s.mu.RUnlock()
    return s.m[k]
}
var initOnce sync.Once
initOnce.Do(setup)`
          ),
          go(
            "Context timeouts & errgroup",
            "Always defer cancel() to avoid leaking timer resources. Prefer errgroup.WithContext + SetLimit for bounded parallel tasks.",
            `ctx, cancel := context.WithTimeout(ctx, 2*time.Second)
defer cancel()

g, ctx := errgroup.WithContext(ctx)
g.SetLimit(8)
for _, url := range urls {
    g.Go(func() error { return fetch(ctx, url) })
}
if err := g.Wait(); err != nil {
    return err
}`
          ),
        ],
      },
    ],
  },
  {
    id: "stdlib",
    title: "JSON, HTTP, Time & Testing",
    groups: [
      {
        title: "Production standard library essentials",
        snippets: [
          go(
            "JSON struct tags & nil slice trap",
            "Unexported fields are ignored. In encoding/json, a nil slice encodes as null while []T{} encodes as [].",
            `type Item struct {
    SKU   string   \`json:"sku"\`
    Tags  []string \`json:"tags,omitempty"\`
    Token string   \`json:"-"\` // never serialized
}
data, err := json.Marshal(item)
err = json.Unmarshal(data, &item)`
          ),
          go(
            "HTTP server with timeouts & graceful shutdown",
            "Never use http.ListenAndServe in production (no timeouts). Always set ReadHeaderTimeout and shut down on a fresh timeout context.",
            `mux := http.NewServeMux()
mux.HandleFunc("GET /users/{id}", getUser) // Go 1.22+ method + path param

srv := &http.Server{
    Addr:              ":8080",
    Handler:           mux,
    ReadHeaderTimeout: 5 * time.Second,
    ReadTimeout:       15 * time.Second,
    WriteTimeout:      15 * time.Second,
    IdleTimeout:       60 * time.Second,
}
// On SIGTERM: srv.Shutdown(freshTimeoutCtx)`
          ),
          go(
            "HTTP client timeout & body drain",
            "Never use http.Get (no timeout). Always close resp.Body; drain it so the TCP connection returns to the pool.",
            `client := &http.Client{
    Timeout: 5 * time.Second,
    Transport: &http.Transport{MaxIdleConnsPerHost: 32},
}
req, _ := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
resp, err := client.Do(req)
if err != nil {
    return err
}
defer resp.Body.Close()
body, err := io.ReadAll(io.LimitReader(resp.Body, 1<<20))`
          ),
          go(
            "Time layout (reference time)",
            "Go uses the reference time Mon Jan 2 15:04:05 MST 2006 — never YYYY-MM-DD.",
            `now := time.Now()
s := now.Format(time.RFC3339)
t, err := time.Parse("2006-01-02 15:04", "2026-12-14 09:30")
d := time.Since(now)`
          ),
          go(
            "Table-driven tests & benchmarks",
            "Run tests with -race whenever goroutines exist. Use httptest.NewRecorder for handler tests.",
            `func TestAdd(t *testing.T) {
    cases := []struct{ name string; a, b, want int }{
        {"pos", 1, 2, 3},
        {"neg", -1, 1, 0},
    }
    for _, tc := range cases {
        t.Run(tc.name, func(t *testing.T) {
            if got := Add(tc.a, tc.b); got != tc.want {
                t.Fatalf("got %d, want %d", got, tc.want)
            }
        })
    }
}`
          ),
          sh(
            "pprof & profiling endpoints",
            "Import _ \"net/http/pprof\" on an internal admin port only.",
            `go tool pprof http://localhost:6060/debug/pprof/profile?seconds=30
go tool pprof http://localhost:6060/debug/pprof/heap
curl http://localhost:6060/debug/pprof/goroutine?debug=2`
          ),
        ],
      },
    ],
  },
  {
    id: "production-patterns",
    title: "SQL, Logging & Resilience",
    added: true,
    groups: [
      {
        title: "database/sql, slog, singleflight & config",
        snippets: [
          go(
            "database/sql pool, QueryRowContext & BeginTx",
            "sql.Open creates a pool, not a connection. Always set MaxOpenConns/ConnMaxLifetime, defer tx.Rollback(), and check rows.Err().",
            `db.SetMaxOpenConns(20)
db.SetMaxIdleConns(20)
db.SetConnMaxLifetime(30 * time.Minute)

tx, err := db.BeginTx(ctx, nil)
if err != nil {
    return err
}
defer tx.Rollback() // safe no-op after Commit

if _, err := tx.ExecContext(ctx, "UPDATE accounts SET bal = bal - $1 WHERE id = $2 AND bal >= $1", amt, from); err != nil {
    return err
}
return tx.Commit()`
          ),
          go(
            "log/slog structured JSON logging",
            "Use stdlib log/slog (Go 1.21+) for structured JSON logs with request/trace fields.",
            `logger := slog.New(slog.NewJSONHandler(os.Stdout, &slog.HandlerOptions{Level: slog.LevelInfo}))
logger.InfoContext(ctx, "order created",
    slog.Int64("order_id", orderID),
    slog.Int("items", len(items)),
)`
          ),
          go(
            "singleflight & atomic.Pointer hot reload",
            "Deduplicate concurrent cache misses with singleflight; swap live config lock-free with atomic.Pointer.",
            `var group singleflight.Group
val, err, _ := group.Do("user:"+id, func() (any, error) {
    return loadUserFromDB(ctx, id)
})

var cfg atomic.Pointer[Config]
cfg.Store(initial)
current := cfg.Load() // lock-free read on every request`
          ),
        ],
      },
    ],
  },
];
