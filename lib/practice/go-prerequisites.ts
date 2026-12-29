export type GoPrerequisiteDrill = {
  id: string;
  number: number;
  title: string;
  timebox: string;
  coreRule: string;
  trap: string;
  drillPrompt: string;
  code: string;
  verifyCmd: string;
  theoryQ: string;
  theoryA: string;
};

export const GO_PREREQUISITES: GoPrerequisiteDrill[] = [
  {
    id: "slices-maps-alignment",
    number: 1,
    title: "Slice Backing-Array Aliasing, Nil Maps & Preallocation",
    timebox: "15m",
    coreRule:
      "A slice is `(ptr, len, cap)`. `s[:k]` shares the backing array; use `s[:k:k]` or `slices.Clone` to detach. Never write to a nil map (`make` first) or protect maps with a mutex.",
    trap:
      "Retaining a 10-byte subslice of a 10 MB buffer pins all 10 MB in memory. Concurrent map read+write crashes fatally—`recover()` cannot catch it.",
    drillPrompt:
      "Write `DetachCopy(big []byte, n int) []byte`, a safe `Counter` struct wrapping `map[string]int` + `sync.RWMutex`, and compare `unsafe.Sizeof` of an unaligned vs aligned struct.",
    code: `// 1) Detach slice tail so GC frees large buffer
out := make([]byte, n)
copy(out, big[:n])

// 2) Full-slice expression forces new backing array on append
sub := orig[:2:2]

// 3) Preallocate when length is known
res := make([]int, 0, len(src))`,
    verifyCmd: "go test -race -bench=. -benchmem ./...",
    theoryQ: "Why is `len(nilSlice) == 0` safe, and how does `encoding/json` treat nil vs `[]T{}`?",
    theoryA:
      "`append` and `range` work on nil slices, so check `len(s) == 0`. `encoding/json` (v1) marshals nil as `null` and `[]T{}` as `[]` (json/v2 marshals nil as `[]`).",
  },
  {
    id: "interfaces-errors-defer",
    number: 2,
    title: "Two-Word Interfaces, Typed-Nil Trap, `%w` & `defer`",
    timebox: "15m",
    coreRule:
      "An interface is `(type, value)`. It equals `nil` only when BOTH are nil. Wrap errors with `%w`, inspect with `errors.Is/As`, and remember `defer` evaluates arguments immediately and runs LIFO at function return.",
    trap:
      "Returning `var e *CustomErr; return e` makes `err != nil` TRUE. Calling `defer f.Close()` inside a `for` loop leaks file descriptors until the outer function exits.",
    drillPrompt:
      "Write a `LoadConfig(path string) (*Config, error)` that wraps `fs.ErrNotExist` into `ErrConfigMissing`, uses a helper function for per-file `defer Close()`, and fixes a typed-nil return bug.",
    code: `func readOne(path string) error {
    f, err := os.Open(path)
    if err != nil {
        return fmt.Errorf("open %s: %w", path, err)
    }
    defer f.Close() // runs per helper call, not at outer loop end
    return nil
}

// Always return bare nil for error interfaces — never (*CustomErr)(nil).`,
    verifyCmd: "go vet ./... && go test ./...",
    theoryQ: "Why should Go functions accept small interfaces and return concrete structs?",
    theoryA:
      "Consumer-defined 1–2 method interfaces decouple callers and make mocking trivial without inheritance, while concrete return types let callers access fields and add methods safely.",
  },
  {
    id: "io-streaming-stdlib",
    number: 3,
    title: "`io.Reader`/`Writer`, `io.LimitReader`, `bufio.Scanner` & Streaming JSON",
    timebox: "15m",
    coreRule:
      "Read `n > 0` bytes BEFORE checking `err == io.EOF`. Bound untrusted payloads with `io.LimitReader` / `http.MaxBytesReader`. Stream NDJSON with `json.NewDecoder` or `bufio.Scanner` (raise `Buffer` max token size if lines > 64KB).",
    trap:
      "Using `io.ReadAll(r)` on untrusted HTTP/file streams causes OOM. Decoding JSON numbers into `any` turns `int64` IDs > 2^53 into lossy `float64`.",
    drillPrompt:
      "Implement `StreamNDJSON(r io.Reader, maxLine int, fn func(Event) error) error` using `bufio.Scanner` + `json.Unmarshal`, and verify oversized lines return an error cleanly.",
    code: `sc := bufio.NewScanner(io.LimitReader(r, 10<<20))
sc.Buffer(make([]byte, 64*1024), maxLine) // default max is 64KB!
for sc.Scan() {
    var ev Event
    if err := json.Unmarshal(sc.Bytes(), &ev); err != nil {
        return err
    }
    if err := fn(ev); err != nil {
        return err
    }
}
return sc.Err()`,
    verifyCmd: "go test -race -v ./...",
    theoryQ: "Why does `http.Client` fail to reuse TCP connections if you skip draining `resp.Body`?",
    theoryA:
      "`http.Transport` only returns an HTTP/1.1 connection to the idle pool after `resp.Body` is read to `EOF` and closed; always `io.Copy(io.Discard, io.LimitReader(resp.Body, 1<<20))` before `Close()`.",
  },
  {
    id: "concurrency-context-axioms",
    number: 4,
    title: "Channel Axioms, `WaitGroup`, `select` Nil-Disabling & `context`",
    timebox: "20m",
    coreRule:
      "1) Call `wg.Add(1)` BEFORE `go`. 2) Sender closes the channel, never receiver. 3) Send/recv on nil channel blocks forever—set `ch = nil` in `select` to disable a closed branch. 4) Every goroutine needs a `ctx.Done()` exit path.",
    trap:
      "Calling `time.After(d)` inside a `for-select` allocates a new timer per message. Sending on an unbuffered channel after caller timeout leaks the goroutine forever (use buffer 1 or `select { case ch <- v: case <-ctx.Done(): }`).",
    drillPrompt:
      "Implement `Merge(ctx context.Context, a, b <-chan int) <-chan int` that closes `out` cleanly when both inputs close OR exits immediately on `ctx.Done()`, plus a reusable `time.NewTimer` idle-timeout loop.",
    code: `timer := time.NewTimer(idle)
defer timer.Stop()
for a != nil || b != nil {
    select {
    case <-ctx.Done():
        return
    case v, ok := <-a:
        if !ok { a = nil; continue } // disable branch cleanly
        resetTimer(timer, idle)
        out <- v
    case <-timer.C:
        return
    }
}`,
    verifyCmd: "go test -race -count=50 ./...",
    theoryQ: "When should you choose a channel vs `sync.Mutex` vs `atomic.Pointer`?",
    theoryA:
      "Channels for ownership handoff, pipelines, and fan-out/in; `sync.Mutex` for protecting shared struct invariants in place; `atomic.Pointer`/`Int64` for lock-free counters and hot config swaps.",
  },
  {
    id: "testing-race-bench-pprof",
    number: 5,
    title: "Table Tests, `-race`, `httptest`, Benchmarks & Escape Analysis",
    timebox: "15m",
    coreRule:
      "Write table-driven tests with `t.Run` + `t.Parallel()`. Test HTTP handlers/clients with `httptest.NewServer`. Run `go test -race -count=20`. Measure allocations with `testing.B` (`b.ReportAllocs()`) and `-gcflags='-m'` before optimizing.",
    trap:
      "Passing `-race` on a single-goroutine test gives false confidence—your test must actually spawn concurrent readers/writers. Optimizing cold paths without `pprof` wastes time.",
    drillPrompt:
      "Write a `BenchmarkConcat` comparing `+=` vs `strings.Builder` with `Grow`, run `-benchmem` and `-gcflags='-m'`, and add a concurrent `-race` test.",
    code: `func BenchmarkBuilder(b *testing.B) {
    b.ReportAllocs()
    for b.Loop() {
        var sb strings.Builder
        sb.Grow(256)
        for range 16 {
            sb.WriteString("go-")
        }
        _ = sb.String()
    }
}`,
    verifyCmd: "go test -race -bench=. -benchmem ./...",
    theoryQ: "What causes a variable to escape to the heap, and how do `GOGC` and `GOMEMLIMIT` control container memory?",
    theoryA:
      "Returning `&x`, boxing into `any`/interface, closure capture past return, or unknown slice growth causes heap escape. `GOGC` scales heap growth ratio (default 100%); `GOMEMLIMIT` (~80–90% of pod limit) triggers GC aggressively to avoid OOMKill.",
  },
];
