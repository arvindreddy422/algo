# Go, level by level (Impact-First Path)

Learn in priority order—especially if you already build backend services in Python/FastAPI and want to crack SDE-1, SDE-2, or Golang backend interviews cleanly.

## How to study without getting overwhelmed

- **80/20 Fast-Track**: Skim Levels 1 & 4 for syntax, master **Levels 2 & 3** (slices, maps, interfaces, error wrapping), and spend most of your coding time on **Levels 5, 7, 8, 9** (concurrency, `net/http`, live-coding pieces, `database/sql` + `SKIP LOCKED`).
- Type code into a small scratch module (`go mod init example.com/drill`) and always run `go test -race ./...` whenever goroutines exist.
- Pair each level with the **Go Cheat Sheet** (`/cheatsheets/go`) for quick recall and the **Go Interview Bank** (`/interview/golang`) to speak answers out loud.

## The 3-Phase Map

| Phase | Levels | Focus |
| --- | --- | --- |
| **1 · Core Idioms** | [1 Language](level-01-language.md), [2 Values](level-02-values.md), [3 Methods & Errors](level-03-methods-and-errors.md), [4 Programs](level-04-programs.md) | Zero values, slice headers, method sets, `errors.Is/As`, table tests |
| **2 · Backend Core** | [5 Concurrency](level-05-concurrency.md), [7 HTTP & Shutdown](level-07-http.md), [9 SQL & Jobs](level-09-data.md) | `context`, `errgroup`, worker pools, `http.Server` timeouts, `database/sql` + `SKIP LOCKED` |
| **3 · Runtime & Drills** | [6 Runtime](level-06-runtime.md), [8 Pieces](level-08-pieces.md), [10 Interview](level-10-interview.md) | Escape analysis, GMP, GC/`GOMEMLIMIT`, `pprof`, crawler/limiter/cache drills |

## Portfolio Projects That Prove Go Depth

After Phase 2, build 1–2 small production-style services with tests (`-race`), graceful `SIGTERM` shutdown, and a benchmarked README:

1. **Reliable Webhook / Job Worker (`Go + PostgreSQL`)**: `http.Server` with `MaxBytesReader` + signature check, transactional outbox, bounded worker pool claiming with `FOR UPDATE SKIP LOCKED`, exponential backoff + DLQ, `/healthz` & `/readyz`.
2. **Rate-Limited API Gateway (`Go + Redis`)**: `httputil.ReverseProxy`, Redis Lua token-bucket limiter with in-process fallback, `singleflight` miss protection, and `atomic.Pointer` config reload.

## Official references

- [Effective Go](https://go.dev/doc/effective_go)
- [Go standard library](https://pkg.go.dev/std)
- [Go diagnostics & pprof](https://go.dev/doc/diagnostics)
- [Go memory model](https://go.dev/ref/mem)
- [Go GC guide](https://go.dev/doc/gc-guide)
