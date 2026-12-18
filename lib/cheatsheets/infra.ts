import type { CheatSheet } from "@/lib/cheatsheets/types";

export const infraSheet: CheatSheet = {
  slug: "infra",
  title: "Infra, Observability & Production Craft",
  subtitle:
    "The real-world operational layer required for SDE-1/SDE-2 backend and Go roles: Docker, Kubernetes sizing & probes, telemetry/SLOs, API security, and zero-downtime migrations.",
  guideFile: "infra-guide.md",
  sections: [
    {
      id: "docker-containers",
      title: "01 · Docker & Multi-Stage Containers",
      intro:
        "Production containers should be **small, reproducible, non-root, and fast to rebuild**. Never ship compilers, `.git`, or secrets inside runtime images.",
      quick: [
        ["Inspect layer sizes of an image", "docker history --no-trunc myapp:latest"],
        ["Drop into a shell inside running container", "docker exec -it <container_id> sh"],
        ["See live CPU, RAM, and PIDs per container", "docker stats --no-stream"],
        ["Scan image for known OS/package CVEs", "trivy image myapp:latest"],
      ],
      groups: [
        {
          title: "Production Dockerfiles (Go & Python FastAPI)",
          snippets: [
            {
              title: "Go multi-stage Dockerfile -> distroless non-root (~20 MB)",
              lang: "bash",
              desc: "Build statically (`CGO_ENABLED=0`) in `golang:alpine`, copy only CA certs and compiled binary into `distroless/static:nonroot`.",
              code: `# syntax=docker/dockerfile:1
FROM golang:1.25-alpine AS builder
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download                 # cached unless go.mod/sum changes
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -trimpath -ldflags="-s -w" -o /out/api ./cmd/api

FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=builder /out/api /api
USER nonroot:nonroot
EXPOSE 8080
ENTRYPOINT ["/api"]`,
              note: "Using `distroless` removes shells and package managers—eliminating most OS CVEs and shrinking attack surface.",
            },
            {
              title: "Python FastAPI multi-stage Dockerfile (slim + non-root + SIGTERM)",
              lang: "bash",
              desc: "Compile wheels in a builder stage, install into clean `python:3.12-slim`, and run with exec-form `ENTRYPOINT` so PID 1 receives `SIGTERM`.",
              code: `FROM python:3.12-slim AS builder
WORKDIR /app
RUN pip install --no-cache-dir uv
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev

FROM python:3.12-slim
RUN useradd --create-home --uid 10001 appuser
WORKDIR /app
COPY --from=builder /app/.venv /app/.venv
COPY . .
ENV PATH="/app/.venv/bin:$PATH" PYTHONUNBUFFERED=1
USER appuser
EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "2"]`,
              warn: "Never use shell string form like `CMD uvicorn ...`—`/bin/sh -c` swallows `SIGTERM`, causing Kubernetes to wait 30s and `SIGKILL` active requests.",
            },
            {
              title: ".dockerignore essentials",
              lang: "plaintext",
              desc: "Stop Docker from copying gigabytes of `.git`, `node_modules`, `.venv`, and local `.env` secrets into the build context.",
              code: `.git
.gitignore
.env*
*.log
.venv
__pycache__/
node_modules/
dist/
coverage*`,
            },
          ],
        },
      ],
    },
    {
      id: "kubernetes-runtime",
      title: "02 · Kubernetes, Probes & Runtime Sizing",
      intro:
        "Most container incidents come from **misconfigured CPU/memory limits**, missing `readinessProbe`, or killing pods before load balancers drain traffic.",
      groups: [
        {
          title: "Deployment Spec, Probes & Graceful Shutdown",
          snippets: [
            {
              title: "Production Deployment YAML (probes, resources, preStop drain)",
              lang: "yaml",
              desc: "Separate `/healthz` (process alive) from `/readyz` (DB/cache connected). Sleep briefly in `preStop` so kube-proxy removes the pod before `SIGTERM` stops accepting connections.",
              code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: orders-api
spec:
  replicas: 3
  template:
    spec:
      terminationGracePeriodSeconds: 30
      containers:
        - name: api
          image: ghcr.io/org/orders-api:1.4.2
          env:
            - name: GOMEMLIMIT
              value: "400MiB"       # ~80% of 512Mi memory limit prevents OOMKill
          resources:
            requests:
              cpu: "250m"
              memory: "256Mi"
            limits:
              memory: "512Mi"       # Often omit CPU limits to avoid CFS throttling spikes
          readinessProbe:
            httpGet: { path: /readyz, port: 8080 }
            periodSeconds: 5
          livenessProbe:
            httpGet: { path: /healthz, port: 8080 }
            periodSeconds: 15
          lifecycle:
            preStop:
              exec:
                command: ["sh", "-c", "sleep 5"]`,
              note: "Keep `/healthz` cheap (no external DB call!)—otherwise a brief DB blip causes Kubernetes to restart all pods simultaneously (**cascading restart**).",
            },
            {
              title: "FastAPI / Uvicorn vs Go runtime concurrency sizing",
              lang: "plaintext",
              desc: "Know how CPU cores map to processes/goroutines inside containers so you don't starve or thrash.",
              code: `Python / FastAPI:
  - Async routes (await httpx / asyncpg): single event loop per worker; never block loop with sync requests/CPU loops!
  - Gunicorn + Uvicorn workers rule of thumb: workers = container_vCPU (1-4 per pod, scale pods horizontally).
  - Sync DB/CPU helpers: wrap in starlette.concurrency.run_in_threadpool or offload to Celery/worker queue.

Go services:
  - One binary uses all vCPUs via GMP scheduler; scale goroutines per request, bound DB pools (SetMaxOpenConns).
  - Set GOMEMLIMIT (~80% container limit) + container-aware GOMAXPROCS so Go GC adapts cleanly.`,
            },
          ],
          tables: [
            {
              title: "Kubernetes requests vs limits & failure modes",
              columns: ["Setting", "What happens when exceeded", "Production guidance"],
              rows: [
                ["`requests.cpu`", "Scheduler guarantee; burst unused host CPU if no `limits.cpu`", "Set to realistic P90 baseline CPU so scheduler places pods densely without starvation"],
                ["`limits.cpu`", "**CFS CPU throttling** — stalls goroutines/event loop, spikes p99 latency!", "Monitor `container_cpu_cfs_throttled_seconds_total`; raise or omit CPU limit if noisy-neighbor policy allows"],
                ["`limits.memory`", "Linux **OOMKill (Exit 137)** immediately terminates container", "Always set `limits.memory == requests.memory` for Guaranteed QoS on stateful/critical services, and set `GOMEMLIMIT` = 80%"],
                ["`readinessProbe` failure", "Pod removed from Service endpoints (stops receiving new traffic)", "Check DB ping / warmup flag so broken or booting pods receive zero traffic"],
              ],
            },
          ],
        },
      ],
    },
    {
      id: "observability-slos",
      title: "03 · Observability, Telemetry & SLOs",
      intro:
        "Logs answer **what** failed on one request, metrics tell you **how fast/broken** the system is over time, and traces show **which downstream hop** took 900 ms.",
      quick: [
        ["Inspect Kubernetes pod logs + previous crash", "kubectl logs deploy/orders-api --previous --tail=100"],
        ["Prometheus p99 HTTP latency (PromQL)", "histogram_quantile(0.99, sum(rate(http_request_duration_seconds_bucket[5m])) by (le, route))"],
        ["Prometheus 5xx error rate ratio", "sum(rate(http_requests_total{status=~\"5..\"}[5m])) / sum(rate(http_requests_total[5m]))"],
      ],
      groups: [
        {
          title: "Structured Logging & OpenTelemetry Propagation",
          snippets: [
            {
              title: "Structured JSON log schema (what every request log needs)",
              lang: "python",
              desc: "Never log unstructured `print(\"error user 12\")` strings or PII (passwords, tokens, raw PANs). Emit one JSON object per request/event.",
              code: `import json, logging, time

log = logging.getLogger("api")

def log_request(method: str, path: str, status: int, start_ns: int, req_id: str, user_id: str | None):
    payload = {
        "ts": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "level": "error" if status >= 500 else "info",
        "msg": "http_request",
        "request_id": req_id,       # correlate logs <-> client error support tickets
        "trace_id": "4bf92f3577b34da6a3ce929d0e0e4736",
        "method": method,
        "route": path,              # templated route "/orders/{id}", NEVER raw IDs (cardinality!)
        "status": status,
        "duration_ms": round((time.monotonic_ns() - start_ns) / 1e6, 2),
        "user_id": user_id,
    }
    log.info(json.dumps(payload))`,
              warn: "**High-cardinality trap**: Never put raw `user_id`, `order_id`, or un-templated URL paths inside Prometheus metric labels—it explodes time-series RAM and crashes Prometheus.",
            },
            {
              title: "SLIs, SLOs & Error Budgets in practice",
              lang: "plaintext",
              desc: "Metrics are useless without thresholds tied to user pain and release velocity.",
              code: `SLI (Indicator):  ratio of successful requests (<300ms, non-5xx) over total valid requests.
SLO (Objective):  99.9% availability over rolling 30 days.
Error Budget:     0.1% of 30 days = ~43.2 minutes of allowable downtime / bad responses.

How teams use Error Budgets:
  - Budget healthy (>25% left): ship features aggressively.
  - Budget burned quickly (multi-window burn-rate alert): FREEZE feature launches,
    pivot sprint to reliability/rollbacks/load tests until stable.`,
            },
          ],
          tables: [
            {
              title: "RED (Requests) vs USE (Infrastructure) metrics",
              columns: ["Framework", "Signals", "Use When"],
              rows: [
                ["**RED** (Request-driven services)", "**R**ate (RPS), **E**rrors (5xx %), **D**uration (p50/p95/p99 histograms)", "Every HTTP/gRPC API, Kafka consumer, background worker"],
                ["**USE** (Hardware / Pools)", "**U**tilization (% busy), **S**aturation (queue depth/waiters), **E**rrors", "CPU, RAM, disk IOPS, DB connection pool (`wait_count`), goroutine/thread counts"],
              ],
            },
          ],
        },
      ],
    },
    {
      id: "apis-security",
      title: "04 · APIs, Protocols & Backend Security",
      intro:
        "Backend interviews regularly test **REST vs gRPC vs WebSockets/SSE** plus practical web security: **JWT vs sessions, CORS, SQLi, SSRF, and secrets management**.",
      groups: [
        {
          title: "Protocols & Auth / Security Guards",
          snippets: [
            {
              title: "Idempotency-Key & Cursor Pagination (Production REST checklist)",
              lang: "plaintext",
              desc: "Two patterns that distinguish production backend engineers from CRUD tutorial code.",
              code: `1. Idempotency-Key on mutating POST endpoints (/payments, /orders):
   - Client sends UUID header: Idempotency-Key: 9b1deb4d-...
   - Server checks Redis/DB table (key, request_hash, status, response_body) inside TX/lock:
       * Missing -> execute, save response with TTL (24h), return.
       * Completed + same hash -> return cached response immediately (no double charge!).
       * Same key + DIFFERENT payload -> return 422 Unprocessable Entity.

2. Keyset (Cursor) Pagination vs OFFSET:
   - BAD at scale: OFFSET 100000 scans and discards 100k rows + shifts under concurrent inserts.
   - GOOD: WHERE (created_at, id) < ($cursor_ts, $cursor_id) ORDER BY created_at DESC, id DESC LIMIT 20;`,
            },
            {
              title: "JWT vs Opaque Session + OWASP Top Backend Guards",
              lang: "plaintext",
              desc: "Know why stateless JWTs cannot be instantly revoked without a denylist, and name concrete defenses for backend OWASP risks.",
              code: `Auth Tokens:
  - Browser apps: HttpOnly + Secure + SameSite=Lax session cookie (XSS JS cannot read cookie!).
  - Microservices / Mobile: Short-lived Access JWT (5-15m) + rotating Opaque Refresh Token in DB/Redis.
  - Revocation: short JWT TTL + Redis revocation list for compromised jti/user_epoch.

Top Backend Security Defenses:
  - SQL Injection: parameterized queries ($1 / ?), NEVER f-string interpolate user input.
  - BOLA / IDOR: ALWAYS scope queries by tenant/owner: WHERE id = $1 AND user_id = $auth_uid.
  - SSRF (user-supplied webhook/avatar URL): block RFC1918 private IPs & 169.254.169.254 metadata endpoint, disable open redirects.
  - Password hashing: Argon2id or bcrypt (cost >= 12); NEVER plain SHA-256.
  - Secrets: inject via Vault / AWS Secrets Manager / K8s Secret mount; NEVER commit .env or API keys.`,
            },
          ],
          tables: [
            {
              title: "Transport Protocol Selection",
              columns: ["Protocol", "Payload & Transport", "Best Fit"],
              rows: [
                ["**REST / HTTP JSON**", "Text JSON over HTTP/1.1 or HTTP/2", "Public APIs, browser clients, cacheable GETs, easy debugging"],
                ["**gRPC**", "Binary Protobuf over HTTP/2 + strict `.proto` contracts", "Low-latency internal microservice RPC, streaming, strongly typed codegen (Go <-> Go/Python)"],
                ["**SSE (Server-Sent Events)**", "Unidirectional UTF-8 stream over HTTP", "LLM token streaming, live dashboards, notifications (auto-reconnects cleanly)"],
                ["**WebSockets**", "Full-duplex persistent TCP frame connection", "Bidirectional chat, multiplayer cursors, live trading orderbooks"],
              ],
            },
          ],
        },
      ],
    },
    {
      id: "cicd-migrations",
      title: "05 · CI/CD, Safe Rollouts & Zero-Downtime Migrations",
      intro:
        "Code isn't done when tests pass locally. Ship safely using **CI gates**, **Expand-and-Contract DB migrations**, **Canary/Blue-Green deploys**, and **blameless incident habits**.",
      groups: [
        {
          title: "Expand-and-Contract DB Migrations & CI Pipeline",
          snippets: [
            {
              title: "Zero-downtime schema migration (Expand -> Backfill -> Contract)",
              lang: "sql",
              desc: "Remember: during rolling deploys, **old code and new code run simultaneously** against the same database! Dropping or renaming a column in one deploy crashes live old pods.",
              code: `-- Step 1 (Deploy #1 - EXPAND): add nullable column without locking writes
ALTER TABLE users ADD COLUMN full_name TEXT;
-- Deploy app v2: dual-writes both old 'name' and new 'full_name', reads coalesce(full_name, name).

-- Step 2 (Offline Batched Backfill): copy rows in chunks of 5,000 so WAL/locks don't spike!
UPDATE users SET full_name = name WHERE id BETWEEN $1 AND $2 AND full_name IS NULL;

-- Step 3 (Deploy #2 - ENFORCE): validate constraint WITHOUT full table lock (Postgres)
ALTER TABLE users ADD CONSTRAINT users_full_name_nn CHECK (full_name IS NOT NULL) NOT VALID;
ALTER TABLE users VALIDATE CONSTRAINT users_full_name_nn;

-- Step 4 (Deploy #3 - CONTRACT): once old app code stops referencing 'name', drop old column
ALTER TABLE users DROP COLUMN name;`,
              warn: "In Postgres, `ALTER TABLE ... ADD COLUMN ... NOT NULL` with volatile defaults or `CREATE INDEX` without `CONCURRENTLY` can acquire `ACCESS EXCLUSIVE` / table write locks and halt production traffic!",
            },
            {
              title: "Practical CI workflow checks (Go + Python)",
              lang: "yaml",
              desc: "Fast deterministic feedback before merge: lint, race detector, migrations, and container vulnerability check.",
              code: `jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: go test -race -count=1 ./...     # Go: catch data races before prod!
      - run: golangci-lint run
      # Python equivalent:
      # - run: ruff check . && pytest -q --cov=app
      - run: docker build -t app:ci .`,
            },
          ],
          tables: [
            {
              title: "Deployment Strategies & Rollback Posture",
              columns: ["Strategy", "How Traffic Shifts", "Tradeoff"],
              rows: [
                ["**Rolling Update**", "Replace pods incrementally (`maxUnavailable: 0, maxSurge: 1`)", "Zero extra steady-state cost; old & new versions coexist briefly"],
                ["**Blue / Green**", "Spin up full Green fleet, flip LB target all at once", "Instant rollback back to Blue; doubles compute cost during deploy"],
                ["**Canary**", "Route 1% -> 5% -> 25% -> 100% checking 5xx/p99 gates", "Limits blast radius; needs solid metrics + automated rollback triggers"],
                ["**Feature Flags**", "Decouple code **deploy** from feature **release** via runtime config", "Kill-switch broken features in seconds without redeploying binaries"],
              ],
            },
          ],
        },
      ],
    },
  ],
};
