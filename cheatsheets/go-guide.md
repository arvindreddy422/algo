# What this Go cheat sheet is

This page is a compact reference for the Go you write every day: syntax, the standard library, concurrency, modules, tests, and the tools around a service. It covers Go 1.21 through Go 1.27. A snippet that needs a newer release carries a version badge, and the version menu hides what an older `go` line cannot build.

The toolbox above the sections runs in the browser. It looks for a fixed set of mistakes, checks Printf verbs against their arguments, turns JSON into structs, explains a `go.mod`, converts a date pattern into Go's reference-time layout, flags regular-expression features RE2 does not have, and computes struct padding. The builders write `go build` lines, multi-stage Dockerfiles, `go test` commands, a GitHub Actions workflow, and profiling or Delve commands. Nothing is sent anywhere until you press the Compiler Explorer button, which only opens a new tab.

Go is also called Golang. That nickname comes from the old golang.org domain, because "go" alone is hard to search for. The language is Go. The site is go.dev.

## What Go is

Go is a statically typed, compiled, garbage-collected language designed at Google by Robert Griesemer, Rob Pike, and Ken Thompson. It was announced in 2009 and has been stable since Go 1.0 in 2012. It was built for large codebases and many engineers: fast compilation, one standard format, a small language, and concurrency in the language itself through goroutines and channels.

A major release ships every February and August. The two most recent receive security fixes. Go 1.27, from August 2026, is the current release, with 1.27.4 as a later patch. The Go 1 compatibility promise means a program written for Go 1.0 still compiles.

Go shows up wherever a single static binary and straightforward concurrency matter: Docker, Kubernetes, Terraform, Prometheus, and etcd are written in it, and so are HTTP APIs, command-line tools, and network services.

### Where it fits

Choose Go for network services, APIs, CLIs, and infrastructure tools when you want a static binary, quick builds, and simple concurrency. It gives up some expressiveness for readability. There are no exceptions, no inheritance, and few ways to write the same loop. Rust fits better when you need control of memory without a garbage collector. Python is quicker for scripts and data work.

## How a Go program is built and run

`go build` hides several steps, and knowing them explains most build and deploy questions.

1. The `go` command reads `go.mod`, picks the toolchain, and resolves every dependency to an exact version using minimal version selection, checked against `go.sum`.
2. It builds packages in dependency order. Unused imports and variables, type errors, and missing methods are reported here.
3. The compiler inlines small functions, runs escape analysis to decide what lives on the stack or the heap, and applies a CPU profile when `default.pgo` is present.
4. The linker combines the packages and the runtime, which contains the scheduler and the garbage collector, into one executable. It is statically linked unless cgo is used.
5. At run time the scheduler multiplexes goroutines onto `GOMAXPROCS` operating-system threads, and the collector reclaims heap memory while the program runs.

The result is one file with no runtime to install. Deploying is copying a binary, or building the small image the Dockerfile builder writes.

## Go, Rust, and Python

| Question | Go | Rust | Python |
| --- | --- | --- | --- |
| Memory | garbage collector | ownership checked at compile time | reference counting and a collector |
| Concurrency | goroutines and channels | threads and async, races checked | asyncio; threads limited by the GIL unless free-threaded |
| Errors | error values, `if err != nil` | `Result` and `?` | exceptions |
| Generics | type parameters since 1.18 | generics and traits | type hints only |
| Build output | one static binary, fast builds | one binary, slower builds | source plus an interpreter |
| Learning curve | small language | steep | gentle |

Many teams use Go for the services, Python for data and scripts, and Rust for the few components where every microsecond or byte counts.

## Common mistakes

### In code

- Writing to a nil map. Reading one is fine.
- Ignoring an error, or wrapping it with `%v` instead of `%w`, so `errors.Is` can no longer find it.
- Returning a nil pointer of a concrete type as an `error`. That value is not a nil interface.
- Appending to a sub-slice and overwriting elements the caller still holds.
- Starting goroutines with no way to stop them, then leaking them when nobody receives.
- Copying a struct that contains a `sync.Mutex`, usually by using a value receiver.
- `string(n)` when `n` is an integer. That is a rune, not decimal text. Use `strconv.Itoa`.
- `defer` inside a loop, so every file stays open until the function returns.
- `:=` in an inner block, which hides the outer `err`.

### In builds and services

- `http.Get` and `http.ListenAndServe`, neither of which sets a timeout.
- Not closing response bodies, which leaks connections from the pool.
- Never running tests with `-race`.
- Forgetting that a `go` line below 1.22 keeps the old shared loop variable.
- Committing a `replace` directive that points at a local directory.
- Serving `/debug/pprof` on a public port.

## How to learn Go well

Start with the Tour of Go, then write small command-line tools and one HTTP API using only the standard library. `net/http`, `encoding/json`, `database/sql`, and `log/slog` carry a service a long way before a framework is useful. Write table-driven tests from the start, and run them with `go test -race`.

Then learn goroutines, channels, and `context` with programs small enough to run under the race detector. Read Effective Go and the standard library source. Profile a real service with pprof, put it in a container, and wire `go vet`, a linter, and `govulncheck` into CI. An editor with `gopls` shows errors as you type.

## Questions people ask

### Is Go the same as Golang?

Yes. The language is called Go. Golang is the nickname from golang.org.

### What is the latest version?

Go 1.27, released in August 2026, with later patch releases such as 1.27.4. Go 1.27 and Go 1.26 are the two supported releases. 1.27 added generic methods, promoted field names in struct literals, `encoding/json/v2`, `strings.CutLast`, and a goroutine-leak profile.

### Is Go good for beginners?

Yes. The language specification is small, there is one standard format, and the compiler errors name the problem. Pointers and explicit error handling take practice. There are no classes, exceptions, or inheritance trees to learn first.

### What is the difference between a slice and an array?

An array's length is part of its type, such as `[3]int`, and assigning it copies every element. A slice is a small header pointing into an array, with a length and a capacity. It grows with `append`, and copies of a slice share the elements. Most Go code uses slices.

### How do goroutines differ from threads?

A goroutine is a function running concurrently, scheduled by the Go runtime rather than directly by the operating system. It starts with a stack of a few kilobytes that grows as needed, so a program can run hundreds of thousands of them. The scheduler multiplexes them onto a small number of OS threads, set by `GOMAXPROCS`.

### How does error handling work?

Functions that can fail return an `error` as their last result. The caller checks `if err != nil`. Add context with `fmt.Errorf` and the `%w` verb, and inspect the chain with `errors.Is`, `errors.As`, or, since Go 1.26, `errors.AsType`. `panic` is for bugs and impossible states.

### Does Go have generics?

Yes, since Go 1.18. Functions and types take type parameters with constraints such as `any`, `comparable`, and `cmp.Ordered`. Go 1.24 added generic type aliases. Go 1.27 added generic methods. An interface method still cannot be generic.

### What is Go used for?

Back-end services, APIs, command-line tools, and cloud infrastructure. Docker, Kubernetes, Terraform, Prometheus, Hugo, and CockroachDB are written in Go. Companies use it for high-traffic services because the performance is good, the memory use is modest, and deployment is one binary.

## What the toolbox does not do

The pattern checker is not the Go compiler and it is not `go vet`. It looks for a fixed list of mistakes: a value receiver on a struct that contains a mutex, `WaitGroup.Add` inside the goroutine, `defer` in a loop, closing a file before the open error is checked, using an HTTP response before its error is handled, writing to a map that was only declared, `string(n)` on an integer-shaped call, and `%v` where `%w` would keep an error chain. Ctrl+Enter runs that check. Paste the code into the [Go playground](https://go.dev/play/) or Compiler Explorer when you need a real compile.
