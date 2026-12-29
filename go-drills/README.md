# Go Coding & Interview Drills (`go-drills`)

Self-contained, zero-external-dependency Go module covering **5 Tier-0 Warmups** (`warmups/`) and **34 End-to-End Interview & Production Drills** (`p01_*` – `p34_*`).

## Quick Commands

```bash
cd go-drills

# Run all 39 test suites under the race detector
go test -race -count=1 ./...

# Run a specific problem + verbose output
go test -race -v ./p01_odd_even

# Stress-test concurrency determinism (20x)
go test -race -count=20 ./p04_bounded_worker_pool

# Run benchmarks + allocation stats (e.g. Warmup 05 or Problem 29)
go test -bench=. -benchmem ./warmups/w05_bench_escape ./p29_zero_alloc_lab

# Static check (catches copylocks, lostcancel, etc.)
go vet ./...
```

> Packages that integrate with external systems (`p22`/`p23` gRPC, `p31` Postgres `pgx`, `p32` Redis Lua, `p33` Protobuf/`buf`, `p34` Kubernetes `controller-runtime` + `envtest`) run pure-Go simulations locally under `go test -race` **and** include a `PROD_REFERENCE.md` file with copy-ready production library wiring.
