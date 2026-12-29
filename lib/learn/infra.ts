import type { LearnLesson } from "./types";

export const infraLesson: LearnLesson = {
  slug: "infra",
  eyebrow: "Backend Production Craft · Learning Guide",
  title: "Infra, Observability, API Security & Zero-Downtime Migrations",
  subtitle:
    "The real-world operational layer for backend engineers: container & K8s sizing (`GOMEMLIMIT` vs. CFS throttling), OpenTelemetry & RED/USE metrics, SLO error budgets, REST/gRPC/SSE protocols, OWASP guards, and Expand-and-Contract DB migrations.",
  accent: "sky",
  readTime: "14 min read",
  objectives: [
    "Size Go (`GOMEMLIMIT` ~80% of memory limit) and Python (`uvicorn` workers = vCPU) services cleanly without triggering CFS CPU throttling or OOMKills.",
    "Instrument structured JSON logs (`request_id`, `trace_id`, templated routes), avoid Prometheus high-cardinality label crashes, and manage SLO error budgets.",
    "Choose cleanly between REST, gRPC, SSE, and WebSockets, and enforce `Idempotency-Key`, keyset pagination, and OWASP backend defenses.",
    "Ship zero-downtime PostgreSQL schema changes using the 4-step **Expand -> Backfill -> Enforce (`NOT VALID`) -> Contract** pattern.",
  ],
  heroImage: {
    src: "/images/infra/production-craft-map.jpg",
    alt: "Production Backend Craft: Observability & SLOs, API & Security Guards, and Zero-Downtime Expand & Contract",
    caption: "Production craft pillars: RED/USE observability + SLO error budgets, API security guards, and zero-downtime Expand-and-Contract migrations.",
  },
  relatedLinks: [
    { href: "/cheatsheets/infra", label: "Infra Cheat Sheet" },
    { href: "/kubernetes", label: "Kubernetes" },
    { href: "/docker", label: "Docker" },
    { href: "/go-practice/otel-prometheus-service", label: "Lab #28: OTel + Prometheus" },
  ],
  next: { href: "/linux-bash", label: "Next: Linux & Bash" },
  sections: [
    {
      id: "runtime-sizing",
      title: "Runtime Sizing: Go vs. Python in Containers",
      summary: "Avoid OOMKills (Exit 137) and p99 latency spikes from blind CPU limits.",
      blocks: [
        {
          type: "table",
          caption: "Kubernetes requests vs. limits & runtime tuning",
          headers: ["Setting", "Failure Mode When Wrong", "Production Rule"],
          rows: [
            ["`requests.cpu`", "Pod starvation or HPA failing to scale", "Set to realistic p90 baseline CPU"],
            ["`limits.cpu`", "**CFS CPU throttling** stalls goroutines/event loop & spikes p99!", "Monitor `container_cpu_cfs_throttled_seconds_total`; raise or omit if policy allows"],
            ["`limits.memory`", "Kernel **OOMKill (Exit 137)** kills container instantly", "Set `limits.memory == requests.memory` for critical services; set Go `GOMEMLIMIT` = 80%"],
            ["Workers / Pools", "Event loop blocking or DB connection exhaustion", "Python/FastAPI: `workers = container_vCPU` (never block async loop); Go: bound `SetMaxOpenConns`"],
          ],
        },
      ],
    },
    {
      id: "observability-slos",
      title: "Observability, Cardinality & SLO Error Budgets",
      summary: "Structured JSON logs, RED vs. USE metrics, and using error budgets to balance release speed with reliability.",
      blocks: [
        {
          type: "p",
          text: "**Logs** tell you *what* failed on one request, **metrics** tell you *how broken* the service is over time (**RED**: Rate, Errors, Duration for APIs; **USE**: Utilization, Saturation, Errors for pools/hardware), and **traces** pinpoint *which downstream hop* added 900 ms.",
        },
        {
          type: "callout",
          tone: "trap",
          title: "Prometheus high-cardinality trap",
          text: "Never put raw `user_id`, `order_id`, or un-templated URLs (`/orders/98412`) into Prometheus metric labels—each unique value creates a brand-new time series, exploding Prometheus RAM. Always use templated routes (`/orders/{id}`) in metrics and keep high-cardinality IDs in structured JSON logs.",
        },
        {
          type: "code",
          lang: "go",
          label: "GO · Structured slog + Essential PromQL Queries",
          caption: "Keep raw IDs in structured JSON logs and use templated `r.Pattern` in Prometheus metrics.",
          code: `// Structured log with request_id + trace_id (zero PII):
slog.Info("http_request",
    "request_id", reqID,
    "trace_id", traceID,
    "route", r.Pattern,       // templated route, NEVER raw /orders/123!
    "status", status,
    "duration_ms", dur.Milliseconds(),
)

// 4 Essential PromQL Queries:
// 1. RPS:        sum(rate(http_requests_total[5m])) by (route)
// 2. p99:        histogram_quantile(0.99, sum(rate(http_dur_bucket[5m])) by (le, route))
// 3. 5xx %:      sum(rate(http_requests_total{status=~"5.."}[5m])) / sum(rate(http_requests_total[5m]))
// 4. CFS Throt:  rate(container_cpu_cfs_throttled_seconds_total[5m])`,
        },
      ],
    },
    {
      id: "apis-security",
      title: "Protocols, Idempotency & Backend Security Guards",
      summary: "Selecting REST vs. gRPC vs. SSE/WebSockets, cursor pagination, and core OWASP defenses.",
      blocks: [
        {
          type: "table",
          caption: "Transport protocol selection",
          headers: ["Protocol", "Transport & Payload", "Best Fit"],
          rows: [
            ["**REST / HTTP JSON**", "Text JSON over HTTP/1.1 or HTTP/2", "Public APIs, browser clients, cacheable GETs"],
            ["**gRPC**", "Binary Protobuf over HTTP/2 + `.proto` schema", "Low-latency internal microservice RPC & streaming"],
            ["**SSE**", "Unidirectional UTF-8 stream over HTTP", "LLM token streaming, live dashboards (auto-reconnects)"],
            ["**WebSockets**", "Full-duplex persistent TCP frames", "Chat, multiplayer cursors, live orderbooks"],
          ],
        },
        {
          type: "ul",
          items: [
            "**`Idempotency-Key` on mutating `POST`s**: Store `(key, request_hash, status, body)` in DB/Redis inside a lock/TX. Same key + same hash -> return cached response (no double charge); same key + different payload -> `422`.",
            "**Keyset (Cursor) Pagination**: Replace slow `OFFSET 100000` with `WHERE (created_at, id) < ($ts, $id) ORDER BY created_at DESC, id DESC LIMIT 20`.",
            "**Auth & OWASP Guards**: Browser apps use `HttpOnly + Secure + SameSite=Lax` cookies; APIs use short-lived JWTs + rotating refresh tokens. Always parameterize SQL, scope queries by `AND user_id = $auth_uid` (stop BOLA/IDOR), block RFC1918/`169.254.169.254` on user-supplied webhook URLs (stop SSRF), and hash passwords with Argon2id/bcrypt.",
          ],
        },
      ],
    },
    {
      id: "zero-downtime-migrations",
      title: "Zero-Downtime Migrations (Expand & Contract)",
      summary: "Why rolling deploys break single-step column renames/drops, and the 4-step Postgres migration pattern.",
      blocks: [
        {
          type: "p",
          text: "During a rolling deployment, **old pods and new pods run simultaneously against the same database**. Dropping or renaming a column in one step immediately crashes every still-running old pod.",
        },
        {
          type: "code",
          lang: "sql",
          label: "SQL · Expand -> Backfill -> Enforce -> Contract",
          caption: "Safe 4-deploy schema evolution in PostgreSQL without `ACCESS EXCLUSIVE` table locks.",
          warn: "In Postgres, `CREATE INDEX` without `CONCURRENTLY` blocks writes, and `ALTER TABLE ... ADD COLUMN ... NOT NULL` with volatile defaults can lock the table.",
          code: `-- 1. EXPAND (Deploy 1): add nullable column; app dual-writes & reads coalesce(full_name, name)
ALTER TABLE users ADD COLUMN full_name TEXT;

-- 2. BACKFILL (Offline batched job): chunk by 5,000 rows so WAL/locks never spike
UPDATE users SET full_name = name WHERE id BETWEEN $1 AND $2 AND full_name IS NULL;

-- 3. ENFORCE (Deploy 2): validate constraint WITHOUT blocking concurrent writes
ALTER TABLE users ADD CONSTRAINT users_full_name_nn CHECK (full_name IS NOT NULL) NOT VALID;
ALTER TABLE users VALIDATE CONSTRAINT users_full_name_nn;

-- 4. CONTRACT (Deploy 3): drop old column only after old app pods are gone
ALTER TABLE users DROP COLUMN name;`,
        },
      ],
    },
  ],
};
