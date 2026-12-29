import type { InterviewDialogueTurn, PracticeProblem } from "./types";
import { goProblemsPart1 } from "./go-part1";
import { goProblemsPart2 } from "./go-part2";
import { goProblemsPart3 } from "./go-part3";

type GoEnrichment = {
  domain: string;
  verbalPitch?: string;
  theoryUnlocked: InterviewDialogueTurn[];
  buildChecklist?: string[];
};

const DEFAULT_GO_BUILD_CHECKLIST: string[] = [
  "Define structs, interfaces, and sentinel errors first",
  "Implement core logic with explicit bounds & ownership",
  "Wire `ctx.Done()`, panic recovery, and clean shutdown",
  "Write table-driven tests + `go test -race -count=20 ./...`",
  "Verify zero goroutine leaks & check `-benchmem` if hot path",
];

const GO_ENRICHMENTS: Record<string, GoEnrichment> = {
  "odd-even-goroutines": {
    domain: "Concurrency",
    theoryUnlocked: [
      {
        question: "How does Go's `hchan` handle an unbuffered channel send/receive?",
        answer: "An unbuffered channel performs a direct memory copy from sender's stack to receiver's `sudog` (or vice versa) and establishes a happens-before edge.",
      },
      {
        question: "How does GMP schedule parked vs runnable goroutines?",
        answer: "A parked G leaves its M/P immediately; when woken, it enters the P's `runnext`/local run queue without creating OS threads.",
      },
    ],
  },
  "resilient-http-client": {
    domain: "HTTP & APIs",
    theoryUnlocked: [
      {
        question: "Why must you drain `resp.Body` before `Close()` for HTTP/1.1 keep-alive?",
        answer: "`http.Transport` only returns the TCP connection to the idle pool after reading to `EOF` and closing; otherwise every call pays a new TCP/TLS handshake.",
      },
    ],
  },
  "graceful-http-server": {
    domain: "HTTP & APIs",
    theoryUnlocked: [
      {
        question: "Why does `srv.Shutdown` need a fresh `context.WithTimeout` instead of the cancelled signal context?",
        answer: "Once `SIGINT`/`SIGTERM` fires, the signal `ctx` is already cancelled—passing it to `Shutdown` aborts draining immediately!",
      },
    ],
  },
  "bounded-worker-pool": {
    domain: "Concurrency",
    theoryUnlocked: [
      {
        question: "Why must `wg.Add(1)` happen before `go func()`?",
        answer: "Calling `Add` inside the child goroutine races with `wg.Wait()`, which may observe `0` and return before workers start.",
      },
    ],
  },
  "fanout-fanin-pipeline": {
    domain: "Concurrency",
    theoryUnlocked: [
      {
        question: "How does `errgroup.WithContext` prevent sibling goroutines from leaking on first error?",
        answer: "The first non-nil error cancels the derived `ctx`; workers must select on `ctx.Done()` so channel sends don't hang forever.",
      },
    ],
  },
  "concurrent-web-crawler": {
    domain: "Concurrency",
    theoryUnlocked: [
      {
        question: "Why never hold a `sync.Mutex` while acquiring a semaphore or making network I/O?",
        answer: "Holding a lock across blocking I/O or channel ops serializes all goroutines and causes deadlocks when workers wait on each other.",
      },
    ],
  },
  "bounded-blocking-queue": {
    domain: "Concurrency",
    theoryUnlocked: [
      {
        question: "Why always wrap `cond.Wait()` in a `for` loop instead of `if`?",
        answer: "`Wait()` releases and reacquires the mutex; another goroutine may steal the item or spurious wakeups occur before your goroutine resumes.",
      },
    ],
  },
  "singleflight-coalescer": {
    domain: "Concurrency",
    theoryUnlocked: [
      {
        question: "What happens if the leader caller in `singleflight` cancels its `ctx` while 50 waiters share the call?",
        answer: "Detaching or isolating the upstream `ctx` prevents one cancelled caller from failing 49 active waiters—or cancel only when all waiters leave.",
      },
    ],
  },
  "ttl-cache-reaper": {
    domain: "HTTP & APIs",
    theoryUnlocked: [
      {
        question: "Why use `sync.Mutex` vs `sync.RWMutex` for an LRU cache?",
        answer: "`Get()` in an LRU mutates the doubly-linked list (moves node to front), which is a WRITE—so `RLock()` would be unsafe!",
      },
    ],
  },
  "concurrent-task-queue": {
    domain: "Concurrency",
    theoryUnlocked: [
      {
        question: "How does this in-memory queue translate to PostgreSQL in production?",
        answer: "Use `SELECT ... FROM jobs WHERE status='ready' ORDER BY run_at FOR UPDATE SKIP LOCKED LIMIT 1` inside a short lease transaction.",
      },
    ],
  },
  "billing-idempotency-api": {
    domain: "HTTP & APIs",
    theoryUnlocked: [
      {
        question: "Why store money as `int64` minor units and enforce idempotency via unique DB constraints?",
        answer: "Binary floats cannot represent `0.10` exactly, and DB `INSERT ... ON CONFLICT` makes check-then-act atomic across pods.",
      },
    ],
  },
  "sharded-rate-limiter": {
    domain: "Perf & Debugging",
    theoryUnlocked: [
      {
        question: "Why does sharding beat a single mutex, and how does `sync.Mutex` starvation mode work?",
        answer: "One mutex bounces a single cache line across cores. Sharding spreads keys across N independent locks. Starvation mode (>1ms wait) passes the lock FIFO to the queue head.",
      },
    ],
  },
  "circuit-breaker": {
    domain: "HTTP & APIs",
    theoryUnlocked: [
      {
        question: "Why track a `generation` counter in a Circuit Breaker?",
        answer: "Slow in-flight calls from a previous Closed/Half-Open epoch must not corrupt state after the breaker already transitioned.",
      },
    ],
  },
  "pubsub-broker-go": {
    domain: "gRPC & Streaming",
    theoryUnlocked: [
      {
        question: "What are the 3 Go channel panic rules?",
        answer: "Panic on: 1) sending to a closed channel, 2) closing a closed channel, 3) closing a nil channel. Only the single owner/writer closes.",
      },
    ],
  },
  "sharded-metrics-aggregator": {
    domain: "Perf & Debugging",
    theoryUnlocked: [
      {
        question: "What is false sharing on CPU cache lines, and how does double-buffering help?",
        answer: "Adjacent atomics on the same 64-byte cache line bounce between cores; padding or per-shard double-buffered slice swaps keep hot writes local.",
      },
    ],
  },
  "deadlock-free-ledger": {
    domain: "Concurrency",
    theoryUnlocked: [
      {
        question: "How does total lock ordering prevent Coffman's circular-wait condition?",
        answer: "Sorting account IDs (`if a < b { lock(a); lock(b) }`) guarantees a DAG of lock acquisitions—making cycles mathematically impossible.",
      },
    ],
  },
  "delayed-heap-scheduler": {
    domain: "Concurrency",
    theoryUnlocked: [
      {
        question: "Why is a `container/heap` + single `time.Timer` superior to spawning `time.AfterFunc` or polling?",
        answer: "One dispatcher goroutine + O(log N) heap avoids 100k sleeping timers/goroutines and wakes immediately with zero busy-wait CPU.",
      },
    ],
  },
  "mini-api-gateway": {
    domain: "HTTP & APIs",
    theoryUnlocked: [
      {
        question: "Why isolate `/metrics` and `/debug/pprof` on a separate private listener?",
        answer: "Exposing `pprof` publicly lets attackers trigger CPU profiles or dump heap/env secrets; bind admin routes to `127.0.0.1` or internal mesh only.",
      },
    ],
  },
};

const RAW_GO_PROBLEMS: PracticeProblem[] = [
  ...goProblemsPart1,
  ...goProblemsPart2,
  ...goProblemsPart3,
];

export const GO_PRACTICE_PROBLEMS: PracticeProblem[] = RAW_GO_PROBLEMS.map((p) => {
  const extra = GO_ENRICHMENTS[p.slug];
  return {
    ...p,
    domain: p.domain ?? extra?.domain ?? "Concurrency",
    verbalPitch:
      p.verbalPitch ??
      extra?.verbalPitch ??
      `I will bound concurrency, assign one clear close/lock owner, wire ctx.Done() into every blocking select/I/O call, and verify zero leaks under go test -race.`,
    theoryUnlocked: p.theoryUnlocked ?? extra?.theoryUnlocked,
    buildChecklist: p.buildChecklist ?? DEFAULT_GO_BUILD_CHECKLIST,
  };
});

export function getGoProblemBySlug(slug: string): PracticeProblem | null {
  return GO_PRACTICE_PROBLEMS.find((p) => p.slug === slug) ?? null;
}
