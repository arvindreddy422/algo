import type { PracticeProblem } from "./types";

export const goProblemsPart3: PracticeProblem[] = [
  {
    number: 19,
    slug: "partitioned-consumer-group",
    track: "go",
    title: "Partitioned Consumer Group Engine (Kafka / NATS Style)",
    tier: "Advanced",
    domain: "gRPC & Streaming",
    difficulty: "Medium",
    timeboxMinutes: 60,
    topics: ["Partitions", "Offset Commit", "Rebalance", "Idempotency", "DLQ"],
    summary:
      "Build an in-memory Kafka/NATS-style partitioned consumer group guaranteeing per-partition ordering, async offset commits, safe rebalance drain, and DLQ routing.",
    openingPrompt:
      "Implement a Go Consumer Group that assigns `P` partitions across `W` workers, preserves strict message ordering within each partition, commits highest contiguous offsets, and handles worker rebalance cleanly.",
    generalConversation: [
      {
        question: "Can two workers process messages from the same partition concurrently?",
        answer: "No! Cross-partition parallelism is encouraged, but each partition must be processed sequentially in offset order.",
      },
      {
        question: "What if offset 105 succeeds while offset 104 is still in-flight or failed?",
        answer: "Since each partition is sequential, you only advance/commit after offset 104 completes (or moves to DLQ after max retries).",
      },
    ],
    functionalRequirements: [
      "`Publish(partition int, key string, payload []byte)` appends to partition log.",
      "Assign partitions deterministically across active workers (`Rebalance(workers int)` cancels old partition loops and drains in-flight work before reassigning).",
      "Retry transient handler errors up to `MaxRetries` with backoff, then send poison messages to DLQ and advance offset.",
    ],
    nonFunctionalRequirements: [
      "Zero out-of-order execution per partition; zero races under `go test -race`.",
      "Graceful `Shutdown(ctx)` flushes final committed offsets.",
    ],
    outOfScope: ["Disk segment storage or Raft replication."],
    followUps: [
      "How does a real Kafka consumer prevent duplicate processing during a stop-the-world rebalance?",
      "How do you handle a 'hot partition' caused by one skewed tenant key?",
    ],
    theoryUnlocked: [
      {
        question: "Why is at-least-once + idempotent consumer preferred over distributed 2PC?",
        answer: "Distributed 2PC tanks throughput and availability. At-least-once delivery paired with a unique `event_id` (or `(partition, offset)`) deduplication key guarantees effective-once processing.",
      },
      {
        question: "Kafka vs. NATS JetStream in Go backends—when pick which?",
        answer: "Kafka for massive durable event logs, replay, and stream analytics; NATS JetStream for lightweight, sub-millisecond cloud-native RPC/pub-sub/workqueues with minimal ops footprint.",
      },
    ],
    hints: [
      {
        level: 1,
        title: "One Goroutine Per Assigned Partition",
        content: "Spawn one cancellable goroutine per partition (`ctx, cancel := context.WithCancel(groupCtx)`). A partition worker reads offsets monotonically from `committedOffset + 1`.",
      },
      {
        level: 2,
        title: "Safe Rebalance Protocol",
        content: "On `Rebalance`, cancel the current generation's partition contexts, `wg.Wait()` for all in-flight handlers to finish and commit, then start the new assignment.",
      },
    ],
    useChecklist: [
      "Per-partition `context.CancelFunc` + `sync.WaitGroup` on rebalance",
      "Highest contiguous offset tracking + DLQ fallback",
      "Bounded backoff respecting `ctx.Done()`",
    ],
    avoidChecklist: [
      "Fan-out goroutines inside one partition (breaks ordering!)",
      "Committing offsets before handler + DB write completes",
    ],
    references: [
      { title: "Go Level 9: Outbox & Idempotency", href: "/golang/level-09-data", kind: "Guide" },
      { title: "Go Interview Bank: Streaming & Cloud-Native", href: "/interview/golang", kind: "Architecture" },
    ],
  },
  {
    number: 20,
    slug: "sse-websocket-streaming-hub",
    track: "go",
    title: "Real-Time SSE / Streaming Fan-Out Hub (Backpressure & Slow Clients)",
    tier: "Advanced",
    domain: "gRPC & Streaming",
    difficulty: "Medium",
    timeboxMinutes: 50,
    topics: ["SSE", "http.Flusher", "Backpressure", "Heartbeats", "Slow-Consumer Eviction"],
    summary:
      "Build a live Server-Sent Events (SSE) hub streaming real-time events over `net/http` with heartbeats, bounded per-client queues, and slow-client eviction.",
    openingPrompt:
      "Implement an HTTP SSE `/events?topic=...` endpoint and concurrent broadcast hub in stdlib Go that streams events to thousands of clients without letting one slow client stall the publisher.",
    generalConversation: [
      {
        question: "What happens if a browser tab goes into background or stalls reading TCP packets?",
        answer: "Use a bounded per-client buffered channel + non-blocking `select { case c.ch <- msg: default: evict(c) }` plus `http.NewResponseController(w).SetWriteDeadline`!",
      },
      {
        question: "How do proxies/load balancers know an idle SSE stream is still alive?",
        answer: "Emit periodic `: keepalive\\n\\n` SSE comments on a ticker.",
      },
    ],
    functionalRequirements: [
      "`GET /events?topic=orders` sets `Content-Type: text/event-stream`, flushes headers immediately, and streams `id:`, `event:`, `data:` frames.",
      "`Publish(topic, event)` fans out without blocking on slow subscribers.",
      "Send heartbeat comment every `heartbeatInterval` and exit cleanly on `r.Context().Done()` or server shutdown.",
    ],
    nonFunctionalRequirements: [
      "Prevent `http.Server.WriteTimeout` from killing valid long-lived streams (use `http.NewResponseController` per-write deadlines).",
      "Pass `go test -race ./...` with simulated slow/stalled readers via `httptest`.",
    ],
    outOfScope: ["Sticky-session Redis Pub/Sub across multiple pods (mention in follow-up)."],
    followUps: [
      "How do you support `Last-Event-ID` replay when a mobile client reconnects after a brief drop?",
      "Why must `http.Server.WriteTimeout` be handled carefully for SSE and gRPC streams?",
    ],
    theoryUnlocked: [
      {
        question: "How does `http.Flusher` work and why can middleware break SSE?",
        answer: "ResponseWriter wrappers that don't forward `Flush()` or `Unwrap()` break streaming. Implement `Unwrap() http.ResponseWriter` on custom middlewares so `http.NewResponseController(w).Flush()` works.",
      },
      {
        question: "How does TCP/HTTP write backpressure manifest in Go?",
        answer: "Once the client's TCP receive window fills, `w.Write` blocks in the netpoller until deadline or disconnect—never call `w.Write` while holding a hub mutex.",
      },
    ],
    hints: [
      {
        level: 1,
        title: "Separate Hub Lock From Network Writes",
        content: "Publisher only holds `RLock` long enough to non-blockingly push into `client.ch` (or snapshot clients). Each HTTP handler goroutine owns its own `w.Write` + `rc.Flush()` loop.",
      },
      {
        level: 2,
        title: "Per-Write Deadline via ResponseController",
        content: "Set server `WriteTimeout: 0` (or route-specific) and call `rc := http.NewResponseController(w); rc.SetWriteDeadline(time.Now().Add(5 * time.Second))` before each flush.",
      },
    ],
    useChecklist: [
      "Non-blocking send (`select` + `default`) to bounded client channel",
      "`http.NewResponseController(w)` for `Flush()` and per-write deadlines",
      "Clean unregister on `r.Context().Done()` via `defer`",
    ],
    avoidChecklist: [
      "Writing to `http.ResponseWriter` from inside `Publish()` under lock",
      "Unbounded `chan Event` per subscriber (OOMs on stalled clients)",
    ],
    references: [
      { title: "Go Level 7: HTTP & Streaming", href: "/golang/level-07-http", kind: "Guide" },
      { title: "Problem #14: Pub/Sub Slow-Consumer Isolation", href: "/go-practice/pubsub-broker-go", kind: "Pattern" },
    ],
  },
  {
    number: 21,
    slug: "streaming-ndjson-iopipe",
    track: "go",
    title: "Constant-Memory Streaming Pipeline (`io.Pipe` + `bufio.Scanner`)",
    tier: "Intermediate",
    domain: "gRPC & Streaming",
    difficulty: "Medium",
    timeboxMinutes: 45,
    topics: ["io.Pipe", "io.Reader", "bufio.Scanner", "json.Decoder", "Backpressure"],
    summary:
      "Stream, transform, and gzip/checksum multi-gigabyte NDJSON payloads in constant <10 MB heap using `io.Pipe`, `bufio.Scanner`, and `errgroup`.",
    openingPrompt:
      "Write a Go streaming processor `TransformStream(ctx, r io.Reader, w io.Writer) error` that reads NDJSON records, filters/enriches them, and writes valid NDJSON to `w` in O(1) memory without `io.ReadAll`.",
    generalConversation: [
      {
        question: "What happens if the consumer (`w`) is slower than the producer, or errors out mid-stream?",
        answer: "`io.Pipe` is unbuffered synchronous handoff—so slow writes naturally backpressure the reader. On error, call `pw.CloseWithError(err)` and `pr.CloseWithError(err)` so neither side deadlocks!",
      },
      {
        question: "What is the default max token size of `bufio.Scanner`?",
        answer: "64 KB (`bufio.MaxScanTokenSize`). Call `sc.Buffer(buf, maxBytes)` explicitly or large JSON lines will fail with `bufio.ErrTooLong`.",
      },
    ],
    functionalRequirements: [
      "Parse and validate each JSON line without loading the full stream into memory.",
      "Support context cancellation between records and propagate writer/reader errors cleanly through `io.Pipe`.",
      "Include a `testing.B` benchmark with `-benchmem` proving constant memory regardless of stream length.",
    ],
    nonFunctionalRequirements: [
      "Zero goroutine leaks when `ctx` cancels mid-`Write` or mid-`Read`.",
      "Handle partial `io.Reader` reads (`n > 0` with `io.EOF`) properly.",
    ],
    outOfScope: ["Distributed Spark/Flink shuffling."],
    followUps: [
      "When would you use `bufio.Reader.ReadBytes('\\n')` instead of `bufio.Scanner`?",
      "How does `io.TeeReader` let you compute a SHA-256 checksum while streaming an upload to S3?",
    ],
    theoryUnlocked: [
      {
        question: "Why does `io.Reader.Read` sometimes return `n > 0` AND `err == io.EOF` on the same call?",
        answer: "Go's `io.Reader` contract allows returning final bytes alongside `io.EOF`. Always process `buf[:n]` BEFORE checking `err`.",
      },
    ],
    hints: [
      {
        level: 1,
        title: "Close Pipe With Error on Context Cancel",
        content: "Spawn a small watcher or `context.AfterFunc(ctx, func() { pr.CloseWithError(ctx.Err()); pw.CloseWithError(ctx.Err()) })` so blocked pipe I/O unblocks immediately on cancel!",
      },
      {
        level: 2,
        title: "Reuse Buffers",
        content: "Use `json.NewDecoder` or `bufio.Scanner` + `bytes.Buffer` reset per line so allocations stay flat.",
      },
    ],
    useChecklist: [
      "`io.Pipe` + `CloseWithError` on failure/cancel",
      "`context.AfterFunc` to unblock stuck `io.Reader`/`io.Writer`",
      "`sc.Buffer` raised explicitly + `sc.Err()` checked",
    ],
    avoidChecklist: [
      "`io.ReadAll` or `json.Unmarshal` of the whole payload",
      "Forgetting `pw.Close()` (causes reader to hang forever waiting for EOF)",
    ],
    references: [
      { title: "Go Level 3 & 4: io.Reader & Streaming", href: "/golang/level-03-methods-and-errors", kind: "Guide" },
    ],
  },
  {
    number: 22,
    slug: "grpc-bidi-streaming",
    track: "go",
    title: "gRPC Bidirectional Streaming & HTTP/2 Backpressure",
    tier: "Advanced",
    domain: "gRPC & Streaming",
    difficulty: "Hard",
    timeboxMinutes: 60,
    topics: ["gRPC", "Protobuf", "Bidi Streaming", "HTTP/2 Flow Control", "errgroup"],
    summary:
      "Design and implement a full-duplex gRPC bidirectional streaming service in Go with split Recv/Send goroutines, bounded backpressure, and clean half-close.",
    openingPrompt:
      "Build a Go gRPC bidirectional stream handler (`StreamEvents(stream pb.EventService_StreamEventsServer) error`) that ingests client frames, processes them via a bounded pool, and streams ACKs/updates back without leaking goroutines or breaking HTTP/2 flow control.",
    generalConversation: [
      {
        question: "Can two goroutines call `stream.Send()` concurrently in `grpc-go`?",
        answer: "NO! `grpc.ServerStream.SendMsg` is NOT safe for concurrent calls by multiple goroutines, and `RecvMsg` is not safe for concurrent calls either. Use ONE dedicated sender goroutine reading from a bounded `outCh`, and ONE dedicated receiver goroutine.",
      },
      {
        question: "How does `grpc-go` backpressure work if the client stops reading?",
        answer: "HTTP/2 flow control (`WINDOW_UPDATE` frames) stalls `stream.Send()`. Never dump incoming `Recv()` messages into an unbounded queue—keep channels bounded so `Recv()` slows down and pushes backpressure to the client!",
      },
    ],
    functionalRequirements: [
      "Read incoming frames in a `Recv` goroutine until `io.EOF` (client half-close) or `stream.Context().Done()`.",
      "Process messages through bounded concurrency and push responses to a single `Send` goroutine via bounded channel.",
      "Test in-process using `google.golang.org/grpc/test/bufconn` (no open TCP port needed!).",
    ],
    nonFunctionalRequirements: [
      "Zero concurrent `stream.Send` calls; zero goroutine leaks on abrupt client disconnect.",
      "Clean `errgroup.WithContext(stream.Context())` lifecycle.",
    ],
    outOfScope: ["Custom TLS cert rotation (covered in auth/infra)."],
    followUps: [
      "Why do standard gRPC service-config retries work for Unary RPCs but NOT for established Bidirectional Streams?",
      "How do keepalive `EnforcementPolicy` settings prevent idle NAT drops without triggering `ENHANCE_YOUR_CALM` (`GOAWAY`)?",
    ],
    theoryUnlocked: [
      {
        question: "Walk through HTTP/2 stream-level vs connection-level flow control in `grpc-go`.",
        answer: "Each HTTP/2 stream and TCP connection has a flow-control window. If your Go handler stops calling `Recv()`, the receiver window fills, halting client `Send()` without OOMing your server—unless you buffer into an unbounded Go channel.",
      },
    ],
    hints: [
      {
        level: 1,
        title: "Single-Reader, Single-Writer Pattern",
        content: "Run `Recv` in goroutine 1 (pushing to bounded `inCh`, closing `inCh` on `io.EOF`), workers transform `inCh -> outCh`, and goroutine 2 drains `outCh` calling `stream.Send`.",
      },
      {
        level: 2,
        title: "Use `bufconn.Listen` for Fast Deterministic Tests",
        content: "`bufconn` gives an in-memory `net.Listener` so your `go test -race` suite exercises the real `grpc-go` wire protocol in milliseconds.",
      },
    ],
    useChecklist: [
      "1 goroutine for `Recv`, 1 goroutine for `Send`",
      "Bounded `inCh`/`outCh` preserving HTTP/2 backpressure",
      "`bufconn` unit test under `go test -race`",
    ],
    avoidChecklist: [
      "Calling `stream.Send()` from multiple worker goroutines",
      "Spawning `go handle(msg)` unboundedly per `Recv()` frame",
    ],
    references: [
      { title: "Go Interview Bank: gRPC & Streaming", href: "/interview/golang", kind: "Architecture" },
    ],
  },
  {
    number: 23,
    slug: "grpc-interceptor-chain",
    track: "go",
    title: "Production gRPC Unary & Stream Interceptor Chain",
    tier: "Intermediate",
    domain: "gRPC & Streaming",
    difficulty: "Medium",
    timeboxMinutes: 50,
    topics: ["gRPC Interceptors", "metadata", "Panic Recovery", "slog", "Retries"],
    summary:
      "Implement composable unary + stream gRPC server/client interceptors for panic recovery, structured logging, auth metadata validation, and jittered retries.",
    openingPrompt:
      "Build a production gRPC interceptor suite (`ChainUnaryInterceptor`, `ChainStreamInterceptor`) covering panic recovery (`codes.Internal`), auth token validation (`codes.Unauthenticated`), `slog` request metrics, and a client retry interceptor for `codes.Unavailable`.",
    generalConversation: [
      {
        question: "Does `grpc-go` recover from panics inside an RPC handler automatically?",
        answer: "No—an unrecovered panic in a handler crashes the entire Go process! A recovery interceptor is mandatory in production.",
      },
      {
        question: "How do you wrap a `grpc.ServerStream` to intercept `RecvMsg`/`SendMsg` or inject an enriched `context.Context`?",
        answer: "Embed `grpc.ServerStream` in a `wrappedStream` struct and override `Context() context.Context` (and `RecvMsg`/`SendMsg` if logging/validating stream frames).",
      },
    ],
    functionalRequirements: [
      "Server Recovery Interceptor: converts panic + `debug.Stack()` into `status.Error(codes.Internal, ...)`.",
      "Server Auth Interceptor: extracts `authorization` from `metadata.FromIncomingContext(ctx)`, attaches `userID` to context, or returns `codes.Unauthenticated`.",
      "Client Retry Interceptor: retries idempotent unary calls on `codes.Unavailable` / `codes.ResourceExhausted` with jittered backoff respecting `ctx.Done()`.",
    ],
    nonFunctionalRequirements: [
      "Never leak stack traces or secrets to the gRPC client message—log stack internally via `slog`.",
      "Map `context.DeadlineExceeded` / `context.Canceled` cleanly.",
    ],
    outOfScope: ["Full mTLS SPIFFE/SPIRE rotation."],
    followUps: [
      "How does `grpc.StatsHandler` compare to interceptors for OpenTelemetry instrumentation?",
      "Why must client retry interceptors buffer or avoid retrying non-idempotent mutations?",
    ],
    theoryUnlocked: [
      {
        question: "How are gRPC errors structured across service boundaries?",
        answer: "`status.Error(codes.Code, msg)` + optional `status.WithDetails(...)` protobuf payloads. Check with `status.FromError(err)` instead of string matching.",
      },
    ],
    hints: [
      {
        level: 1,
        title: "Recover First in the Chain",
        content: "Put the Recovery interceptor outermost so panics in auth/logging/handler are all caught safely.",
      },
      {
        level: 2,
        title: "Wrapped ServerStream Context",
        content: "`type authStream struct { grpc.ServerStream; ctx context.Context }` with `func (s *authStream) Context() context.Context { return s.ctx }`.",
      },
    ],
    useChecklist: [
      "`status.Code(err)` / `status.Error(codes.*, ...)`",
      "`metadata.FromIncomingContext` + wrapped `ServerStream`",
      "Context-aware retry sleep in client interceptor",
    ],
    avoidChecklist: [
      "Exposing raw `debug.Stack()` in gRPC error strings",
      "Retrying `InvalidArgument`, `NotFound`, or `PermissionDenied`",
    ],
    references: [
      { title: "Go Interview Bank: gRPC & Cloud-Native", href: "/interview/golang", kind: "Architecture" },
    ],
  },
  {
    number: 24,
    slug: "streaming-llm-gateway",
    track: "go",
    title: "Streaming AI / LLM Proxy Gateway (Token Budget & Fallback)",
    tier: "Capstone",
    domain: "gRPC & Streaming",
    difficulty: "Hard",
    timeboxMinutes: 75,
    topics: ["SSE Proxy", "Token Rate Limit", "Provider Fallback", "TTFT", "ReverseProxy"],
    summary:
      "2027–28 AI Infra staple: build an HTTP SSE proxy routing LLM requests across primary/fallback providers with per-tenant token-budget limiting and TTFT tracking.",
    openingPrompt:
      "Build a Go LLM Gateway endpoint `POST /v1/chat/completions` that enforces a per-tenant token budget, proxies SSE chunks immediately (`FlushInterval: -1`), fails over to a secondary provider if primary returns `429/503` BEFORE first byte, and measures Time-To-First-Token (TTFT).",
    generalConversation: [
      {
        question: "Can you fail over to a secondary model provider AFTER you already flushed SSE tokens to the client?",
        answer: "No! Once status 200 and the first SSE token leave the gateway, failover would corrupt the stream. Only retry/failover BEFORE the first byte is written to `w`!",
      },
      {
        question: "How do you enforce token budgets when the true output token count isn't known until the stream ends?",
        answer: "Reserve estimated prompt + max tokens up front, then reconcile/refund unused tokens once the final `usage` SSE chunk arrives (or stream disconnects).",
      },
    ],
    functionalRequirements: [
      "Enforce per-tenant TPM (tokens-per-minute) budget using atomic/sharded token bucket; return `429` + `Retry-After` if exhausted.",
      "Stream upstream SSE chunks to downstream client with near-zero buffering latency.",
      "Fallback to secondary provider on pre-stream `429`/`5xx`/dial timeout; record TTFT (`firstChunkAt - startAt`) and total tokens.",
    ],
    nonFunctionalRequirements: [
      "Cleanly cancel upstream HTTP request immediately when downstream client aborts.",
      "Verified via `httptest` mock streaming providers under `go test -race`.",
    ],
    outOfScope: ["Semantic vector caching or BPE tokenizer C-bindings."],
    followUps: [
      "How does Envoy AI Gateway / Go control-plane handle weighted canary routing across model versions?",
      "How do you prevent slow-reading clients from tying up expensive GPU backend connections?",
    ],
    theoryUnlocked: [
      {
        question: "Why is Go preferred over Python for AI/LLM Gateways in 2027–2028?",
        answer: "Gateways hold tens of thousands of concurrent long-lived SSE/gRPC streams with minimal RAM (~few KB/goroutine), zero GIL pauses, fast `net/http` flushing, and deterministic p99 TTFT overhead.",
      },
    ],
    hints: [
      {
        level: 1,
        title: "Probe Upstream Before Writing Headers",
        content: "Call `client.Do(req)` first. Check `resp.StatusCode`; if `429`/`5xx`, close `resp.Body` and try the fallback provider before calling `w.WriteHeader(200)`.",
      },
      {
        level: 2,
        title: "Commit Budget via `defer`",
        content: "Reserve `maxTokens` before calling upstream, count streamed chunks/usage event, and refund `maxTokens - actualUsed` in a `defer` so aborted streams don't leak quota.",
      },
    ],
    useChecklist: [
      "Reserve-and-reconcile token bucket per tenant",
      "Failover strictly before first byte sent to `w`",
      "`http.NewResponseController(w).Flush()` per SSE chunk",
    ],
    avoidChecklist: [
      "Buffering entire LLM response before responding",
      "Retrying after partial SSE stream was already sent",
    ],
    references: [
      { title: "Problem #18: Reverse Proxy Gateway", href: "/go-practice/mini-api-gateway", kind: "Architecture" },
      { title: "Problem #12: Sharded Rate Limiter", href: "/go-practice/sharded-rate-limiter", kind: "Pattern" },
    ],
  },
  {
    number: 25,
    slug: "k8s-reconciler-workqueue",
    track: "go",
    title: "Mini Kubernetes Reconciler & Rate-Limiting Workqueue",
    tier: "Advanced",
    domain: "K8s & DevOps",
    difficulty: "Hard",
    timeboxMinutes: 65,
    topics: ["Controller Loop", "Workqueue", "Idempotency", "Finalizers", "ResourceVersion"],
    summary:
      "Simulate Kubernetes `controller-runtime` internals in pure Go: deduplicating workqueue, per-item exponential backoff, idempotent `Reconcile`, finalizers, and optimistic-lock conflicts.",
    openingPrompt:
      "Implement a Kubernetes-style Controller engine in Go (`Workqueue` + `Store` with `ResourceVersion` + `Reconciler`) that deduplicates rapid resource updates, retries errors with exponential backoff, handles finalizers on delete, and resolves `ErrConflict`.",
    generalConversation: [
      {
        question: "If a Custom Resource is updated 5 times while the reconciler is busy, how many times should `Reconcile(key)` run after?",
        answer: "Only ONCE for the latest state! That's why Kubernetes workqueues store a `dirty` set + `processing` set so duplicates collapse while in-flight.",
      },
      {
        question: "Why must `Reconcile` never spawn an untracked background `go watch(...)`?",
        answer: "Every resync or status update re-runs `Reconcile`, leaking orphaned goroutines on every event and deletion!",
      },
    ],
    functionalRequirements: [
      "`Workqueue`: `Add(key)`, `Get() (key, shutdown)`, `Done(key)`, `AddRateLimited(key)` (exponential backoff), `Forget(key)` on success.",
      "`Store` with optimistic concurrency (`ResourceVersion` incremented on every write; mismatch returns `ErrConflict`).",
      "`Reconcile(ctx, key)`: idempotently converges actual state -> desired state, adds/removes a `finalizer` before physical deletion, and requeues on `ErrConflict`.",
    ],
    nonFunctionalRequirements: [
      "Multiple worker goroutines never reconcile the same `key` simultaneously (guaranteed by `processing` set!).",
      "Pass `go test -race` with rapid concurrent updates and deletions.",
    ],
    outOfScope: ["Connecting to a real kube-apiserver (pure Go simulation)."],
    followUps: [
      "How do Informer local caches cause transient `NotFound` errors right after `Create()`, and how do you handle it?",
      "What is a generation vs `resourceVersion` check (`predicate.GenerationChangedPredicate`) to avoid reconcile loops on status updates?",
    ],
    theoryUnlocked: [
      {
        question: "Explain the Kubernetes Informer -> Workqueue -> Reconcile architecture.",
        answer: "Reflector watches API server -> DeltaFIFO -> local ThreadSafeStore (cache) + EventHandler enqueues `namespace/name` key into Workqueue -> bounded worker pool calls idempotent `Reconcile(ctx, key)`.",
      },
    ],
    hints: [
      {
        level: 1,
        title: "The `dirty` + `processing` Set Invariant",
        content: "In `Workqueue.Add(k)`: add `k` to `dirty`. Only append `k` to `queue` if `k` is NOT in `processing` and NOT already queued. In `Done(k)`: delete from `processing`; if `k` is in `dirty`, re-append to `queue`.",
      },
      {
        level: 2,
        title: "Finalizer Deletion Flow",
        content: "If `DeletionTimestamp != nil`: run external cleanup, remove your finalizer string, update resource (so API server deletes it), and `return Result{}, nil`.",
      },
    ],
    useChecklist: [
      "Workqueue with `queue` + `dirty` + `processing` sets (`sync.Cond`)",
      "Optimistic locking via `ResourceVersion` + `ErrConflict` requeue",
      "Idempotent `Reconcile` + finalizer cleanup",
    ],
    avoidChecklist: [
      "Reconciling the same key on 2 workers concurrently",
      "Spawning untracked background goroutines inside `Reconcile`",
    ],
    references: [
      { title: "Flagship K8s Controller Blueprint", href: "/projects-blueprint", kind: "Architecture" },
      { title: "Go Interview Bank: Kubernetes Operators", href: "/interview/golang", kind: "Architecture" },
    ],
  },
  {
    number: 26,
    slug: "leader-election-lease",
    track: "go",
    title: "Leader Election Lease & Distributed Lock Simulator",
    tier: "Advanced",
    domain: "K8s & DevOps",
    difficulty: "Medium",
    timeboxMinutes: 50,
    topics: ["Leader Election", "Lease TTL", "Fencing", "Context Cancel", "Clock Skew"],
    summary:
      "Implement a K8s `resourcelock.Lease`-style leader election loop in Go so only one active controller reconciles at a time and steps down immediately on renewal failure.",
    openingPrompt:
      "Build a `LeaderElector` in Go backed by an atomic `LeaseStore` (`holderID`, `leaseDuration`, `renewDeadline`, `acquiredAt`) that runs `OnStartedLeading(ctx)` when elected and cancels `ctx` immediately (`OnStoppedLeading`) if renewal fails.",
    generalConversation: [
      {
        question: "What happens if Leader A pauses in a long GC or network partition and its lease expires while Leader B acquires it?",
        answer: "Split-brain! Leader A must tie its worker `ctx` to `renewDeadline`: if it cannot confirm renewal before `renewDeadline`, it MUST cancel `leaderCtx` and step down, and downstream writes should check a monotonic fencing token (`leaseTransitions` / epoch).",
      },
    ],
    functionalRequirements: [
      "`Run(ctx)` loops trying `acquireOrRenew` every `RetryPeriod`.",
      "On becoming leader, invoke `OnStartedLeading(leaderCtx)` in a goroutine; cancel `leaderCtx` if `RenewDeadline` passes without a successful renew.",
      "Release lease cleanly on graceful `ctx.Done()` shutdown so standby takes over fast instead of waiting full TTL.",
    ],
    nonFunctionalRequirements: [
      "Injected clock (`Now()`) so split-brain and failover tests run deterministically in milliseconds under `-race`.",
      "Monotonic `Epoch` / `Transitions` counter incremented on every leadership change.",
    ],
    outOfScope: ["Full multi-node Raft consensus."],
    followUps: [
      "Why must `LeaseDuration > RenewDeadline > RetryPeriod`?",
      "How do etcd leases or Postgres advisory locks compare to K8s `coordination.k8s.io/v1` Lease objects?",
    ],
    theoryUnlocked: [
      {
        question: "Why are TTL-based locks unsafe without fencing tokens?",
        answer: "Process pauses (GC, VM stall) can outlive the TTL, leaving two nodes believing they hold the lock. Downstream storage must reject stale fencing tokens (`epoch < currentEpoch`).",
      },
    ],
    hints: [
      {
        level: 1,
        title: "Separate Acquire vs Renew Deadline",
        content: "Track `lastObservedTime` of lease change. While leader, if `now.Sub(lastRenewSuccess) > renewDeadline`, cancel `leaderCtx` immediately and exit leadership.",
      },
    ],
    useChecklist: [
      "`LeaseDuration > RenewDeadline > RetryPeriod` invariant",
      "Monotonic fencing epoch on leadership handoff",
      "Voluntary release on graceful shutdown",
    ],
    avoidChecklist: [
      "Running `OnStartedLeading` without cancelling its `ctx` on renew loss",
      "Sleeping without `select` on `ctx.Done()`",
    ],
    references: [
      { title: "Go Concurrency Labs #05: Context", href: "/go-concurrency-labs", kind: "Concurrency" },
    ],
  },
  {
    number: 27,
    slug: "devops-cli-prober",
    track: "go",
    title: "Production DevOps CLI Prober (`signal.NotifyContext` + `slog`)",
    tier: "Beginner",
    domain: "K8s & DevOps",
    difficulty: "Easy",
    timeboxMinutes: 45,
    topics: ["CLI", "net.Dialer", "slog", "signal.NotifyContext", "Bounded Concurrency"],
    summary:
      "Build a production-grade CLI tool probing N HTTP/TCP targets concurrently with bounded workers, JSON `slog` output, per-probe timeouts, and clean Unix exit codes.",
    openingPrompt:
      "Implement a Go CLI prober `probe --concurrency=8 --timeout=2s targets.txt` that checks TCP + HTTP `/healthz` endpoints concurrently, emits structured JSON logs via `log/slog`, handles `SIGINT`/`SIGTERM` cleanly, and exits non-zero if any target fails.",
    generalConversation: [
      {
        question: "Why keep `main()` thin and move logic into `run(ctx, args, stdout, stderr) int`?",
        answer: "`os.Exit` skips `defer`s and makes unit testing impossible! Returning an exit code from `run(...)` lets tests pass `bytes.Buffer` and assert exit codes and JSON logs cleanly.",
      },
    ],
    functionalRequirements: [
      "Parse flags (`--concurrency`, `--timeout`, `--json`) and read targets from file or stdin.",
      "Probe targets concurrently bounded by `errgroup.SetLimit` or worker pool, measuring dial + response latency.",
      "Emit structured `slog` records (`target`, `status`, `latency_ms`, `err`) and return exit code `0` (all healthy), `1` (probe failures), `2` (bad CLI args/SIGINT).",
    ],
    nonFunctionalRequirements: [
      "Never call `os.Exit` inside helper packages; honor `signal.NotifyContext` immediately.",
      "Verify with `httptest.NewServer` + `net.Listen` in table-driven tests.",
    ],
    outOfScope: ["TUI progress bars."],
    followUps: [
      "How do you build a minimal scratch/distroless Docker image for this Go CLI (`CGO_ENABLED=0`)?",
      "Why do TLS/HTTPS probes in `FROM scratch` fail unless you copy `/etc/ssl/certs/ca-certificates.crt`?",
    ],
    theoryUnlocked: [
      {
        question: "Why does `net.DialTimeout` ignore `context` cancellation, and what replaces it?",
        answer: "Use `(&net.Dialer{Timeout: t}).DialContext(ctx, \"tcp\", addr)` so `SIGTERM` cancels in-flight TCP handshakes immediately.",
      },
    ],
    hints: [
      {
        level: 1,
        title: "Testable `run()` Entrypoint",
        content: "Signature: `func run(ctx context.Context, args []string, out io.Writer) int`. Wire `slog.New(slog.NewJSONHandler(out, nil))` inside `run`.",
      },
    ],
    useChecklist: [
      "Thin `main()` calling testable `run(ctx, args, out) int`",
      "`net.Dialer.DialContext` + `http.NewRequestWithContext`",
      "`log/slog` JSON output + `signal.NotifyContext`",
    ],
    avoidChecklist: [
      "`os.Exit` inside library code (skips `defer`s)",
      "`flag.CommandLine` global state in parallel tests (use `flag.NewFlagSet`)",
    ],
    references: [
      { title: "Go Level 4: Programs & Layout", href: "/golang/level-04-programs", kind: "Guide" },
    ],
  },
  {
    number: 28,
    slug: "otel-prometheus-service",
    track: "go",
    title: "Observability-First Service (OTel Trace Context + Prometheus Metrics)",
    tier: "Intermediate",
    domain: "Perf & Debugging",
    difficulty: "Medium",
    timeboxMinutes: 55,
    topics: ["OpenTelemetry", "Prometheus", "Cardinality", "RED Metrics", "Admin Plane"],
    summary:
      "Instrument an HTTP + async worker service with W3C `traceparent` propagation, RED metrics (Rate, Errors, Duration histograms), and cardinality-safe labels on a private admin listener.",
    openingPrompt:
      "Add production observability to a Go HTTP service + background worker: propagate `trace_id`/`span_id` across HTTP and async jobs (via `context` + `slog`), expose Prometheus-format RED metrics on an internal admin port, and prevent label cardinality explosions.",
    generalConversation: [
      {
        question: "Why should you NEVER put raw `r.URL.Path` (like `/users/12345`) or `user_id` into a Prometheus metric label?",
        answer: "Unbounded label values cause a **cardinality explosion**—every unique ID allocates a new time series in Prometheus/memory until Prometheus OOMs! Always use the **route template** (`/users/{id}`)!",
      },
      {
        question: "How do you preserve trace correlation when an HTTP handler enqueues work to a background goroutine?",
        answer: "Extract `SpanContext` / `traceID` before returning HTTP 202, and attach it to a fresh detached `context` (`context.WithoutCancel(ctx)` or `context.Background()` + span link), NOT the request `ctx` which cancels on response!",
      },
    ],
    functionalRequirements: [
      "Middleware records request count, error count, and latency histogram buckets (`route_pattern`, `method`, `status_class`).",
      "Propagate `traceparent` / `trace_id` into `slog` logs for both sync HTTP and async background jobs.",
      "Serve `/metrics` and `/debug/pprof/` on a separate `127.0.0.1:9090` admin server—never on public `:8080`.",
    ],
    nonFunctionalRequirements: [
      "Zero races under concurrent scraping + traffic (`go test -race`).",
      "Verify bounded metric series count even with 10,000 unique `/items/{id}` URLs.",
    ],
    outOfScope: ["Running a full Jaeger/Grafana Docker Compose stack."],
    followUps: [
      "How do Prometheus Histograms vs Summaries differ when aggregating p99 across 10 Kubernetes pods?",
      "What is a Prometheus Exemplar and how does it jump from a latency spike directly to an OTel trace?",
    ],
    theoryUnlocked: [
      {
        question: "Why can't you average p99 Summaries across pods, whereas Histograms work?",
        answer: "Quantiles aren't additive. Prometheus Histograms store cumulative `_bucket` counters per pod so `histogram_quantile(0.99, sum(rate(http_dur_bucket[5m])) by (le))` aggregates accurately across replicas.",
      },
    ],
    hints: [
      {
        level: 1,
        title: "Route Pattern Extraction",
        content: "In Go 1.22+, `r.Pattern` gives the matched mux template (e.g. `GET /items/{id}`) after routing, preventing raw IDs from entering metrics.",
      },
      {
        level: 2,
        title: "Capture Status Code cleanly",
        content: "Wrap `http.ResponseWriter` to record `status` on `WriteHeader` (defaulting to 200) and forward `Unwrap() http.ResponseWriter`.",
      },
    ],
    useChecklist: [
      "Route template (`r.Pattern`) instead of `r.URL.Path`",
      "Separate public vs admin (`:9090`) listener for `/metrics` & `pprof`",
      "Detached trace context for async background workers",
    ],
    avoidChecklist: [
      "High-cardinality labels (`user_id`, `request_id`, raw URL) in metrics",
      "Passing `r.Context()` directly into fire-and-forget goroutines",
    ],
    references: [
      { title: "Go Level 6: Runtime & pprof", href: "/golang/level-06-runtime", kind: "Guide" },
    ],
  },
  {
    number: 29,
    slug: "zero-alloc-optimization-lab",
    track: "go",
    title: "Zero-Allocation Hot-Path Optimization Lab (`pprof` + `sync.Pool`)",
    tier: "Advanced",
    domain: "Perf & Debugging",
    difficulty: "Hard",
    timeboxMinutes: 55,
    topics: ["pprof", "sync.Pool", "Escape Analysis", "strings.Builder", "benchstat"],
    summary:
      "Profile and optimize an allocation-heavy log/event parser: inspect `-gcflags='-m'` escapes, apply `sync.Pool`, preallocation, and zero-copy parsing to cut `allocs/op` by >80%.",
    openingPrompt:
      "You are given a hot-path parser/formatter doing `fmt.Sprintf`, `strings.Split`, `+=` string concat, and `[]byte->string` conversions on every request (`~40 allocs/op`). Refactor it down to `<= 2 allocs/op` and prove the speedup with `testing.B` + `-benchmem`.",
    generalConversation: [
      {
        question: "What are the two biggest traps when using `sync.Pool` for `[]byte` buffers?",
        answer: "1) Forgetting to reset (`b = b[:0]`) before `Put`, leaking stale data or growing forever. 2) Returning a slice of a pooled buffer to a caller after `Put`—causes silent data corruption!",
      },
      {
        question: "Why does `fmt.Sprintf` often cause heap allocations even for integers?",
        answer: "Variadic `...any` boxes arguments into interfaces, which frequently escape to the heap (`strconv.AppendInt` into a preallocated `[]byte` does zero allocs!).",
      },
    ],
    functionalRequirements: [
      "Write baseline `BenchmarkHotPath` with `b.ReportAllocs()` (`-count=6` for `benchstat`).",
      "Replace `strings.Split` -> `strings.Cut` / index scanning; `fmt.Sprintf` -> `strconv.Append*` / `strings.Builder`; per-call buffers -> capped `sync.Pool`.",
      "Guard pool `Put` against oversized buffers (`if cap(b) <= 64<<10 { pool.Put(b) }`).",
    ],
    nonFunctionalRequirements: [
      "Identical functional output verified by unit tests + fuzz test (`FuzzParse`).",
      "Pass `go test -race` with concurrent benchmark/parallel calls.",
    ],
    outOfScope: ["Cgo or SIMD assembly."],
    followUps: [
      "When does `string(b)` inside `m[string(b)]` NOT allocate in Go?",
      "Explain `alloc_space` vs `inuse_space` in `pprof` when hunting a memory leak vs high GC CPU.",
    ],
    theoryUnlocked: [
      {
        question: "How do you distinguish a memory leak from high allocation pressure in `pprof`?",
        answer: "Rising `inuse_space` over time = retained memory leak (unclosed cache, slice tail retention, stuck goroutines). Flat `inuse_space` + huge `alloc_space` + high GC CPU = short-lived allocation pressure (fix with `sync.Pool`/prealloc).",
      },
    ],
    hints: [
      {
        level: 1,
        title: "Compiler Map-Lookup Optimization",
        content: "In Go, `v, ok := m[string(byteSlice)]` is specially optimized by the compiler to avoid allocating a string copy! Store `string` keys, look up with `string(bytes)`.",
      },
      {
        level: 2,
        title: "Store `*bytes.Buffer` or `*[]byte` in `sync.Pool`",
        content: "Putting a value `[]byte` slice header directly into `sync.Pool` (`any`) allocates a 24-byte slice header! Put `*[]byte` or `*bytes.Buffer` instead for true 0-alloc.",
      },
    ],
    useChecklist: [
      "`go test -bench=. -benchmem -count=6` + `-gcflags='-m'`",
      "`strings.Cut` + `strconv.Append*` instead of `Split` / `Sprintf`",
      "`sync.Pool` storing pointer (`*bytes.Buffer`) + `Reset()` + max cap guard",
    ],
    avoidChecklist: [
      "Returning pooled buffer slices to callers after `Put`",
      "Pooling huge 4MB outlier buffers forever without cap check",
    ],
    references: [
      { title: "Go Level 6: Escape Analysis & sync.Pool", href: "/golang/level-06-runtime", kind: "Guide" },
    ],
  },
  {
    number: 30,
    slug: "live-debugging-gauntlet",
    track: "go",
    title: "Live Debugging Gauntlet: 10 Broken Concurrent Go Snippets",
    tier: "Capstone",
    domain: "Perf & Debugging",
    difficulty: "Hard",
    timeboxMinutes: 60,
    topics: ["Debugging", "Goroutine Leaks", "Deadlocks", "Data Races", "Code Review"],
    summary:
      "Simulate the high-frequency Go code-review/debugging interview round: diagnose and fix 10 realistic production bugs (leaks, deadlocks, races, K8s/HTTP traps) under `-race`.",
    openingPrompt:
      "In this round, you are handed 10 short Go snippets that compile cleanly—some even pass naive unit tests—but deadlock, race, or leak in production. For each: state the root cause in 1 sentence, reproduce it with a `-race`/leak test, and write the minimal fix.",
    generalConversation: [
      {
        question: "What are the 10 bugs in this gauntlet?",
        answer: "1) `wg.Add(1)` inside `go func()`. 2) Unbuffered channel send leak on `ctx.Done()`. 3) `sync.Mutex` copied by value (`func (s Store) Inc()`). 4) `defer resp.Body.Close()` inside retry loop + missing drain. 5) `time.After` inside `for-select`. 6) `RWMutex` recursive `RLock` deadlock with waiting writer. 7) Map concurrent read/write panic. 8) Typed-nil `error` return (`err != nil`). 9) Slice subslice `append` corrupting parent + pinning 10MB array. 10) K8s `Reconcile` spawning untracked `go watch()` on every event.",
      },
    ],
    functionalRequirements: [
      "Create a test file with 10 `BugXX` / `FixXX` pairs.",
      "Prove each fix with `go test -race -count=20 ./...` and goroutine count assertions (`runtime.NumGoroutine()` or `goleak`).",
      "Articulate the 1-sentence root cause aloud for all 10 without looking at notes.",
    ],
    nonFunctionalRequirements: [
      "Zero `time.Sleep` hacks in fixes or tests (use channels/barriers/contexts).",
      "`go vet ./...` reports zero warnings (`copylocks`, etc.).",
    ],
    outOfScope: ["Rewriting entire frameworks—keep each fix surgical (2–6 lines)."],
    followUps: [
      "How does Go 1.27's `/debug/pprof/goroutineleak` profile detect blocked unreachable goroutines in production?",
      "Why can `go test -race` pass in CI yet still hide a race in production?",
    ],
    theoryUnlocked: [
      {
        question: "Why does recursive `RLock()` on the same goroutine deadlock `sync.RWMutex`?",
        answer: "If a writer calls `Lock()` between your first and second `RLock()`, `RWMutex` blocks new readers to avoid writer starvation—so your second `RLock()` waits for the writer, which waits for your first `RUnlock()`.",
      },
    ],
    hints: [
      {
        level: 1,
        title: "Use a 3-Question Triage Framework",
        content: "For any snippet: 1) Who owns writes/locks/closes? 2) What happens if `ctx` cancels early or a child panics? 3) What stays alive in memory or file descriptors after return?",
      },
      {
        level: 2,
        title: "Assert Zero Leaked Goroutines in Tests",
        content: "Record `before := runtime.NumGoroutine()` (or use `uber-go/goleak`), run the cancelled/timeout path, and assert goroutines return to `<= before`.",
      },
    ],
    useChecklist: [
      "`go vet ./...` + `go test -race -count=20 ./...`",
      "Goroutine leak checks on cancellation paths",
      "1-sentence diagnosis -> surgical 2–6 line fix",
    ],
    avoidChecklist: [
      "Guessing blindly without explaining the happens-before / lifecycle bug",
      "Adding `time.Sleep` to 'fix' flaky races",
    ],
    references: [
      { title: "Go Level 10: Bug Repair Table", href: "/golang/level-10-interview", kind: "Guide" },
      { title: "Go Interview Bank: Tricky Snippets", href: "/interview/golang", kind: "Architecture" },
    ],
  },
  {
    number: 31,
    slug: "postgres-outbox-skiplocked",
    track: "go",
    title: "Transactional Outbox & `SKIP LOCKED` Job Queue (`pgx` Pattern)",
    tier: "Capstone",
    domain: "HTTP & APIs",
    difficulty: "Hard",
    timeboxMinutes: 65,
    topics: ["Transactional Outbox", "SKIP LOCKED", "pgxpool", "Idempotency", "Testcontainers"],
    summary:
      "Build a multi-worker transactional outbox + job dispatcher supporting atomic business+outbox writes, `SKIP LOCKED` leasing, stale-lease reaping, and production `pgx`/`testcontainers-go` wiring.",
    openingPrompt:
      "Implement a Go Order + Outbox service where `CreateOrder` commits both the business row and outbox event in ONE atomic transaction, and multiple publisher workers claim pending events concurrently without duplicate/locked contention (`SKIP LOCKED` semantics).",
    generalConversation: [
      {
        question: "Why never publish to Kafka/HTTP inside the SQL transaction before `Commit()`?",
        answer: "If Kafka succeeds and `Commit()` rolls back, you published a phantom event! And holding a DB transaction open across a slow network call exhausts the connection pool.",
      },
      {
        question: "What happens if a worker crashes after leasing an outbox row?",
        answer: "Store `lease_expires_at`. A reaper reclaims expired leases back to `pending` with backoff, and consumers deduplicate via the event's unique `idempotency_key`.",
      },
    ],
    functionalRequirements: [
      "`CreateOrder(ctx, orderID, amountCents, idemKey)` atomically inserts order + outbox event (idempotent on `idemKey`).",
      "`LeaseNext(ctx, workerID, ttl)` skips already-locked rows so N concurrent workers claim disjoint events.",
      "Reaper resets expired leases; past `maxAttempts` moves row to `dead`.",
    ],
    nonFunctionalRequirements: [
      "Local test suite runs zero-dependency under `go test -race` AND includes copy-ready `pgxpool` + `testcontainers-go` SQL queries.",
      "Zero lost updates or duplicate simultaneous leases across concurrent workers.",
    ],
    outOfScope: ["Multi-region CDC Debezium setup."],
    followUps: [
      "What composite PostgreSQL index does `WHERE status='ready' AND run_at <= now() ORDER BY run_at FOR UPDATE SKIP LOCKED` require?",
      "How do you size `pgxpool.Config.MaxConns` across 10 Go pods sharing a Postgres instance with `max_connections = 200`?",
    ],
    theoryUnlocked: [
      {
        question: "Explain the dual-write problem and how the Transactional Outbox solves it.",
        answer: "Writing DB + Kafka in separate calls has no atomic 2PC—either can fail independently. Writing business row + outbox row in one DB transaction guarantees atomicity; async workers relay with at-least-once delivery + idempotent consumers.",
      },
    ],
    hints: [
      {
        level: 1,
        title: "Keep the Lease Transaction Sub-Millisecond",
        content: "Transaction 1: `SELECT ... FOR UPDATE SKIP LOCKED` + mark `leased`. Commit. Execute HTTP/Kafka I/O *outside* the DB lock. Transaction 2: mark `sent`.",
      },
    ],
    useChecklist: [
      "Atomic business + outbox write in 1 transaction",
      "`SKIP LOCKED` disjoint worker leasing + `lease_expires_at` reaper",
      "Idempotency key unique check",
    ],
    avoidChecklist: [
      "Holding SQL transaction across outbound HTTP/Kafka calls",
      "Polling without `ORDER BY` + matching partial index",
    ],
    references: [
      { title: "Go Level 9: SQL, Jobs & Outbox", href: "/golang/level-09-data", kind: "Guide" },
      { title: "Postgres Internals: MVCC & Locks", href: "/internals", kind: "Architecture" },
    ],
  },
  {
    number: 32,
    slug: "redis-lua-distributed-limiter",
    track: "go",
    title: "Distributed Atomic Rate Limiter (Redis Lua + Local Fallback)",
    tier: "Advanced",
    domain: "HTTP & APIs",
    difficulty: "Medium",
    timeboxMinutes: 50,
    topics: ["Redis Lua", "Atomic Check-and-Set", "Token Bucket", "Fail-Open/Fallback"],
    summary:
      "Implement an atomic Lua-semantics distributed token bucket with automatic degradation to a process-local sharded limiter when Redis times out or disconnects.",
    openingPrompt:
      "Build a Go `DistributedLimiter` that runs atomic token-bucket checks against a Redis-compatible store (simulated via atomic Lua-style single-step execution in tests) and seamlessly falls back to an in-process limiter when the remote store errors or exceeds a 50ms budget.",
    generalConversation: [
      {
        question: "Why is `GET` + `SET` in Go code broken for a distributed Redis rate limiter?",
        answer: "Between `GET` and `SET`, 10 pods read the same token count and all allow the request! A server-side **Lua script** executes atomically on Redis in one round-trip.",
      },
      {
        question: "What is the tradeoff when falling back to a process-local limiter across N pods?",
        answer: "Each pod enforces up to `limit`, so worst-case global throughput becomes `N * limit` during Redis outage—a deliberate availability-over-strict-cap tradeoff.",
      },
    ],
    functionalRequirements: [
      "Single atomic `EvalAllow(ctx, key, rate, burst, now)` executing refill + consume in one step.",
      "Wrap remote call in short timeout (`50ms`); on error/timeout, trip fast to local fallback limiter without crashing requests.",
      "Include production `go-redis/v9` `redis.NewScript(...)` reference ready to paste.",
    ],
    nonFunctionalRequirements: [
      "Zero races under `go test -race` across 50 concurrent callers.",
      "Expose `FallbackActive` counter/metric so ops knows Redis degraded.",
    ],
    outOfScope: ["Redis Cluster hash-tag resharding."],
    followUps: [
      "Why do you set `PEXPIRE` on every Redis bucket write?",
      "How does `redis.NewScript` use `EVALSHA` and auto-fallback to `EVAL` on `NOSCRIPT`?",
    ],
    theoryUnlocked: [
      {
        question: "Sliding Window Log vs Token Bucket in Redis—which uses less memory?",
        answer: "Token Bucket stores only 2 numbers (`tokens`, `ts`) per tenant (`O(1)` memory), whereas Sliding Window Log in a Redis `ZSET` stores 1 entry per request (`O(limit)` memory).",
      },
    ],
    hints: [
      {
        level: 1,
        title: "Clean Remote Store Interface",
        content: "Define `type ScriptStore interface { EvalTokenBucket(ctx context.Context, key string, rate, burst float64, now time.Time) (bool, error) }` so unit tests simulate atomic execution + injected latency/errors cleanly.",
      },
    ],
    useChecklist: [
      "Atomic single-step check+refill+expire",
      "Strict 50ms context timeout on remote store",
      "Graceful degradation to local limiter + metric flag",
    ],
    avoidChecklist: [
      "Two separate Redis `Get`/`Set` network calls",
      "Letting Redis outage hang or 500 every API request",
    ],
    references: [
      { title: "Problem #12: Sharded Rate Limiter", href: "/go-practice/sharded-rate-limiter", kind: "Pattern" },
      { title: "Go Level 9: Redis Atomic Lua", href: "/golang/level-09-data", kind: "Guide" },
    ],
  },
  {
    number: 33,
    slug: "protobuf-dual-grpc-http-service",
    track: "go",
    title: "Protobuf Contract Evolution & Dual HTTP/gRPC Service",
    tier: "Intermediate",
    domain: "gRPC & Streaming",
    difficulty: "Medium",
    timeboxMinutes: 55,
    topics: ["Protobuf", "buf breaking", "Schema Evolution", "Dual HTTP/gRPC", "Validation"],
    summary:
      "Master Protobuf wire evolution rules (`reserved`, `oneof`, `optional`) and build a single Go service serving clean domain handlers over both JSON HTTP and binary length-prefixed RPC.",
    openingPrompt:
      "Implement a version-tolerant binary + JSON dual-protocol Go service (`CreateOrder` / `GetOrder`) that enforces strict schema rules (unknown field handling, idempotent wire framing, unified domain error-to-HTTP/gRPC status mapping) alongside a `buf` `.proto` contract reference.",
    generalConversation: [
      {
        question: "What happens on the wire if you delete field `string email = 3;` from a `.proto` and reuse `= 3` for `int64 age = 3;`?",
        answer: "Wire corruption! Older clients still send tag `3` as length-delimited string bytes while new servers decode varint `age`. Always mark removed tags/names `reserved 3; reserved \"email\";`!",
      },
    ],
    functionalRequirements: [
      "Single `OrderService` core returning domain errors (`ErrNotFound`, `ErrInvalid`, `ErrConflict`).",
      "Map domain errors cleanly to HTTP status codes (`404`, `400`, `409`) AND gRPC status codes (`NotFound`, `InvalidArgument`, `AlreadyExists`).",
      "Support binary length-prefixed RPC framing (`[4-byte len][payload]`) + HTTP JSON endpoints in one process.",
    ],
    nonFunctionalRequirements: [
      "Include `proto/order/v1/order.proto` + `buf.yaml` reference showing safe v1->v2 evolution.",
      "Zero panics on truncated/malformed binary frames (verified with fuzz/unit test).",
    ],
    outOfScope: ["Compiling `protoc` plugins during `go test`."],
    followUps: [
      "How do ConnectRPC and `grpc-gateway` differ when serving browser JSON + backend gRPC from one Go server?",
      "Why is `int64` serialized as a string in Protobuf JSON (`protojson`)?",
    ],
    theoryUnlocked: [
      {
        question: "Why does `proto3` use explicit `optional` for scalar presence detection?",
        answer: "In proto3, default scalars (`0`, `\"\"`, `false`) are omitted on the wire; `optional` generates a pointer/presence bit so servers distinguish 'unset' from 'explicitly set to 0'.",
      },
    ],
    hints: [
      {
        level: 1,
        title: "Transport-Agnostic Core + Thin Adapters",
        content: "Keep business logic in `OrderService` with zero `http` or `grpc` imports; write two tiny mapper functions `toHTTPStatus(err)` and `toRPCCode(err)`.",
      },
    ],
    useChecklist: [
      "Transport-agnostic service core + error-code mappers",
      "`io.ReadFull` + max frame cap on binary RPC frames",
      "`reserved` tags/names in `.proto` evolution checklist",
    ],
    avoidChecklist: [
      "Reusing deleted protobuf field numbers",
      "Duplicating validation/business logic across HTTP and gRPC handlers",
    ],
    references: [
      { title: "Problem #22: gRPC Bidi Streaming", href: "/go-practice/grpc-bidi-streaming", kind: "Pattern" },
      { title: "Go Level 4: Binary Framing", href: "/golang/level-04-programs", kind: "Guide" },
    ],
  },
  {
    number: 34,
    slug: "k8s-operator-crd-envtest",
    track: "go",
    title: "Kubernetes Operator: CRD Lifecycle, Finalizer & Status Patch (`controller-runtime` Pattern)",
    tier: "Capstone",
    domain: "K8s & DevOps",
    difficulty: "Hard",
    timeboxMinutes: 70,
    topics: ["controller-runtime", "CRD", "Finalizers", "Status Subresource", "envtest"],
    summary:
      "Build a complete Kubernetes Operator lifecycle (Spec/Status separation, Generation predicate, Finalizer external cleanup, Status Conditions, and `controller-runtime` + `envtest` production code).",
    openingPrompt:
      "Implement a `WebApp` Operator reconciler managing desired replica/config convergence, `Conditions` (`Ready=True/False`) on the `.status` subresource without triggering infinite reconcile loops, and external-resource cleanup via a Finalizer.",
    generalConversation: [
      {
        question: "Why can updating `.status` at the end of `Reconcile()` cause an infinite reconcile loop?",
        answer: "Updating `.status` increments `metadata.resourceVersion`, which fires a Watch Update event! Fix it by attaching `predicate.GenerationChangedPredicate` (since `.status` changes do NOT increment `metadata.generation`)!",
      },
    ],
    functionalRequirements: [
      "Skip status-only no-op reconciles when `Generation == ObservedGeneration` and external state matches.",
      "Attach finalizer on create; on `DeletionTimestamp != nil`, clean up external dependency once, remove finalizer, and allow deletion.",
      "Update `Status.Conditions` + `ObservedGeneration` via separate status subresource update with conflict retry.",
    ],
    nonFunctionalRequirements: [
      "Local simulation tests verify: 1) create -> Ready, 2) status update does NOT infinite-loop, 3) delete runs finalizer cleanup exactly once.",
      "Includes copy-ready `controller-runtime` + `envtest` production file.",
    ],
    outOfScope: ["Running a live `kind` cluster inside `go test`."],
    followUps: [
      "Why must RBAC rules grant separate permissions for `webapps` AND `webapps/status` AND `webapps/finalizers`?",
      "How do `OwnerReferences` enable automatic garbage collection of child Deployments/Services?",
    ],
    theoryUnlocked: [
      {
        question: "Difference between `metadata.generation` and `metadata.resourceVersion` in Kubernetes?",
        answer: "`resourceVersion` changes on ANY write (spec, status, annotations, labels). `generation` increments ONLY when `.spec` changes—making `GenerationChangedPredicate` essential to stop status-update reconcile storms.",
      },
    ],
    hints: [
      {
        level: 1,
        title: "Use `controllerutil.ContainsFinalizer` Pattern",
        content: "If `DeletionTimestamp.IsZero()` and finalizer missing -> add finalizer and return. If deleting and finalizer present -> run `cleanupExternal()`, remove finalizer, update, return.",
      },
    ],
    useChecklist: [
      "`Generation` vs `ResourceVersion` separation",
      "Idempotent external cleanup before removing finalizer",
      "Separate `Status()` subresource patch + `ObservedGeneration`",
    ],
    avoidChecklist: [
      "Triggering reconciles on `.status` changes endlessly",
      "Deleting external resources after removing finalizer (orphans cloud resources on crash)",
    ],
    references: [
      { title: "Problem #25: Mini K8s Workqueue", href: "/go-practice/k8s-reconciler-workqueue", kind: "Pattern" },
      { title: "Flagship K8s Controller Blueprint", href: "/projects-blueprint", kind: "Architecture" },
    ],
  },
];
