import { atcoderSheet } from "@/lib/cheatsheets/atcoder";
import { goSheet } from "@/lib/cheatsheets/go";
import { lldSheet } from "@/lib/cheatsheets/lld";
import { postgresqlSheet } from "@/lib/cheatsheets/postgresql";
import { pythonDsaSheet } from "@/lib/cheatsheets/python-dsa";
import { sqlSheet } from "@/lib/cheatsheets/sql";
import { systemDesignSheet } from "@/lib/cheatsheets/system-design";
import { cheatSheetToLesson } from "./fromCheatSheet";

export const goLesson = cheatSheetToLesson(goSheet, {
  slug: "go-guide",
  eyebrow: "Golang · Reference & Learning Material",
  title: "Go Syntax, Concurrency & Production Patterns",
  subtitle:
    "Crisp Go study guide from modules and slice headers to goroutines, channels, context cancellation, HTTP/SQL servers, and race-free testing.",
  accent: "sky",
  readTime: "16 min read",
  objectives: [
    "Avoid slice backing-array aliasing traps, nil-map panics, and string-rune indexing bugs.",
    "Write leak-free concurrent Go using `context.Context`, `select`, `sync.WaitGroup`, `errgroup`, and `go test -race`.",
    "Handle errors idiomatically with `%w` wrapping, `errors.Is`, and `errors.As`.",
    "Run production HTTP servers (`ReadHeaderTimeout`, graceful `Shutdown`) and bounded `database/sql` pools.",
  ],
  heroImage: {
    src: "/images/go/go-mental-model.jpg",
    alt: "Golang Backend Mental Model: Slices & Maps, GMP Goroutines, Interfaces & Errors, Production HTTP/SQL",
    caption: "Go mental model: slice `(ptr, len, cap)` headers, GMP goroutine scheduling, `%w` error wrapping, and graceful HTTP/SQL lifecycle.",
  },
  prev: { href: "/golang", label: "Go Study Path" },
  next: { href: "/interview/golang", label: "Go Interview Bank" },
  relatedLinks: [
    { href: "/golang", label: "Full Go Study Path" },
    { href: "/interview/golang", label: "Go Interview Bank" },
  ],
});

export const sqlLesson = cheatSheetToLesson(sqlSheet, {
  slug: "sql-guide",
  eyebrow: "PostgreSQL · SQL Learning Material",
  title: "PostgreSQL SQL: Execution Order to Query Tuning",
  subtitle:
    "Structured PostgreSQL SQL learning material covering logical execution order, sargable index predicates, joins & anti-joins, CTEs, window frames, JSONB, bulk writes, locks, and EXPLAIN (ANALYZE, BUFFERS).",
  accent: "sky",
  readTime: "22 min read",
  objectives: [
    "Understand PostgreSQL logical query order (`FROM -> WHERE -> GROUP BY -> HAVING -> WINDOW -> SELECT -> ORDER BY -> LIMIT`).",
    "Write index-friendly (sargable) predicates and avoid `NULL` / `NOT IN` / `LEFT JOIN WHERE` silent bugs.",
    "Master `DISTINCT ON`, `LATERAL`, `FILTER (WHERE ...)`, window frames (`ROWS BETWEEN`), and keyset pagination.",
    "Read `EXPLAIN (ANALYZE, BUFFERS)` and use `ON CONFLICT` / `SKIP LOCKED` safely under concurrency.",
  ],
  heroImage: {
    src: "/images/db/sql-execution-order.jpg",
    alt: "SQL Logical Execution Order and Sargable vs Non-Sargable Predicates",
    caption: "PostgreSQL execution pipeline (`FROM` through `LIMIT`) and index-friendly sargable predicates vs. silent traps.",
  },
  prev: { href: "/databases", label: "DB Roadmap" },
  next: { href: "/postgresql-ops", label: "Next: PostgreSQL Ops Guide" },
  relatedLinks: [
    { href: "/databases", label: "DB Roadmap" },
    { href: "/internals", label: "Postgres Internals Book" },
    { href: "/interview/databases", label: "Postgres Interview Track" },
  ],
});

export const postgresqlLesson = cheatSheetToLesson(postgresqlSheet, {
  slug: "postgresql-ops",
  eyebrow: "PostgreSQL 14–19 · Operations Learning Material",
  title: "PostgreSQL Internals, psql & Production Operations",
  subtitle:
    "Deep PostgreSQL study guide spanning `psql` workflows, MVCC/VACUUM, B-tree/GIN/BRIN indexes, WAL/checkpoints, replication, PITR backups, live `pg_stat_activity` triage, and SQLSTATE codes.",
  accent: "indigo",
  readTime: "30 min read",
  objectives: [
    "Navigate databases quickly in `psql`, load bulk CSVs with `\\copy`, and inspect query plans & buffer hits.",
    "Tune autovacuum, prevent transaction ID wraparound, and spot index/table bloat.",
    "Configure WAL archiving, streaming replication, PgBouncer pooling, and zero-downtime `CONCURRENTLY` / `NOT VALID` changes.",
    "Triage lock waits, blocking PIDs, replication lag, and common `SQLSTATE` errors under pressure.",
  ],
  heroImage: {
    src: "/images/db/pg-architecture-flow.jpg",
    alt: "Inside PostgreSQL: Query to Disk Architecture Flow",
    caption: "PostgreSQL engine flow: Client -> PgBouncer -> Query Planner & Indexes -> Shared Buffers -> WAL & 8 KB Heap Pages + Autovacuum.",
  },
  prev: { href: "/sql-guide", label: "Prev: PostgreSQL SQL Guide" },
  next: { href: "/internals", label: "Postgres Internals Book" },
  relatedLinks: [
    { href: "/databases", label: "DB Roadmap" },
    { href: "/sql-guide", label: "PostgreSQL SQL Guide" },
    { href: "/internals", label: "Postgres Internals Book" },
  ],
});

export const lldLesson = cheatSheetToLesson(lldSheet, {
  slug: "lld-guide",
  eyebrow: "Object-Oriented Design · Learning Material",
  title: "Python LLD & Machine Coding Patterns",
  subtitle:
    "Crisp daily revision material in Python: the 7-move round playbook, OOP relationships, SOLID principles, forced design patterns (Strategy, State, Factory, Observer), concurrency locks, and hot-path blueprints.",
  accent: "amber",
  readTime: "24 min read",
  objectives: [
    "Run the 7-move LLD loop: actors, 5 requirements, out-of-scope line, nouns/verbs, has-a vs. is-a, and hot-path + rejection coding.",
    "Pick patterns only when a concrete requirement forces them (Strategy, State, Factory, Builder, Observer, Command, Decorator).",
    "Protect shared mutable state in Python with `threading.RLock()` and model money in integer cents.",
    "Walk classic systems (Parking Lot, Elevator, Splitwise, Rate Limiter, LRU Cache, BookMyShow, Ride Sharing) from hot path outward.",
  ],
  heroImage: {
    src: "/images/lld/python-lld-map.svg",
    alt: "Python LLD and Machine Coding Blueprint",
    caption: "7-step LLD loop, requirement-forced design patterns, and Python machine-coding concurrency/domain guardrails.",
  },
  prev: { href: "/lld", label: "LLD Study Book" },
  next: { href: "/system-design-guide", label: "Next: System Design Guide" },
  relatedLinks: [
    { href: "/lld", label: "Full LLD Study Book" },
    { href: "/pdfs?file=python-lld-daily-revision.pdf", label: "LLD PDF Notes" },
  ],
});

export const systemDesignLesson = cheatSheetToLesson(systemDesignSheet, {
  slug: "system-design-guide",
  eyebrow: "Distributed Systems · Learning Material",
  title: "System Design Foundations & Building Blocks",
  subtitle:
    "Structured system design study material: latency numbers, DNS/TCP/TLS, load balancing, caching strategies, sharding & replication, queues/Kafka, and classic distributed system blueprints.",
  accent: "orange",
  readTime: "22 min read",
  objectives: [
    "Connect networking, OS, and storage primitives directly to request-path bottlenecks.",
    "Compare L4 vs. L7 load balancers, cache-aside vs. write-through, and stampede/penetration defenses.",
    "Design sharding, replication, consistent hashing, and async event pipelines (Kafka, Outbox, DLQ).",
    "Apply back-of-the-envelope capacity math and failure-mode analysis in 45-minute HLD rounds.",
  ],
  heroImage: {
    src: "/images/hld/scale-zero-to-10m.jpg",
    alt: "Progressive System Scaling from 1 User to 10M Users",
    caption: "Evolutionary scaling map from single server + DB to read replicas, cache, CDN, queues, and sharded services.",
  },
  prev: { href: "/hld", label: "HLD Study Book" },
  next: { href: "/infra", label: "Next: Infra & Production" },
  relatedLinks: [
    { href: "/hld", label: "HLD Study Book (23 pages)" },
    { href: "/infra", label: "Infra & Production Craft" },
  ],
});

export const pythonDsaLesson = cheatSheetToLesson(pythonDsaSheet, {
  slug: "python-dsa",
  eyebrow: "DSA · Python 3 Learning Material",
  title: "Python 3 DSA Weapons & Pattern Playbook",
  subtitle:
    "Interview-focused Python 3 learning material extracting high-leverage patterns from AlgoZenith, USACO, AtCoder, CSES, and LeetCode—with memory layouts, complexity proofs, and clean templates.",
  accent: "indigo",
  readTime: "28 min read",
  objectives: [
    "Use Python stdlib structures (`deque`, `Counter`, `defaultdict`, `heapq`, `bisect`, `cache`) with exact Big-O guarantees.",
    "Master sliding windows, monotonic stacks/deques, binary search on answer, DSU, Dijkstra/0-1 BFS, and DP state transitions.",
    "Avoid Python-specific TLE/MLE traps (`list.pop(0)`, `[[0]*n]*m`, deep recursion limits).",
  ],
  prev: { href: "/", label: "DSA Dashboard" },
  next: { href: "/atcoder", label: "Next: AtCoder & Practice Hub" },
  relatedLinks: [
    { href: "/atcoder", label: "AtCoder & Practice Hub" },
    { href: "/", label: "DSA Dashboard" },
  ],
});

export const atcoderLesson = cheatSheetToLesson(atcoderSheet, {
  slug: "atcoder",
  eyebrow: "DSA · AtCoder Practice Material",
  title: "AtCoder & Natural DSA Practice Playbook",
  subtitle:
    "Why AtCoder (ABC C–E & Educational DP) builds cleaner interview intuition than ad-hoc Codeforces puzzles, plus direct links, PyPy3 setup, and a light weekly routine.",
  accent: "emerald",
  readTime: "12 min read",
  objectives: [
    "Calibrate AtCoder ABC C/D/E difficulty bands directly against Google, Meta, Rubrik, and startup interviews.",
    "Follow the Educational DP Contest (EDPC A–I, K, N, P) progression to internalize state transitions.",
    "Use fast PyPy3 I/O and Kenkoooo color-ladder filtering without burning out on low-ROI math trivia.",
  ],
  heroImage: {
    src: "/images/dsa/atcoder-edpc-roadmap.jpg",
    alt: "AtCoder ABC C-E and EDPC Interview Progression Roadmap",
    caption: "AtCoder progression ladder: ABC C (OAs) -> ABC D (Core SDE loops) -> EDPC A-I -> ABC E + LeetCode Trees/OOP.",
  },
  prev: { href: "/python-dsa", label: "Prev: Python DSA Arsenal" },
  next: { href: "/", label: "DSA Dashboard" },
  relatedLinks: [
    { href: "/python-dsa", label: "Python DSA Arsenal" },
    { href: "/", label: "DSA Dashboard" },
  ],
});
