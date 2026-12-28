import type { LearnLesson } from "./types";

export const goK8sRoadmapLesson: LearnLesson = {
  slug: "go-k8s-roadmap",
  eyebrow: "Start Here · 12-Week (3-Month) Intensive Sprint",
  title: "3-Month Go + Kubernetes + Backend Intensive Operating Map",
  subtitle:
    "Compressed from 24 weeks into a high-intensity 12-week sprint (22–26 hrs/week) for 2 YOE backend engineers targeting Product Companies & Series B+ Startups: Python DSA, Go internals & concurrency, 50/50 Python OOP + Go machine coding, PostgreSQL internals, core HLD, 1 benchmarked Go + K8s system, CKAD-scope Kubernetes, and direct outreach.",
  accent: "emerald",
  readTime: "15 min read",
  objectives: [
    "Prepare strictly for the **4 rounds** product companies & Series B+ startups run at 2 YOE: **(1) DSA (Python)**, **(2) Go internals & concurrency**, **(3) Backend/PostgreSQL + 50/50 LLD or machine coding**, and **(4) Core HLD**.",
    "Run the **22–26 hr/week** intensive cadence (`2.5–3h` weekdays + `5–6h` Saturday Deep Build + `4–5h` Sunday Design & Review) and **clear every week's Exit Gate before advancing**.",
    "Ship **1 benchmarked Go + K8s flagship system** (with `go test -race`, Helm chart, and `k6` numbers) and beat the unknown-company filter via direct Engineering Manager / Staff Engineer outreach.",
  ],
  next: { href: "/go-concurrency-labs", label: "Day 1: Go Concurrency Simulations" },
  relatedLinks: [
    { href: "/python-dsa", label: "Python DSA Arsenal (Round 1)" },
    { href: "/go-concurrency-labs", label: "Go Concurrency Simulations (Round 2)" },
    { href: "/go-machine-coding", label: "Go Machine Coding (50% Coding Drill)" },
    { href: "/machine-coding", label: "Python OOP LLD Ladder (50% Coding Drill)" },
    { href: "/internals", label: "PostgreSQL Internals (MVCC & Indexes)" },
    { href: "/hld", label: "Core HLD Architectures" },
    { href: "/kubernetes", label: "Kubernetes (CKAD App-Level Scope)" },
    { href: "/projects-blueprint", label: "Flagship Go + K8s System Blueprint" },
  ],
  sections: [
    {
      id: "plan-audit",
      title: "6-Month -> 3-Month Compression Audit (Keep, Cut & Add)",
      summary: "Why the 24-week generalist plan is compressed to a focused 12-week backend sprint—cutting video bloat and deep SRE admin while adding DB internals, HLD, and outreach.",
      blocks: [
        {
          type: "callout",
          tone: "rule",
          title: "Why Compress 6 Months into 3 Months?",
          text: "With 2 YOE in Python/FastAPI/Docker, you already know REST basics, JWT auth, DTOs, and containers. Spending 6 months on 42-hour beginner courses, dual projects, or deep cluster-admin internals wastes interview momentum. This 12-week sprint focuses 100% on what 2 YOE Go/backend loops test.",
        },
        {
          type: "table",
          caption: "Plan Audit: Keep, Cut, Narrow & Add",
          headers: ["Area", "Previous Approach", "3-Month Sprint Verdict & Fix"],
          rows: [
            ["**DSA**", "Python", "**Keep.** Product interviews are language-agnostic for DSA. Python maximizes speed and accuracy under 45-minute pressure—do **not** switch DSA to Go."],
            ["**Go Practice**", "LevelUpGo exercises", "**Keep & Accelerate.** Move past syntax quickly into Real-World Projects—especially Concurrent Task Queue, In-Memory Cache (TTL/LRU), and Billing API (transactions, idempotency, rate limits) + [Go Concurrency Labs](/go-concurrency-labs)."],
            ["**Go Video Course**", "Coder's Gyan Golang Monolith Mastery (42+ hrs / $429)", "**Cut / Skip.** Assumes zero prior backend experience and spends weeks on REST/JWT/DTOs/file uploads you already know from FastAPI. Watching 42 hours burns 4–5 weeks and leaves a generic course clone."],
            ["**LLD & Machine Coding**", "Python only", "**Split 50/50.** Keep OOP LLD (Parking Lot, Splitwise) in [Python](/machine-coding) for generalist SDE roles, and add Go concurrency machine coding (worker pools, thread-safe caches, rate limiters, pub-sub brokers) in [Go Machine Coding](/go-machine-coding)."],
            ["**Kubernetes**", "General K8s + SRE admin", "**Narrow to CKAD / App Scope.** Skip deep SRE/cluster-admin (`kubeadm`, `etcd` internals). Focus strictly on [Kubernetes Parts 1–8](/kubernetes): multi-stage distroless builds, Deployments, Services, Ingress/Gateway, Probes, HPA, ConfigMaps/Secrets, NetworkPolicies, Helm, graceful `SIGTERM` shutdown, and `kubectl` debugging."],
            ["**Missing Depth**", "Deferred or light", "**Add Immediately.** Study [PostgreSQL Internals](/internals) (B-Tree, `EXPLAIN ANALYZE`, MVCC, `SKIP LOCKED`), 8 [Core HLD](/hld) architectures, **1** benchmarked Go + K8s flagship system, and direct HM outreach starting Month 2/3."],
          ],
        },
      ],
    },
    {
      id: "day-1-order",
      title: "Where to Start Today (App Page-by-Page Execution Order)",
      summary: "Open these pages in sequence so every hour maps cleanly to the 4 interview rounds.",
      blocks: [
        {
          type: "table",
          caption: "Exact Page-by-Page Execution Order Inside This App (Weeks 1–12)",
          headers: ["Phase", "Open These Pages", "What to Execute"],
          rows: [
            ["**Month 1 · Weeks 1–4**", "[DSA Dashboard](/) + [Python DSA Arsenal](/python-dsa)", "Solve 75–90 curated Mediums in Python (Arrays/Hashing, Sliding Window, Two Pointers, Trees, Graphs, Binary Search, Heaps)—pattern recognition first."],
            ["**Month 1 · Weeks 1–4**", "[Go Study Path](/golang) + [Go Concurrency Labs](/go-concurrency-labs)", "Finish LevelUpGo concurrency track + slice/map internals, escape analysis, `context.Context`, leak prevention, `sync`/`errgroup`, `net/http` + `log/slog` + `pgx`, and `go test -race`."],
            ["**Month 1 · Weeks 1–4**", "[Postgres Internals](/internals) + [PG Ops Guide](/postgresql-ops)", "Master B-Tree indexing, `EXPLAIN ANALYZE`, MVCC, isolation levels, optimistic vs. pessimistic locking, and `SELECT FOR UPDATE SKIP LOCKED`."],
            ["**Month 2 · Weeks 5–8**", "[Projects Blueprint](/projects-blueprint) (`sentinel-gw` or Job Scheduler) + [Docker Guide](/docker)", "Ship **1** benchmarked Go + K8s flagship system from a blank editor (Postgres + Redis + Prometheus/OTel + `-race` tests + `k6` benchmarks + multi-stage distroless image)."],
            ["**Month 2 · Weeks 5–8**", "[Kubernetes Guide](/kubernetes) (Parts 1–8 CKAD Scope) + [K8s Interviews](/interview/kubernetes)", "Deploy flagship Go service on `kind`/`k3d` with Deployment, Probes, ConfigMaps/Secrets, HPA, NetworkPolicies, Helm chart, and optional `client-go` watcher/sidecar bonus."],
            ["**Month 2 · Weeks 5–8**", "[Machine Coding](/machine-coding) + [Go Machine Coding](/go-machine-coding) + [HLD Book](/hld)", "Run 2x 90-min drills/week (50/50 Python OOP LLD & Go concurrency), study 8 Core HLD architectures, and complete 40–50 targeted Mediums (DP, Tries, Topo Sort, Intervals)."],
            ["**Month 3 · Weeks 9–12**", "[Go Interview Bank](/interview/golang) + [DB Interviews](/interview/databases) + [K8s Interviews](/interview/kubernetes)", "Week 9 resume overhaul -> aggressive direct outreach to Series A–C EMs/Staff Engineers -> 2 timed mocks/week -> 48-hour weak-spot patching from live loops."],
          ],
        },
      ],
    },
    {
      id: "weekly-rhythm",
      title: "Intensive Weekly Schedule (22–26 Hours / Week)",
      summary: "High-tempo weekly cadence balancing daily DSA speed, deep Go/K8s engineering, and Sunday design/review drills.",
      blocks: [
        {
          type: "table",
          caption: "Weekly Time Allocation (22–26 Hours / Week)",
          headers: ["Block", "Allocation", "Focus"],
          rows: [
            ["**Weekday Morning / Night** (`Mon–Fri`)", "1 hr / day (`5 hrs/wk`) · **DSA (Python)**", "2 timed Medium problems + pattern review"],
            ["**Weekday Morning / Night** (`Mon–Fri`)", "1.5–2 hrs / day (`8–10 hrs/wk`) · **Go / K8s / Project**", "**Month 1:** LevelUpGo & internals; **Month 2:** Flagship system & K8s; **Month 3:** Mocks & direct outreach"],
            ["**Saturday**", "5–6 hrs · **Deep Build Day**", "Flagship Go + K8s implementation, `k6` load testing, Helm/K8s manifests, and `README.md` architecture docs"],
            ["**Sunday**", "4–5 hrs · **Design & Review**", "1 timed 90-min Machine Coding/LLD drill (alternating Python OOP & Go concurrency), 1 HLD/DB deep dive, and weekly mistake log"],
          ],
        },
      ],
    },
    {
      id: "month-1",
      title: "Month 1: Go Internals, Concurrency, DB Internals & Core DSA (Weeks 1–4)",
      summary: "Goal: Think idiomatically in Go, stop writing 'Python with Go syntax', lock in PostgreSQL concurrency internals, and build pattern fluency on 75–90 DSA Mediums.",
      blocks: [
        {
          type: "table",
          caption: "Weeks 1–4 Intensive Execution Table",
          headers: ["Week", "DSA (Python · 1h/day)", "Go Core, Internals & Backend", "PostgreSQL Internals", "Exit Gate (Done When)"],
          rows: [
            ["**Week 1**", "20 Mediums: Arrays, Hashing, Two Pointers, Sliding Window", "Slice backing arrays, map internals, pointers & escape analysis (`-gcflags=\"-m\"`), implicit interfaces, `errors.Is/As`", "B-Tree index mechanics, composite index column order, covering indexes (`INCLUDE`), `EXPLAIN (ANALYZE, BUFFERS)`", "Can explain slice capacity sharing/reallocation and read `EXPLAIN ANALYZE` Seq Scan vs. Index Only Scan cold"],
            ["**Week 2**", "20 Mediums: Stacks, Queues, Linked Lists, Binary Search", "LevelUpGo concurrency start + [Go Concurrency Labs](/go-concurrency-labs): goroutines, channels, `select`, `context.Context` cancellation, leak prevention", "MVCC tuple visibility (`xmin`/`xmax`), vacuum/bloat, Read Committed vs. Repeatable Read vs. Serializable", "Zero goroutine leaks in unit tests; can trace why Repeatable Read prevents non-repeatable reads in Postgres"],
            ["**Week 3**", "20 Mediums: Trees (DFS/BFS, BST, LCA) + Heaps", "`sync.Mutex`, `RWMutex`, `WaitGroup`, `errgroup`, `sync/atomic`, `go test -race`; LevelUpGo **In-Memory Cache (TTL/LRU)** & **Concurrent Task Queue**", "Optimistic locking (`version` column) vs. pessimistic locking (`SELECT ... FOR UPDATE`), deadlocks & lock ordering", "TTL/LRU cache & Task Queue pass stress tests under `go test -race ./...` with clean benchmarks"],
            ["**Week 4**", "15–30 Mediums: Graphs (BFS/DFS, Connected Components, Shortest Path) — hit 75–90 total", "Framework-free Go HTTP (`net/http`, `log/slog`, `pgx` pool tuning + raw SQL, graceful `SIGTERM` shutdown) + LevelUpGo **Billing API** (txns, idempotency, rate limit)", "Queue workers in SQL with `SELECT FOR UPDATE SKIP LOCKED` + idempotency keys under concurrent retries", "Billing/HTTP service runs cleanly with `pgxpool`, structured `slog` logs, `SKIP LOCKED`, and zero-drop `SIGTERM` drain"],
          ],
        },
      ],
    },
    {
      id: "month-2",
      title: "Month 2: Flagship Go + K8s Project, Machine Coding & Core HLD (Weeks 5–8)",
      summary: "Goal: Ship 1 benchmarked Go + K8s system from a blank editor, master CKAD-scope Kubernetes, alternate 50/50 Python/Go timed drills, and cover 8 core HLD systems.",
      blocks: [
        {
          type: "callout",
          tone: "tip",
          title: "Pick ONE Flagship Go + K8s System (Blank Editor -> Benchmarked Production Repo)",
          text: "Do **not** split attention across multiple half-finished repos. Pick one high-concurrency system—such as a **High-Throughput Webhook / API Gateway with Token-Bucket Rate Limiting** (like [sentinel-gw](/projects-blueprint)), a **Distributed Job Scheduler** (`SKIP LOCKED` + worker heartbeats), or a **Concurrent Log/Event Ingestion Service**—and ship it end-to-end with Postgres + Redis, Prometheus/OTel, `-race` tests, `k6` benchmarks, and Helm/K8s manifests.",
        },
        {
          type: "table",
          caption: "Weeks 5–8 Intensive Execution Table",
          headers: ["Week", "Flagship Go + K8s Build", "Machine Coding (50/50) & HLD", "DSA (Python · 40–50 Mediums)", "Exit Gate (Done When)"],
          rows: [
            ["**Week 5**", "Core Go engine from blank editor: bounded concurrency/worker pool or sharded token-bucket limiter + Postgres (`pgx`) & Redis integration + `-race` unit/integration tests", "**Drills:** 1 Python OOP LLD (Parking Lot) + 1 Go concurrency (Bounded Worker Pool). **HLD #1–2:** Rate Limiter & URL Shortener", "12 Mediums (Intervals, Heap scheduling) + 1 timed 45-min mock block", "Core engine handles concurrent requests cleanly under `go test -race ./...`; both 90-min drills solved cleanly"],
            ["**Week 6**", "Observability & packaging: Prometheus `/metrics` (RPS, p99 histograms, errors), `log/slog` / OTel traces, `pprof`, multi-stage **distroless** Dockerfile ([Docker Guide](/docker))", "**Drills:** 1 Python OOP LLD (Splitwise) + 1 Go concurrency (Sharded TTL/LRU Cache). **HLD #3–4:** Caching Strategies & Consistent Hashing", "12 Mediums (Tries, Topological Sort) + 1 timed 45-min mock block", "Multi-stage distroless image is <30 MB, non-root, and exposes Prometheus + OTel telemetry cleanly"],
            ["**Week 7**", "**Application K8s (`kind`/`k3d`)**: Deploy with `Deployment` (`maxUnavailable: 0`), `Service`/Ingress, `startup`/`readiness`/`liveness` probes, `ConfigMaps`/`Secrets`, `preStop` `SIGTERM` drain, `HPA`, `NetworkPolicies`", "**Drills:** 1 Python OOP LLD (Elevator/Rate-Limited Logger) + 1 Go concurrency (Sliding-Window Rate Limiter). **HLD #5–6:** Distributed Queue/Notification System & Webhook Delivery", "12 Mediums (1D/2D DP essentials) + 1 timed 45-min mock block", "Broken DB readiness test drains traffic cleanly with zero restarts; HPA scales Pods under load"],
            ["**Week 8**", "Package as a **Helm chart**, run steady/spike/fault **`k6` benchmarks**, document numbers + architecture diagram in `README.md`. *Bonus:* small `client-go` watcher or sidecar utility", "**Drills:** 1 Python OOP LLD + 1 Go concurrency (In-Memory Pub-Sub Broker). **HLD #7–8:** Idempotent Payment Service & Distributed Job Scheduler", "10–14 Mediums (mixed weak patterns) + 1 timed 45-min mock block", "Repo has green `go test -race` CI, Helm chart, architecture diagram, and reproducible `k6` numbers (e.g., RPS + p99 on 2 vCPU)"],
          ],
        },
      ],
    },
    {
      id: "month-3",
      title: "Month 3: Interview Execution, Resume Overhaul & Outreach (Weeks 9–12)",
      summary: "Goal: Convert preparation into offers via a quantified resume overhaul, direct Engineering Manager/Staff outreach, 2 weekly mock loops, and 48-hour gap patching.",
      blocks: [
        {
          type: "table",
          caption: "Weeks 9–12 Execution & Conversion Table",
          headers: ["Week", "Resume & Direct Outreach", "Mocks & Calibration", "Targeted Study & Patching", "Exit Gate (Done When)"],
          rows: [
            ["**Week 9**", "**Resume Overhaul:** Strip generic 'built REST APIs'; reframe 2 YOE FastAPI/Docker around trade-offs, latency, concurrency, SQL optimization & reliability. Place benchmarked Go + K8s flagship directly under Experience", "**2 Mocks:** 1 timed Python DSA + 1 Go Concurrency/System Design. Practice explaining channel buffering, `pgx` pool sizing & probe thresholds aloud", "Build target list of 35–40 Series A–C startups & mid-size product firms using Go + K8s (plus polyglot Python+Go teams)", "1-page ATS-clean resume complete; 15 direct cold messages sent to EMs, Staff Engineers & Go devs with repo diagram + `k6` stats"],
            ["**Week 10**", "Send next 20 tailored cold messages + warm referral asks; follow up on Week 9 outreach; apply to both Go-native and polyglot backend roles", "**2 Mocks** + early recruiter/OA screens. Treat first 3–4 live interviews as calibration rounds", "**48-Hour Gap Patching:** Log every missed Go internal, SQL (`EXPLAIN`/`SKIP LOCKED`), or K8s probe/triage question and drill it within 48 hrs", "Active screening pipeline across 5+ companies; zero repeated mistakes from Week 9 mistake log"],
            ["**Week 11**", "Maintain 10 targeted direct outreaches/week while prioritizing live Round 2–3 technical loops", "Live **Go Internals/Concurrency** + **Backend/DB + LLD** + **Intro HLD** loops; run 1 targeted mock per upcoming round type", "Review [Go Interview Bank](/interview/golang), [DB Interviews](/interview/databases), and [K8s Interviews](/interview/kubernetes) for sharp 60-second verbal answers", "Advancing cleanly into onsite/final loops; able to defend every trade-off in your flagship repo under Staff-level follow-ups"],
            ["**Week 12**", "Final/HM loops, compensation research & offer negotiation across Go, polyglot backend, and platform-leaning SWE roles", "Light daily DSA warmup (1 Medium/day) to stay sharp without burning out before final rounds", "Prepare 5 STAR stories (incidents, trade-offs, ownership) + honest scale narrative contrasting internal traffic vs. `k6` benchmarked design", "Signed offer at a strong product company or Series B+ startup"],
          ],
        },
      ],
    },
    {
      id: "beating-unknown-filter",
      title: "4 Interview Rounds & Beating the 'Unknown Company' Filter",
      summary: "Exact round calibration at 2 YOE and three concrete moves that overcome lack of big-name resume prestige.",
      blocks: [
        {
          type: "ol",
          items: [
            "**Round 1 — DSA (Python):** 1–2 Mediums in 45 minutes. Speed, clean edge cases, and clear complexity analysis win; language choice doesn't hurt you.",
            "**Round 2 — Go Internals & Concurrency:** Slices/maps/escape analysis, `context` cancellation, leak-free worker pools/caches/rate limiters, `sync` primitives, and `go test -race`.",
            "**Round 3 — Backend / PostgreSQL + 50/50 LLD or Machine Coding:** Raw SQL/transactions/`EXPLAIN ANALYZE`/`SKIP LOCKED` paired with either Python OOP LLD (Parking Lot/Splitwise) or Go concurrent machine coding.",
            "**Round 4 — Introductory HLD + Flagship Deep Dive:** Core distributed building blocks (rate limiter, queues, caching, idempotency) plus walking through your Go + K8s system's bottlenecks and probes.",
          ],
        },
        {
          type: "callout",
          tone: "rule",
          title: "3 Concrete Moves to Beat the 'Unknown Company' Filter",
          text: "Coming from an unrecognized company means recruiters cannot use brand prestige as a shortcut for competence. Close that gap fast:",
          items: [
            "**Quantify your Go project like production software:** A repo with a clean architecture diagram, `go test -race` CI badge, Helm chart, and a `k6` result (*\"sustained 4,500 req/s at p99 under 18ms on 2 vCPU\"*) signals far more seniority than a 40-hour course certificate.",
            "**Apply to both Go-native and polyglot backend roles:** Many strong product companies hire strong Python/backend engineers and let them ramp up on Go on the job—your 2 YOE in FastAPI + Docker gets you through the door, and your Go + K8s depth seals the offer.",
            "**Keep an honest narrative on scale:** Never fake traffic numbers from your current job. When asked about scale, say: *\"Our internal traffic was modest, so I deliberately built and load-tested [Flagship Project] to solve high-concurrency bottlenecks, graceful degradation, and K8s autoscaling firsthand.\"*",
          ],
        },
      ],
    },
  ],
};
