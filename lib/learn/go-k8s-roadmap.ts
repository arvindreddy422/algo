export type AuditVerdict = "keep" | "accelerate" | "cut" | "split" | "narrow" | "add";

export type AuditRow = {
  area: string;
  currentApproach: string;
  verdict: AuditVerdict;
  verdictLabel: string;
  impact: string;
  fix: string;
  href?: string;
  linkLabel?: string;
};

export type RoundSpec = {
  round: string;
  title: string;
  duration: string;
  language: string;
  whatTheyTest: string[];
  passBar: string;
  href: string;
  linkLabel: string;
};

export type WeekTrack = {
  area: string;
  accent: "amber" | "cyan" | "sky" | "emerald" | "indigo" | "rose";
  target: string;
  topics: string[];
  drillsOrArtifacts?: string[];
  href: string;
  linkLabel: string;
};

export type WeekPlan = {
  id: string;
  weekNumber: number;
  title: string;
  theme: string;
  hours: string;
  tracks: WeekTrack[];
  exitGates: { id: string; text: string }[];
};

export type MonthPlan = {
  id: "month-1" | "month-2" | "month-3";
  label: string;
  weeksLabel: string;
  title: string;
  goal: string;
  targets: string[];
  weeks: WeekPlan[];
};

export type FlagshipOption = {
  name: string;
  fit: string;
  corePrimitives: string[];
  benchmarkTarget: string;
};

export type HldSystemCard = {
  num: number;
  name: string;
  focus: string;
  primitives: string;
  href: string;
};

export const sprintKpis = [
  { label: "Sprint Horizon", value: "12 Weeks", sub: "3 months · compressed from 24w" },
  { label: "Weekly Intensity", value: "22–26 hrs", sub: "2.5–3h weekdays · 9–11h weekends" },
  { label: "Target Interview Loop", value: "4 Rounds", sub: "2 YOE Product & Series B+ bar" },
  { label: "Portfolio Anchor", value: "1 Flagship", sub: "Go + K8s + Helm + k6 + -race" },
] as const;

export const auditRows: AuditRow[] = [
  {
    area: "DSA",
    currentApproach: "Python",
    verdict: "keep",
    verdictLabel: "Keep",
    impact: "Max speed in 45m rounds",
    fix: "Product interviews are language-agnostic for DSA. Writing in Python maximizes speed, readability, and edge-case accuracy under 45-minute pressure—do not switch DSA to Go.",
    href: "/python-dsa",
    linkLabel: "Python DSA Arsenal",
  },
  {
    area: "Go Practice",
    currentApproach: "LevelUpGo exercises",
    verdict: "accelerate",
    verdictLabel: "Keep & Accelerate",
    impact: "Real concurrency fluency",
    fix: "Move past basic syntax fast into Real-World Projects—especially the Concurrent Task Queue, In-Memory Cache (TTL/LRU), and Billing API (transactions, idempotency, rate limits).",
    href: "/go-concurrency-labs",
    linkLabel: "Go Concurrency Labs",
  },
  {
    area: "Go Video Course",
    currentApproach: "Coder's Gyan Golang Monolith Mastery (42+ hrs / $429)",
    verdict: "cut",
    verdictLabel: "Skip for 3-Mo Sprint",
    impact: "Saves 4–5 weeks",
    fix: "Assumes zero backend background and spends heavy time on REST basics, JWT auth, DTOs, and file uploads you already know from FastAPI. Watching 42+ hours burns a full month on a generic course clone.",
    href: "/golang",
    linkLabel: "Go Study Path",
  },
  {
    area: "LLD & Machine Coding",
    currentApproach: "Python only",
    verdict: "split",
    verdictLabel: "Split 50 / 50",
    impact: "Covers generalist + Go roles",
    fix: "Keep OOP LLD (Parking Lot, Splitwise) in Python for generalist SDE roles, and add Go concurrency machine coding (bounded worker pools, sharded caches, rate limiters, pub-sub brokers) for dedicated Go roles.",
    href: "/go-machine-coding",
    linkLabel: "Go Machine Coding",
  },
  {
    area: "Kubernetes",
    currentApproach: "General K8s + SRE admin",
    verdict: "narrow",
    verdictLabel: "Narrow to CKAD Scope",
    impact: "Cuts SRE rabbit holes",
    fix: "Skip deep SRE/cluster-admin topics (`kubeadm`, `etcd` internals). Focus strictly on application-level K8s: multi-stage distroless builds, Deployments, Services, Ingress, Probes, HPA, ConfigMaps/Secrets, graceful SIGTERM shutdown, NetworkPolicies, Helm, and `kubectl` debugging.",
    href: "/kubernetes",
    linkLabel: "Kubernetes (CKAD Scope)",
  },
  {
    area: "DB Internals, HLD & Outreach",
    currentApproach: "Deferred / Missing",
    verdict: "add",
    verdictLabel: "Add Immediately",
    impact: "Closes 2 YOE interview gaps",
    fix: "Add PostgreSQL concurrency/indexing, 8 core HLD architectures, 1 benchmarked Go + K8s flagship system from a blank editor, and direct Engineering Manager / Staff outreach starting Month 2–3.",
    href: "/internals",
    linkLabel: "Postgres Internals",
  },
];

export const interviewRounds: RoundSpec[] = [
  {
    round: "Round 1",
    title: "DSA & Problem Solving",
    duration: "45 min",
    language: "Python (Keep)",
    whatTheyTest: [
      "1–2 LeetCode Mediums across Arrays/Hashing, Sliding Window, Two Pointers, Binary Search, Trees, Graphs, Heaps, Intervals, Tries, and DP basics",
      "Pattern recognition speed, clean modular code, dry-running edge cases, and accurate Big-O time/space derivation",
    ],
    passBar: "120–140 total Mediums across Months 1–2; solving unfamiliar Mediums cleanly in 20–25 min.",
    href: "/python-dsa",
    linkLabel: "Practice Python DSA",
  },
  {
    round: "Round 2",
    title: "Go Internals & Concurrency",
    duration: "45–60 min",
    language: "Go strictly",
    whatTheyTest: [
      "Slice header & backing-array sharing, map buckets/growth, pointers & escape analysis (`-gcflags=\"-m\"`), implicit interfaces",
      "Goroutines, channel semantics, `select`, `context.Context` cancellation, leak prevention, `Mutex`/`RWMutex`/`WaitGroup`/`errgroup`, and `go test -race`",
    ],
    passBar: "Zero race conditions under `-race`, clean shutdown without leaked goroutines, idiomatic stdlib (`net/http`, `slog`, `pgx`).",
    href: "/go-concurrency-labs",
    linkLabel: "Run Concurrency Labs",
  },
  {
    round: "Round 3",
    title: "Backend / PostgreSQL + LLD or Machine Coding",
    duration: "60–90 min",
    language: "50% Python OOP · 50% Go Concurrency",
    whatTheyTest: [
      "PostgreSQL B-Tree indexing, `EXPLAIN ANALYZE`, MVCC, isolation anomalies, optimistic vs. pessimistic locking, `SELECT FOR UPDATE SKIP LOCKED`",
      "Timed 90-min build: Python OOP LLD (Parking Lot, Splitwise) OR Go concurrent system (Worker Pool, Sharded LRU/TTL Cache, Rate Limiter, Pub-Sub)",
    ],
    passBar: "Clean working implementation with tests/concurrency safety, transaction boundaries, and idempotency.",
    href: "/go-machine-coding",
    linkLabel: "Go & Python Coding Drills",
  },
  {
    round: "Round 4",
    title: "Introductory HLD & Flagship Deep Dive",
    duration: "45–60 min",
    language: "Architecture & Trade-offs",
    whatTheyTest: [
      "8 core HLD patterns (Rate Limiter, URL Shortener, Caching, Consistent Hashing, Queue/Notifications, Webhook Delivery, Idempotent Payments, Job Scheduler)",
      "Defending your benchmarked Go + K8s flagship: `pgx` pool sizing, buffered vs. unbuffered channels, `readiness` vs. `liveness` probes, HPA, and `k6` numbers",
    ],
    passBar: "Honest scale narrative, crisp bottleneck identification, and production trade-off fluency.",
    href: "/hld",
    linkLabel: "Study HLD Book",
  },
];

export const weeklySchedule = {
  totalHours: "22–26 hrs / week",
  blocks: [
    {
      day: "Weekdays (Mon–Fri)",
      duration: "2.5–3 hrs / day (12.5–15 hrs/wk)",
      split: [
        {
          label: "1 hr · DSA (Python)",
          detail: "2 timed Medium problems + pattern classification & complexity notes (never switch to Go).",
        },
        {
          label: "1.5–2 hrs · Go / K8s / Project",
          detail: "M1: LevelUpGo + internals + Postgres · M2: Flagship Go + K8s build · M3: Mocks + direct HM outreach.",
        },
      ],
    },
    {
      day: "Saturday",
      duration: "5–6 hrs · Deep Build Day",
      split: [
        {
          label: "Uninterrupted Engineering Block",
          detail: "Ship core Go services, `pgx` queries, Prometheus/OTel instrumentation, multi-stage distroless Docker + `kind`/Helm manifests, `k6` load tests, and README architecture diagrams.",
        },
      ],
    },
    {
      day: "Sunday",
      duration: "4–5 hrs · Design & Review",
      split: [
        {
          label: "90-min Timed Machine Coding / LLD Drill",
          detail: "Alternate Python OOP LLD (Parking Lot, Splitwise) and Go concurrency (Worker Pool, Sharded LRU/TTL, Rate Limiter, Pub-Sub).",
        },
        {
          label: "HLD / PostgreSQL Deep Dive + Mistake Log",
          detail: "1 HLD architecture + 1 Postgres internals topic + review & patch every failed DSA/Go/SQL question from the week.",
        },
      ],
    },
  ],
};

export const flagshipOptions: FlagshipOption[] = [
  {
    name: "Option A · High-Throughput Webhook / API Gateway",
    fit: "Best if targeting infra-leaning product startups & platform-adjacent Go backend teams (aligns with sentinel-gw).",
    corePrimitives: [
      "32-shard token-bucket rate limiter + `singleflight` bounded TTL cache",
      "Buffered-channel load shedder (`503`) + 3-state circuit breaker",
      "Postgres (`pgx`) delivery/tenant state + Redis counters + graceful `SIGTERM` drain",
    ],
    benchmarkTarget: "e.g., \"Sustained 4,500 req/s at p99 < 18ms on 2 vCPU with 0 dropped requests on SIGTERM rollout\"",
  },
  {
    name: "Option B · Distributed Job Scheduler & Worker Engine",
    fit: "Best if targeting core backend / SaaS workflow / fintech teams heavy on Postgres concurrency.",
    corePrimitives: [
      "Cron + delayed job enqueue with idempotency keys and exponential backoff retries",
      "Postgres `SELECT FOR UPDATE SKIP LOCKED` claim loop + Redis lease heartbeats",
      "Dead-letter queue, bounded worker pool, and graceful in-flight job completion on `SIGTERM`",
    ],
    benchmarkTarget: "e.g., \"Claimed & executed 1,800 jobs/s across 16 workers with zero duplicate executions under kill tests\"",
  },
  {
    name: "Option C · Concurrent Log / Event Ingestion Pipeline",
    fit: "Best if targeting observability, telemetry, fintech eventing, or high-write SaaS backends.",
    corePrimitives: [
      "Batching fan-in/fan-out ingestion pipeline with bounded ring buffers & backpressure",
      "Redis stream/buffer + `pgx.CopyFrom` batched Postgres writes",
      "Dead-letter fallback, Prometheus ingestion lag gauges, and `pprof` allocation tuning",
    ],
    benchmarkTarget: "e.g., \"Ingested 25k events/s at p99 < 22ms after pprof eliminated 65% of per-event heap allocations\"",
  },
];

export const flagshipRequirements = [
  "Built from a **blank editor** (no course boilerplate clones)",
  "**PostgreSQL (`pgx`) + Redis** with clean connection pooling and raw SQL",
  "**Prometheus `/metrics` + OpenTelemetry / `log/slog`** structured telemetry",
  "**Unit + concurrency tests** passing `go test -race ./...` in CI",
  "**`k6` load-test benchmarks** (steady, spike, fault) published in `README.md`",
  "**Tiny multi-stage `distroless` Docker image** (< 30 MB, non-root, exec-form `ENTRYPOINT`)",
  "**Local `kind` / `k3d` CKAD manifests**: `Deployment`, `Service`/Ingress, probes, `ConfigMap`/`Secret`, `HPA`, `NetworkPolicy`, and a **Helm chart**",
  "**Standout bonus**: Small `client-go` watcher or sidecar utility demonstrating real K8s ecosystem depth",
];

export const hldArchitectures: HldSystemCard[] = [
  { num: 1, name: "Distributed Rate Limiter", focus: "Token bucket / sliding window, Redis Lua atomicity, race conditions, fail-open vs. fail-closed", primitives: "Redis + local fallback", href: "/hld" },
  { num: 2, name: "URL Shortener", focus: "Base62 / Snowflake ID generation, read-heavy caching, 301 vs. 302 semantics, analytics async write", primitives: "Postgres + Redis + CDN", href: "/hld" },
  { num: 3, name: "Caching Strategies", focus: "Cache-aside vs. write-through, stampede prevention (`singleflight`), hot keys, TTL jitter, eviction", primitives: "Redis + singleflight", href: "/hld" },
  { num: 4, name: "Consistent Hashing", focus: "Virtual nodes (vnodes), minimal key movement on scale-out, rebalancing, bounded loads", primitives: "Hash ring + gossip/coord", href: "/hld" },
  { num: 5, name: "Distributed Queue & Notifications", focus: "At-least-once delivery, consumer groups, visibility timeouts, DLQs, fan-out isolation", primitives: "Kafka/SQS + workers", href: "/hld" },
  { num: 6, name: "Webhook Delivery System", focus: "Per-tenant isolation, noisy-neighbor queues, HMAC signing, exponential backoff, circuit breaking", primitives: "Queue + per-tenant limiters", href: "/hld" },
  { num: 7, name: "Idempotent Payment Service", focus: "Idempotency keys, double-entry ledger, outbox pattern, distributed state machines, reconciliation", primitives: "Postgres ACID + Outbox", href: "/hld" },
  { num: 8, name: "Distributed Job Scheduler", focus: "`SKIP LOCKED` vs. leader election, lease heartbeats, zombie worker detection, cron sharding", primitives: "Postgres + Redis leases", href: "/hld" },
];

export const months: MonthPlan[] = [
  {
    id: "month-1",
    label: "Month 1",
    weeksLabel: "Weeks 1–4",
    title: "Go Internals, Concurrency, DB Internals & Core DSA",
    goal: "Think idiomatically in Go (stop writing 'Python with Go syntax'), master PostgreSQL concurrency & indexing, and build pattern speed on 75–90 Python DSA Mediums.",
    targets: [
      "75–90 Python DSA Mediums",
      "LevelUpGo 3 Real-World Projects",
      "net/http + log/slog + pgx + SIGTERM",
      "Postgres B-Tree, EXPLAIN, MVCC & SKIP LOCKED",
    ],
    weeks: [
      {
        id: "w1",
        weekNumber: 1,
        title: "Go Memory Model, Slice/Map Internals & Postgres Indexing",
        theme: "Replace Python habits with Go runtime clarity and stop guessing why SQL queries are slow.",
        hours: "23–25 hrs",
        tracks: [
          {
            area: "DSA (Python · 1h/day)",
            accent: "amber",
            target: "20 Mediums",
            topics: [
              "Arrays & Hashing (frequency maps, prefix sums, top-k patterns)",
              "Two Pointers & Sliding Window (variable vs. fixed window templates)",
            ],
            drillsOrArtifacts: ["Solve 2 timed Mediums/day in Python; tag every miss by pattern"],
            href: "/python-dsa",
            linkLabel: "Python DSA Arsenal",
          },
          {
            area: "Go Core & Internals",
            accent: "cyan",
            target: "Syntax -> Runtime",
            topics: [
              "Slice header (`ptr, len, cap`), append reallocation & shared backing-array traps",
              "Map internals (`hmap`, buckets, load factor, why map values aren't addressable)",
              "Pointers, stack vs. heap escape analysis (`go build -gcflags=\"-m\"`), implicit interfaces, `errors.Is`/`errors.As`",
            ],
            drillsOrArtifacts: ["Finish LevelUpGo syntax fast; verify slice/escape behavior with small benchmarks"],
            href: "/golang",
            linkLabel: "Go Study Path",
          },
          {
            area: "PostgreSQL Internals",
            accent: "sky",
            target: "B-Tree & Plans",
            topics: [
              "B-Tree page structure, left-prefix rule for composite indexes `(a, b)`",
              "Covering indexes (`INCLUDE`), partial indexes, and sargable predicates",
              "Reading `EXPLAIN (ANALYZE, BUFFERS)`: Seq Scan vs. Index Scan vs. Index-Only Scan, shared hits vs. reads",
            ],
            drillsOrArtifacts: ["Seed 100k rows locally and inspect `EXPLAIN (ANALYZE, BUFFERS)` before/after index"],
            href: "/internals",
            linkLabel: "Postgres Internals",
          },
        ],
        exitGates: [
          { id: "w1-g1", text: "20 Python Mediums completed with clean pattern notes (Arrays/Hashing, Two Pointers, Sliding Window)" },
          { id: "w1-g2", text: "Can explain slice capacity sharing, map non-addressability, and `-gcflags=\"-m\"` escape output aloud" },
          { id: "w1-g3", text: "Can read an `EXPLAIN (ANALYZE, BUFFERS)` plan and fix a slow query using a composite/covering index" },
        ],
      },
      {
        id: "w2",
        weekNumber: 2,
        title: "Goroutines, Context Cancellation, Leaks & Postgres MVCC",
        theme: "Master Go's concurrency primitives and how Postgres serves concurrent readers without blocking writers.",
        hours: "23–25 hrs",
        tracks: [
          {
            area: "DSA (Python · 1h/day)",
            accent: "amber",
            target: "20 Mediums",
            topics: [
              "Monotonic Stacks & Queues",
              "Linked Lists (fast/slow pointers, in-place reversal, LRU cache mechanics)",
              "Binary Search (search space on answer, rotated arrays, lower/upper bounds)",
            ],
            drillsOrArtifacts: ["Target <= 25 min per Medium including dry-run edge cases"],
            href: "/",
            linkLabel: "DSA Dashboard",
          },
          {
            area: "Go Concurrency & Leaks",
            accent: "cyan",
            target: "GMP, Channels & Context",
            topics: [
              "Goroutines (2 KB growable stacks, GMP scheduler) vs. OS threads",
              "Unbuffered vs. buffered channels, `select` with `default` / timeouts, closed-channel semantics",
              "`context.WithCancel` / `WithTimeout`, preventing blocked-send goroutine leaks, `go test -race`",
            ],
            drillsOrArtifacts: ["Run the interactive simulations in Go Concurrency Labs + verify leak-free shutdown with `goleak` or runtime.NumGoroutine"],
            href: "/go-concurrency-labs",
            linkLabel: "Go Concurrency Labs",
          },
          {
            area: "PostgreSQL MVCC",
            accent: "sky",
            target: "Visibility & Isolation",
            topics: [
              "MVCC tuple headers (`xmin`, `xmax`), snapshots, dead tuples, and autovacuum/bloat",
              "Isolation levels: Read Committed vs. Repeatable Read vs. Serializable (lost update, write skew)",
            ],
            drillsOrArtifacts: ["Simulate concurrent transactions in two `psql` sessions to observe snapshot visibility"],
            href: "/internals",
            linkLabel: "Postgres Concurrency",
          },
        ],
        exitGates: [
          { id: "w2-g1", text: "20 more Python Mediums (40 cumulative) across Stacks, Linked Lists & Binary Search" },
          { id: "w2-g2", text: "Zero goroutine leaks in concurrent channel tests; all drills pass `go test -race ./...`" },
          { id: "w2-g3", text: "Can explain MVCC `xmin`/`xmax` and why Read Committed vs. Repeatable Read behaves differently under concurrent updates" },
        ],
      },
      {
        id: "w3",
        weekNumber: 3,
        title: "Sync Primitives, LevelUpGo Real-World Projects & Locking",
        theme: "Ship real concurrent Go primitives (Task Queue + TTL/LRU Cache) and master DB locking strategies.",
        hours: "24–26 hrs",
        tracks: [
          {
            area: "DSA (Python · 1h/day)",
            accent: "amber",
            target: "20 Mediums",
            topics: [
              "Trees (DFS traversals, BFS level-order, BST validation, LCA, path sums)",
              "Heaps / Priority Queues (Top-K, K-way merge, scheduling intervals)",
            ],
            drillsOrArtifacts: ["Write recursive + iterative BFS/DFS templates cleanly from scratch"],
            href: "/python-dsa",
            linkLabel: "Trees & Heaps Practice",
          },
          {
            area: "Sync & LevelUpGo Projects",
            accent: "cyan",
            target: "2 Real-World Projects",
            topics: [
              "`sync.Mutex`, `sync.RWMutex`, `sync.WaitGroup`, `sync.Once`, `golang.org/x/sync/errgroup`, `sync/atomic`",
              "LevelUpGo **Concurrent Task Queue** (bounded workers, graceful drain, retries)",
              "LevelUpGo **In-Memory Cache (TTL/LRU)** (sharded locking, background reaper stopped via `context`)",
            ],
            drillsOrArtifacts: ["Benchmark 1 global mutex vs. 32 shards with `go test -bench=. -benchmem -race`"],
            href: "/go-machine-coding",
            linkLabel: "Go Machine Coding",
          },
          {
            area: "Postgres Locking",
            accent: "sky",
            target: "Optimistic vs. Pessimistic",
            topics: [
              "Optimistic locking (`WHERE id = $1 AND version = $2`) vs. pessimistic (`SELECT ... FOR UPDATE`)",
              "Row-level vs. table-level locks, deadlock detection, and consistent lock ordering",
            ],
            drillsOrArtifacts: ["Compare retry throughput under contention for optimistic vs. `FOR UPDATE`"],
            href: "/postgresql-ops",
            linkLabel: "PG Ops & Locks",
          },
        ],
        exitGates: [
          { id: "w3-g1", text: "60 cumulative Python Mediums including Trees & Heaps" },
          { id: "w3-g2", text: "LevelUpGo Concurrent Task Queue & TTL/LRU Cache pass stress tests under `go test -race ./...`" },
          { id: "w3-g3", text: "Can pick and justify optimistic vs. pessimistic locking for a concrete race condition" },
        ],
      },
      {
        id: "w4",
        weekNumber: 4,
        title: "Framework-Free Go Backend, Billing API & SKIP LOCKED",
        theme: "Build clean production Go HTTP services with stdlib net/http, slog, pgx, transactions, and graceful shutdown.",
        hours: "24–26 hrs",
        tracks: [
          {
            area: "DSA (Python · 1h/day)",
            accent: "amber",
            target: "15–30 Mediums (75–90 total)",
            topics: [
              "Graphs: BFS/DFS, Connected Components, Bipartite, Dijkstra, Cycle Detection",
              "Review weak patterns from Weeks 1–3 in a timed 45-min mock set",
            ],
            drillsOrArtifacts: ["Cross 75–90 curated Mediums with <25 min average solve time"],
            href: "/",
            linkLabel: "DSA Review Queue",
          },
          {
            area: "Framework-Free Go HTTP + Billing API",
            accent: "cyan",
            target: "net/http + pgx + slog",
            topics: [
              "Stdlib `net/http` (`http.ServeMux` method routing, `ReadHeaderTimeout`, `WriteTimeout`, middleware chaining)",
              "Structured logging with `log/slog` (`request_id`, latency, status) & `signal.NotifyContext` graceful shutdown",
              "`pgx/v5` + `pgxpool` tuning (`MaxConns`, `MinConns`, `MaxConnLifetime`, raw SQL—skip heavy ORMs)",
              "LevelUpGo **Billing API**: ACID transactions, idempotency keys, and per-tenant rate limiting",
            ],
            drillsOrArtifacts: ["Verify `Ctrl+C` finishes an in-flight slow request (`200`) while rejecting new ones (`503`)"],
            href: "/interview/golang",
            linkLabel: "Go Interview Bank",
          },
          {
            area: "Postgres Queue & Idempotency",
            accent: "sky",
            target: "SKIP LOCKED",
            topics: [
              "`SELECT FOR UPDATE SKIP LOCKED` for multi-worker job claiming without head-of-line blocking",
              "Unique constraints + `ON CONFLICT` for safe idempotent retries in Billing API",
            ],
            drillsOrArtifacts: ["Run 4 concurrent worker goroutines claiming rows via `SKIP LOCKED` with zero duplicates"],
            href: "/interview/databases",
            linkLabel: "DB Interview Track",
          },
        ],
        exitGates: [
          { id: "w4-g1", text: "75–90 curated Python Mediums completed across all core Month 1 patterns" },
          { id: "w4-g2", text: "Billing API / framework-free HTTP service runs on `net/http` + `log/slog` + `pgxpool` with ACID transactions & idempotency" },
          { id: "w4-g3", text: "Graceful `SIGTERM` shutdown & `SELECT FOR UPDATE SKIP LOCKED` verified under concurrent requests" },
        ],
      },
    ],
  },
  {
    id: "month-2",
    label: "Month 2",
    weeksLabel: "Weeks 5–8",
    title: "Flagship Go + K8s System, 50/50 Machine Coding & Core HLD",
    goal: "Build undeniable proof of work from a blank editor (benchmarked with k6, packaged in distroless + K8s + Helm), drill 50/50 Python/Go machine coding, and master 8 core HLD architectures.",
    targets: [
      "1 Benchmarked Go + K8s Flagship Repo",
      "CKAD-Scope K8s + Helm + kind/k3d",
      "2x 90-min LLD/Machine Coding Drills/wk",
      "8 Core HLD Systems + 40–50 DSA Mediums",
    ],
    weeks: [
      {
        id: "w5",
        weekNumber: 5,
        title: "Flagship Core Engine + First HLD & 50/50 Coding Drills",
        theme: "Start your single flagship Go system from a blank editor with Postgres + Redis and concurrency tests.",
        hours: "24–26 hrs",
        tracks: [
          {
            area: "Flagship Build (Part 1)",
            accent: "emerald",
            target: "Core Go + DB + Redis",
            topics: [
              "Pick **one** flagship architecture (Gateway/Webhook, Distributed Job Scheduler, or Log Ingestion) and scaffold clean `cmd/` + `internal/` layout",
              "Implement core concurrency primitive (sharded limiter / `SKIP LOCKED` scheduler / batch pipeline) + `pgx` & Redis integration",
              "Write unit & concurrent integration tests passing `go test -race ./...`",
            ],
            drillsOrArtifacts: ["GitHub Actions CI running `go test -race ./...` green on every push"],
            href: "/projects-blueprint",
            linkLabel: "Flagship Blueprint",
          },
          {
            area: "50/50 Coding + Core HLD (#1–#2)",
            accent: "indigo",
            target: "2x 90m Drills + 2 HLD",
            topics: [
              "Drill 1 (Python OOP LLD · 90m): **Parking Lot** (strategies, pricing, clean extensibility)",
              "Drill 2 (Go Concurrency · 90m): **Bounded Worker Pool** (graceful shutdown, `errgroup`, backpressure)",
              "HLD #1 **Distributed Rate Limiter** & HLD #2 **URL Shortener**",
            ],
            drillsOrArtifacts: ["Practice explaining SOLID/strategy choices (Python) and channel sizing (Go) aloud"],
            href: "/machine-coding",
            linkLabel: "LLD & Machine Coding",
          },
          {
            area: "DSA (Python · 1h/day)",
            accent: "amber",
            target: "12 Mediums + 1 Mock",
            topics: [
              "Intervals (merge, insert, meeting rooms II, sweep-line)",
              "1 timed 45-min 2-problem mock block",
            ],
            href: "/python-dsa",
            linkLabel: "Intervals Practice",
          },
        ],
        exitGates: [
          { id: "w5-g1", text: "Flagship core engine handles Postgres + Redis concurrency cleanly under `go test -race ./...`" },
          { id: "w5-g2", text: "Completed both 90-min timed drills (Python Parking Lot + Go Worker Pool) & HLD #1–#2 notes" },
          { id: "w5-g3", text: "12 Interval/Scheduling Mediums + 1 timed 45-min mock finished" },
        ],
      },
      {
        id: "w6",
        weekNumber: 6,
        title: "Telemetry, pprof Tuning & Multi-Stage Distroless Container",
        theme: "Make your Go service observable and package it into a hardened <30 MB container.",
        hours: "24–26 hrs",
        tracks: [
          {
            area: "Flagship Build (Part 2)",
            accent: "emerald",
            target: "Metrics, OTel & Distroless",
            topics: [
              "Add Prometheus `/metrics` (RPS, p99 latency histograms, active gauges, error/429 counters) + OpenTelemetry / `log/slog` correlation",
              "Expose localhost-only `:9090` admin listener with `/debug/pprof/` and profile CPU/heap allocations",
              "Package into a **multi-stage distroless Dockerfile** (`CGO_ENABLED=0`, non-root, `@sha256` digest, exec-form `ENTRYPOINT`)",
            ],
            drillsOrArtifacts: ["Confirm container receives `SIGTERM` directly as PID 1 and exits `0` under Compose"],
            href: "/docker",
            linkLabel: "Docker Multi-Stage Guide",
          },
          {
            area: "50/50 Coding + Core HLD (#3–#4)",
            accent: "indigo",
            target: "2x 90m Drills + 2 HLD",
            topics: [
              "Drill 3 (Python OOP LLD · 90m): **Splitwise** (expense splits, balance simplification, clean domain model)",
              "Drill 4 (Go Concurrency · 90m): **Sharded TTL/LRU Cache** (32 shards, `singleflight` miss coalescing, `RWMutex`)",
              "HLD #3 **Caching Strategies** & HLD #4 **Consistent Hashing**",
            ],
            href: "/go-machine-coding",
            linkLabel: "Go Concurrency Drills",
          },
          {
            area: "DSA (Python · 1h/day)",
            accent: "amber",
            target: "12 Mediums + 1 Mock",
            topics: [
              "Tries (prefix trees, word search II patterns) & Topological Sort (Kahn's BFS, course schedule)",
              "1 timed 45-min mock block",
            ],
            href: "/python-dsa",
            linkLabel: "Tries & Topo Sort",
          },
        ],
        exitGates: [
          { id: "w6-g1", text: "Multi-stage distroless image (<30 MB, non-root) runs with Prometheus + OTel/slog telemetry" },
          { id: "w6-g2", text: "Completed Python Splitwise + Go Sharded TTL/LRU Cache drills & HLD #3–#4" },
          { id: "w6-g3", text: "12 Trie/Topo Sort Mediums + 1 timed 45-min mock finished" },
        ],
      },
      {
        id: "w7",
        weekNumber: 7,
        title: "Application-Level Kubernetes (CKAD Scope) on kind / k3d",
        theme: "Deploy and break-test your Go service on local Kubernetes with zero SRE cluster-admin bloat.",
        hours: "24–26 hrs",
        tracks: [
          {
            area: "CKAD-Scope K8s Deploy",
            accent: "cyan",
            target: "kind / k3d Manifests",
            topics: [
              "`Deployment` (`maxUnavailable: 0`, `maxSurge: 1`, `GOMEMLIMIT`, `requests`/`limits`), `Service` + `Ingress`/Gateway `HTTPRoute`",
              "`ConfigMap` / `Secret` injection (`envFrom` & `volumeMounts`), `startupProbe` / `readinessProbe` (`/readyz`) / `livenessProbe` (`/healthz`)",
              "Graceful `SIGTERM` drain (`preStop: sleep 5` + `terminationGracePeriodSeconds`), `HPA` (`autoscaling/v2`), `NetworkPolicy`",
              "`kubectl` debugging drills: `describe`, `logs --previous`, `endpointslices`, `port-forward`, `kubectl debug` (for distroless!)",
            ],
            drillsOrArtifacts: ["Intentionally break DB connection during rollout: verify Pod stays `0/1 Ready`, receives 0 traffic, and recovers via `rollout undo`"],
            href: "/kubernetes",
            linkLabel: "Kubernetes (Parts 1–8)",
          },
          {
            area: "50/50 Coding + Core HLD (#5–#6)",
            accent: "indigo",
            target: "2x 90m Drills + 2 HLD",
            topics: [
              "Drill 5 (Python OOP LLD · 90m): **Elevator System or Rate-Limited Logger**",
              "Drill 6 (Go Concurrency · 90m): **Sliding-Window / Token-Bucket Rate Limiter**",
              "HLD #5 **Distributed Queue & Notification System** & HLD #6 **Webhook Delivery System**",
            ],
            href: "/hld",
            linkLabel: "HLD Architectures",
          },
          {
            area: "DSA (Python · 1h/day)",
            accent: "amber",
            target: "12 Mediums + 1 Mock",
            topics: [
              "1D & 2D Dynamic Programming essentials (House Robber, Coin Change, LIS, Grid Paths, Knapsack)",
              "1 timed 45-min mock block",
            ],
            href: "/",
            linkLabel: "DP Practice",
          },
        ],
        exitGates: [
          { id: "w7-g1", text: "Flagship service runs on `kind`/`k3d` with probes, ConfigMaps/Secrets, HPA, NetworkPolicy & zero-5xx `SIGTERM` rollout" },
          { id: "w7-g2", text: "Completed Python LLD + Go Rate Limiter drills & HLD #5–#6" },
          { id: "w7-g3", text: "12 DP Mediums + 1 timed 45-min mock finished" },
        ],
      },
      {
        id: "w8",
        weekNumber: 8,
        title: "Helm Chart, k6 Benchmarks, client-go Bonus & Final HLD",
        theme: "Turn your flagship repo into undeniable quantitative proof of work ready for Week 9 outreach.",
        hours: "25–26 hrs",
        tracks: [
          {
            area: "Flagship Polish & Benchmarks",
            accent: "emerald",
            target: "Helm + k6 + README",
            topics: [
              "Package Kubernetes manifests into a clean **Helm chart** (`values.yaml` for dev/prod sizing)",
              "Run **`k6` load tests** (steady, 10x spike, upstream fault injection) and record exact RPS, p50/p95/p99 latency, and resource usage",
              "Publish architecture diagram + benchmark table + `make up` reproduction steps in `README.md`",
              "**Standout bonus:** Add a small **`client-go` watcher** (e.g., ConfigMap/Endpoints reload watcher) or **sidecar utility** to prove real K8s ecosystem depth",
            ],
            drillsOrArtifacts: ["Draft 35–40 target Series A–C startups & product companies using Go + K8s for Week 9 outreach"],
            href: "/projects-blueprint",
            linkLabel: "Benchmark & README Guide",
          },
          {
            area: "50/50 Coding + Core HLD (#7–#8)",
            accent: "indigo",
            target: "2x 90m Drills + 2 HLD",
            topics: [
              "Drill 7 (Python OOP LLD · 90m): **Snake & Ladder / In-Memory File System**",
              "Drill 8 (Go Concurrency · 90m): **Concurrent In-Memory Pub-Sub Broker** (topic channels, slow-subscriber drop/timeout)",
              "HLD #7 **Idempotent Payment Service** & HLD #8 **Distributed Job Scheduler**",
            ],
            href: "/lld",
            linkLabel: "LLD Study Book",
          },
          {
            area: "DSA (Python · 1h/day)",
            accent: "amber",
            target: "10–14 Mediums (40–50 M2 total)",
            topics: [
              "Mixed weak-topic sprint + 1 timed 45-min mock block",
            ],
            href: "/python-dsa",
            linkLabel: "Mixed Mock Sprint",
          },
        ],
        exitGates: [
          { id: "w8-g1", text: "Repo ships with green `go test -race` CI, Helm chart, architecture diagram, and reproducible `k6` numbers in `README.md`" },
          { id: "w8-g2", text: "All 8 Core HLD architectures and 8 timed 90-min Machine Coding/LLD drills completed" },
          { id: "w8-g3", text: "40–50 Month 2 DSA Mediums finished (~120–140 cumulative across Months 1–2)" },
        ],
      },
    ],
  },
  {
    id: "month-3",
    label: "Month 3",
    weeksLabel: "Weeks 9–12",
    title: "Resume Overhaul, Direct Outreach, Mock Drills & Calibration",
    goal: "Convert preparation into offers via a quantified resume rewrite, direct cold outreach to Engineering Managers & Staff Engineers, 2 weekly mock loops, and 48-hour gap patching.",
    targets: [
      "Week 9 Resume Rewrite",
      "Direct EM / Staff / Go Dev Outreach",
      "2 Timed Mocks / Week",
      "48-Hr Calibration Loop Patching",
    ],
    weeks: [
      {
        id: "w9",
        weekNumber: 9,
        title: "Resume Rewrite & First Wave of Direct Outreach",
        theme: "Strip out generic 'built REST APIs' lines and launch direct hiring-manager outreach.",
        hours: "22–25 hrs",
        tracks: [
          {
            area: "Resume Overhaul",
            accent: "rose",
            target: "1-Page High-Signal",
            topics: [
              "Reframe 2 YOE FastAPI/Docker experience around engineering trade-offs, latency reductions, concurrency, DB query optimization (`EXPLAIN`/indexing), and reliability",
              "Place your **benchmarked Go + K8s flagship system** directly under Work Experience with `k6` RPS/p99, `-race` CI, and Helm/K8s bullets",
              "Prepare your **honest scale narrative** (internal traffic was modest -> engineered & load-tested flagship to master concurrency, degradation & HPA)",
            ],
            href: "/projects-blueprint",
            linkLabel: "Quantify Project Bullets",
          },
          {
            area: "Direct Outreach (No Easy Apply)",
            accent: "emerald",
            target: "15+ Cold Messages",
            topics: [
              "Target Series A–C startups and mid-size product companies running Go + K8s (plus polyglot Python/Go backend teams)",
              "Message Engineering Managers, Staff Engineers, and Go developers directly with your architecture diagram + `k6` benchmark line",
            ],
            href: "/go-k8s-roadmap",
            linkLabel: "Use Outreach Template Below",
          },
          {
            area: "Mock Loop #1 & #2",
            accent: "indigo",
            target: "2 Mocks + Verbal Defense",
            topics: [
              "Mock 1: Timed 45-min Python DSA (2 unseen Mediums)",
              "Mock 2: Go Concurrency + System Design (explain buffered vs. unbuffered channels, `pgx` pool sizing, `readiness` vs. `liveness` thresholds aloud)",
            ],
            href: "/interview/golang",
            linkLabel: "Go Interview Q&A",
          },
        ],
        exitGates: [
          { id: "w9-g1", text: "1-page ATS-clean resume finalized (zero 'built REST APIs' fluff; quantified flagship prominent)" },
          { id: "w9-g2", text: "15+ tailored direct messages sent to EMs, Staff Engineers & Go devs with repo diagram + `k6` numbers" },
          { id: "w9-g3", text: "2 full timed mocks completed and logged in the weekly mistake tracker" },
        ],
      },
      {
        id: "w10",
        weekNumber: 10,
        title: "Outreach Wave 2 & Calibration Interviews (48-Hr Patching)",
        theme: "Use early recruiter screens and first 3–4 technical rounds to calibrate and fix weak spots within 48 hours.",
        hours: "22–25 hrs",
        tracks: [
          {
            area: "Pipeline Expansion",
            accent: "emerald",
            target: "20+ Messages + Referrals",
            topics: [
              "Send Wave 2 outreach across both Go-native and polyglot Python+Go product teams; follow up once on Week 9 threads",
              "Complete OAs and early recruiter/HM intro screens",
            ],
            href: "/interview/kubernetes",
            linkLabel: "K8s Interview Prep",
          },
          {
            area: "Calibration & 48-Hr Patching",
            accent: "rose",
            target: "Zero Repeat Misses",
            topics: [
              "Treat your first 3–4 interviews as calibration rounds",
              "Log every missed Go internal, SQL (`EXPLAIN`/`SKIP LOCKED`), or K8s probe/triage question and drill it within **48 hours**",
            ],
            href: "/interview/databases",
            linkLabel: "DB Interview Prep",
          },
          {
            area: "Weekly Mocks & DSA",
            accent: "amber",
            target: "2 Mocks + Daily DSA",
            topics: [
              "1 Python DSA timed mock + 1 Backend/DB + Machine Coding mock",
              "1 hr/day Python DSA speed maintenance on weak tags",
            ],
            href: "/go-machine-coding",
            linkLabel: "Timed Coding Drills",
          },
        ],
        exitGates: [
          { id: "w10-g1", text: "35+ cumulative direct outreaches + warm referrals active across Go & polyglot backend roles" },
          { id: "w10-g2", text: "Every missed question from live OAs/screens patched in notes + code within 48 hours" },
          { id: "w10-g3", text: "2 more timed mocks completed with measurable speed/clarity improvement" },
        ],
      },
      {
        id: "w11",
        weekNumber: 11,
        title: "Technical Deep-Dive Loops (Rounds 2–4 Execution)",
        theme: "Convert screens into final/HM rounds across Go internals, PostgreSQL/LLD, and HLD.",
        hours: "22–25 hrs",
        tracks: [
          {
            area: "Live Loop Execution",
            accent: "cyan",
            target: "Rounds 2–4",
            topics: [
              "Rehearse 5-min & 15-min whiteboard walkthroughs of your flagship Go + K8s architecture",
              "Drill sharp 60-second verbal answers on Go escape analysis, `RWMutex` vs. channels, MVCC bloat, `SKIP LOCKED`, `preStop` drain, and `HPA`",
            ],
            href: "/interview/golang",
            linkLabel: "Rapid Q&A Review",
          },
          {
            area: "Targeted Mocks & Outreach",
            accent: "indigo",
            target: "2 Mocks + 10 Outreaches",
            topics: [
              "Run 2 role-matched mocks mirroring upcoming company loops (e.g., Go concurrency coding or HLD)",
              "Keep 10 new outreaches/week flowing so pipeline stays full regardless of individual outcomes",
            ],
            href: "/hld",
            linkLabel: "HLD Review",
          },
        ],
        exitGates: [
          { id: "w11-g1", text: "Active Round 2–4 technical loops progressing with zero repeated calibration misses" },
          { id: "w11-g2", text: "Can defend every architectural choice and `k6` bottleneck in your flagship repo under Staff-level questioning" },
          { id: "w11-g3", text: "2 loop-specific mocks completed cleanly" },
        ],
      },
      {
        id: "w12",
        weekNumber: 12,
        title: "Final / HM Rounds, Behavioral Calibration & Offer Negotiation",
        theme: "Protect sharpness, close final loops, and evaluate total compensation & engineering growth.",
        hours: "20–22 hrs",
        tracks: [
          {
            area: "Final / HM Loops",
            accent: "rose",
            target: "Ownership & Trade-offs",
            topics: [
              "Polish 5 STAR stories from your 2 YOE work (production bugs, latency wins, schema fixes, cross-team ownership)",
              "Deliver the honest scale narrative calmly when contrasting internal work traffic with your load-tested Go + K8s system",
            ],
            href: "/interview/kubernetes",
            linkLabel: "Final Refresh",
          },
          {
            area: "Light Sharpness & Negotiation",
            accent: "emerald",
            target: "Close Offers",
            topics: [
              "Light daily warmup only (1 Python Medium/day) — protect sleep and clarity before final rounds",
              "Benchmark base, equity/ESOPs, bonus, Go/K8s engineering scope, and team mentorship before accepting",
            ],
            href: "/go-k8s-roadmap",
            linkLabel: "Filter Checklist",
          },
        ],
        exitGates: [
          { id: "w12-g1", text: "5 STAR stories + flagship trade-off walkthrough rehearsed aloud" },
          { id: "w12-g2", text: "Final/HM loops completed with strong feedback on Go, DB, and K8s readiness" },
          { id: "w12-g3", text: "Offer signed at a strong product company or Series B+ startup" },
        ],
      },
    ],
  },
];

export const resumePlaybook = {
  rewrites: [
    {
      bad: "Built REST APIs in FastAPI and deployed services using Docker.",
      good: "Engineered async FastAPI services backed by PostgreSQL; eliminated N+1 queries and added composite indexes to cut p95 endpoint latency from 420ms to 85ms, packaged in multi-stage non-root Docker images with graceful SIGTERM drain.",
    },
    {
      bad: "Created a Go project with Kubernetes for learning.",
      good: "Built a high-throughput Go Gateway / Scheduler (`pgx`, Redis, 32-shard limiter, Prometheus/OTel) passing `go test -race`; deployed on K8s via Helm with probes & HPA, sustaining 4,500 req/s at p99 < 18ms under k6 on 2 vCPU.",
    },
  ],
  scaleScript:
    "\"Our internal traffic at my current company was modest, so I deliberately built and load-tested [Flagship Project] from scratch in Go and Kubernetes to solve high-concurrency bottlenecks, graceful SIGTERM degradation, and HPA autoscaling firsthand.\"",
};

export const outreachPlaybook = {
  targets: [
    "Series A–C startups and mid-size product companies using Go + Kubernetes",
    "Polyglot backend teams (Python/Go) hiring strong 2 YOE backend engineers to ramp onto Go",
    "Recipients: Engineering Managers, Staff Engineers, and Senior Go Developers (avoid relying on LinkedIn Easy Apply)",
  ],
  coldMessageTemplate: `Hi [Name] — I saw [Company]'s backend stack uses Go and Kubernetes [mention specific engineering blog/job/product detail].

I have 2 YOE building Python/FastAPI + Docker + Postgres services, and over the last few months I built a benchmarked Go + K8s [Gateway / Job Scheduler] from scratch using net/http, pgx, Redis, Prometheus/OTel, and Helm:
• Architecture diagram & code: [GitHub Repo Link]
• Benchmark: Sustained [4,500 req/s at p99 < 18ms on 2 vCPU] under k6 with zero race conditions (\`go test -race\`) and zero-drop SIGTERM rollouts in kind.

If your team is open to a 2 YOE backend engineer who writes production-minded Go and Postgres, I'd love to share my resume or chat briefly.`,
};

export const unknownFilterMoves = [
  {
    title: "1. Quantify your Go project like production software",
    detail:
      "A repo with a clean architecture diagram, `go test -race` CI badge, Helm chart, and a `k6` result (\"sustained 4,500 req/s at p99 under 18ms on 2 vCPU\") signals far more seniority than a 40-hour course certificate.",
  },
  {
    title: "2. Apply to both Go-native and polyglot backend roles",
    detail:
      "Many strong product companies hire strong Python/backend engineers and let them ramp up on Go on the job—your 2 YOE in FastAPI + Docker gets you through the door, and your Go + K8s depth seals the offer.",
  },
  {
    title: "3. Keep an honest narrative on scale",
    detail:
      "Never fake traffic numbers from your current job. Own modest internal traffic openly and pivot immediately to the concurrency, SQL locking, and k6/HPA bottlenecks you engineered and measured yourself.",
  },
];
