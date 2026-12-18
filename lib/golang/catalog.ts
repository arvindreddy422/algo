import type { LucideIcon } from "lucide-react";
import {
  BookOpen,
  Boxes,
  Braces,
  Cpu,
  Database,
  Globe,
  Layers,
  MessageSquareText,
  Puzzle,
  Workflow,
} from "lucide-react";

export type GoPhaseId = 1 | 2 | 3;

export type GoLevel = {
  n: number;
  slug: string;
  short: string;
  title: string;
  blurb: string;
  icon: LucideIcon;
  phase: GoPhaseId;
  priority: "High Impact" | "Core" | "Deep Dive";
  mustKnow: string;
  skimFirst: string;
  pythonShift: string;
};

export const GO_PHASES: Array<{
  id: GoPhaseId;
  title: string;
  subtitle: string;
}> = [
  {
    id: 1,
    title: "Phase 1 · Language & Core Idioms (Fast-Track)",
    subtitle: "Learn Go's value semantics, slice headers, interfaces, and error wrapping without getting bogged down.",
  },
  {
    id: 2,
    title: "Phase 2 · Backend Core (Highest Interview Impact)",
    subtitle: "Master these three levels cold—90% of backend Go screens test concurrency, net/http, and database/sql.",
  },
  {
    id: 3,
    title: "Phase 3 · Runtime Internals, Live Coding & Systems",
    subtitle: "What turns a Python/FastAPI engineer into an SDE-2/3 Go engineer: GMP, GC, pprof, and timed drills.",
  },
];

export const goLevels: GoLevel[] = [
  {
    n: 1,
    slug: "level-01-language",
    short: "Language",
    title: "The language",
    blurb: "Packages, zero values, loops, functions, and defer.",
    icon: BookOpen,
    phase: 1,
    priority: "Core",
    mustKnow: "Zero values, `:=` shadowing trap, `defer` LIFO & argument evaluation timing.",
    skimFirst: "Basic `for`/`switch` syntax once you can read a small `main.go`.",
    pythonShift: "No exceptions or `try/finally`: errors are return values and `defer` runs at function return.",
  },
  {
    n: 2,
    slug: "level-02-values",
    short: "Values",
    title: "Values, slices, maps, structs",
    blurb: "Slice headers, map rules, struct size, and strings.",
    icon: Layers,
    phase: 1,
    priority: "High Impact",
    mustKnow: "Slice `(ptr, len, cap)` sharing, 3-index slice `s[a:b:b]`, nil map write panic, `bytes` vs `runes`.",
    skimFirst: "Struct field byte-padding math until you optimize hot loops.",
    pythonShift: "Python `list` mutates one reference; Go slice headers copy by value while sharing the backing array.",
  },
  {
    n: 3,
    slug: "level-03-methods-and-errors",
    short: "Methods",
    title: "Methods, interfaces, errors",
    blurb: "Method sets, the two words of an interface, and errors.Is.",
    icon: Braces,
    phase: 1,
    priority: "High Impact",
    mustKnow: "Pointer vs value receiver method sets, typed-nil `err != nil` trap, `fmt.Errorf(\"%w\")` + `errors.Is/As`.",
    skimFirst: "Complex struct embedding diamond collisions.",
    pythonShift: "Like Python `Protocol`, Go interfaces are implicit—no `implements` keyword; define small interfaces at the consumer.",
  },
  {
    n: 4,
    slug: "level-04-programs",
    short: "Programs",
    title: "Programs, tests, and the standard library",
    blurb: "Modules, table tests, fuzzing, and io.Reader.",
    icon: Boxes,
    phase: 1,
    priority: "Core",
    mustKnow: "`cmd/` + `internal/` layout, table-driven `t.Run` tests, `go test -race`, `io.Reader`/`io.Writer` composition.",
    skimFirst: "Fuzzing (`-fuzz`) and `go:generate` until your core APIs are tested.",
    pythonShift: "No `pytest` magic fixtures or `venv`—`go test` + stdlib `testing` + `httptest` are built in.",
  },
  {
    n: 5,
    slug: "level-05-concurrency",
    short: "Concurrency",
    title: "Concurrency",
    blurb: "Races, mutexes, channels, select, and a worker pool.",
    icon: Workflow,
    phase: 2,
    priority: "High Impact",
    mustKnow: "`WaitGroup.Add` before `go`, `context.WithTimeout` + `defer cancel()`, `errgroup.SetLimit`, bounded worker pool, close-channel ownership.",
    skimFirst: "Starvation-mode internals of `sync.Mutex` after understanding the main rules.",
    pythonShift: "No GIL! Goroutines run truly in parallel on OS threads—every shared `map` read+write panics fatally without a mutex.",
  },
  {
    n: 6,
    slug: "level-06-runtime",
    short: "Runtime",
    title: "The runtime",
    blurb: "Escape analysis, the scheduler, the collector, and profiles.",
    icon: Cpu,
    phase: 3,
    priority: "Deep Dive",
    mustKnow: "GMP scheduler & netpoller, stack vs heap (`-gcflags=-m`), `GOGC` & `GOMEMLIMIT` in containers, `pprof` CPU/heap/goroutine.",
    skimFirst: "Low-level Swiss table / Green Tea GC details—know the high-level model first.",
    pythonShift: "You control heap allocations directly via pointers/slices/interfaces and inspect live production via built-in `pprof`.",
  },
  {
    n: 7,
    slug: "level-07-http",
    short: "HTTP",
    title: "HTTP, the client, and shutdown",
    blurb: "Server timeouts, the connection pool, and SIGTERM.",
    icon: Globe,
    phase: 2,
    priority: "High Impact",
    mustKnow: "`http.Server` timeouts (`ReadHeaderTimeout`), `MaxBytesReader`, Go 1.22+ mux patterns, `http.Client` body close + drain, `/healthz` vs `/readyz`, graceful `SIGTERM` shutdown.",
    skimFirst: "`httputil.ReverseProxy` customization unless building a gateway.",
    pythonShift: "Unlike FastAPI/Uvicorn where the ASGI server manages timeouts/workers, in Go `net/http` IS your production server.",
  },
  {
    n: 8,
    slug: "level-08-pieces",
    short: "Pieces",
    title: "Pieces you are asked to write",
    blurb: "Crawler, transfer, cache, LRU, limiter, and breaker.",
    icon: Puzzle,
    phase: 3,
    priority: "High Impact",
    mustKnow: "Rehearse cold: bounded concurrent crawler, deadlock-free transfer, TTL sharded cache, token bucket limiter, circuit breaker.",
    skimFirst: "None—every piece here is a real 20–30 minute live-coding prompt.",
    pythonShift: "Focus on clean goroutine lifecycle (`ctx.Done()`, `WaitGroup`, no leaked senders) alongside data-structure logic.",
  },
  {
    n: 9,
    slug: "level-09-data",
    short: "Data",
    title: "SQL, jobs, and the outbox",
    blurb: "The SQL pool, SKIP LOCKED, idempotency, and the outbox.",
    icon: Database,
    phase: 2,
    priority: "High Impact",
    mustKnow: "`database/sql` pool tuning (`SetMaxOpenConns`, `ConnMaxLifetime`), `defer rows.Close()` + `rows.Err()`, `BeginTx` + `defer tx.Rollback()`, `SKIP LOCKED` + outbox.",
    skimFirst: "Building a custom persistent KV segment engine unless targeting storage teams.",
    pythonShift: "No ORM magic (SQLAlchemy): write explicit SQL + `QueryRowContext` + `Scan` and keep transactions short.",
  },
  {
    n: 10,
    slug: "level-10-interview",
    short: "Interview",
    title: "Designs, bugs, and the sentences",
    blurb: "Four designs, the bug list, and the sentences you say first.",
    icon: MessageSquareText,
    phase: 3,
    priority: "High Impact",
    mustKnow: "The 16 Go bug-hunt table, `pprof` endpoint map, and webhook/gateway/log-ingest spoken architectures.",
    skimFirst: "Memorizing future speculative release numbers; focus on the mechanisms.",
    pythonShift: "Practice articulating *why* Go fits (low-tail-latency concurrency, single binary, explicit timeouts) with concrete tradeoffs.",
  },
];

export function goLevelBySlug(slug: string) {
  return goLevels.find((level) => level.slug === slug) ?? null;
}

export function goNeighbors(slug: string) {
  const index = goLevels.findIndex((level) => level.slug === slug);
  if (index < 0) return { prev: null, next: null };
  return {
    prev: index > 0 ? goLevels[index - 1] : null,
    next: index < goLevels.length - 1 ? goLevels[index + 1] : null,
  };
}
