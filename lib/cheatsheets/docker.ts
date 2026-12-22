import type { CheatSheet } from "@/lib/cheatsheets/types";

export const dockerSheet: CheatSheet = {
  slug: "docker",
  title: "Docker & Containers (Build, Security & Local Ops)",
  subtitle:
    "Multi-stage builds as a security boundary, digest pinning, BuildKit cache & secret mounts, .dockerignore hygiene, runtime hardening defaults, supply-chain scanning, Compose healthchecks, and exit-code triage.",
  guideFile: "docker-guide.md",
  sections: [
    {
      id: "build-mechanics",
      title: "01 · Multi-Stage Builds & Stack Patterns (Go & Python)",
      intro:
        "Treat **multi-stage builds as a security boundary**: compile dependencies in a builder stage, then copy **only** the compiled binary or virtual environment into a minimal runtime stage so compilers, `git`, shells, and test fixtures never ship to production.",
      quick: [
        ["Build with BuildKit enabled", "DOCKER_BUILDKIT=1 docker build -t orders-api:local ."],
        ["Inspect every layer's command & size", "docker history --no-trunc orders-api:local"],
        ["Resolve immutable digest for a base tag", "docker buildx imagetools inspect python:3.12-slim | grep Digest"],
        ["Audit build context size sent to daemon", "docker build --no-cache --progress=plain . 2>&1 | head -n 20"],
      ],
      groups: [
        {
          title: "Hardened Multi-Stage Dockerfiles & .dockerignore",
          snippets: [
            {
              title: "Go multi-stage Dockerfile -> static binary + distroless non-root",
              lang: "dockerfile",
              tag: "Go",
              desc: "Build a static binary (`CGO_ENABLED=0`) in stage 1, pin base images by immutable `@sha256:` digest, and run as explicit non-root `USER` in `distroless/static`.",
              code: `# syntax=docker/dockerfile:1
FROM golang:1.25-alpine@sha256:0000000000000000000000000000000000000000000000000000000000000000 AS builder
WORKDIR /src

COPY go.mod go.sum ./
RUN --mount=type=cache,target=/go/pkg/mod \\
    go mod download

COPY . .
RUN --mount=type=cache,target=/go/pkg/mod \\
    --mount=type=cache,target=/root/.cache/go-build \\
    CGO_ENABLED=0 GOOS=linux GOARCH=amd64 \\
    go build -trimpath -ldflags="-s -w" -o /out/api ./cmd/api

FROM gcr.io/distroless/static-debian12:nonroot@sha256:0000000000000000000000000000000000000000000000000000000000000000
COPY --from=builder /out/api /api
USER nonroot:nonroot
EXPOSE 8080
ENTRYPOINT ["/api"]`,
              note: "Replace placeholder `@sha256:000...` digests with the live digest from `docker buildx imagetools inspect` or `crane digest` so builds never silently drift when mutable tags update.",
            },
            {
              title: "Python multi-stage Dockerfile -> uv/wheels venv + slim non-root",
              lang: "dockerfile",
              tag: "Python",
              desc: "Build wheels/virtualenv in stage 1 so `gcc`/build headers stay out of runtime. Copy only `.venv` and app code into `python:3.12-slim`, switch to non-root `USER` before `CMD`, and use exec-form `CMD` so PID 1 receives `SIGTERM`.",
              code: `# syntax=docker/dockerfile:1
FROM python:3.12-slim@sha256:0000000000000000000000000000000000000000000000000000000000000000 AS builder
WORKDIR /app
RUN pip install --no-cache-dir uv==0.6.12
COPY pyproject.toml uv.lock ./
RUN --mount=type=cache,target=/root/.cache/uv \\
    uv sync --frozen --no-dev --no-install-project

FROM python:3.12-slim@sha256:0000000000000000000000000000000000000000000000000000000000000000
RUN groupadd --gid 10001 appgroup && \\
    useradd --uid 10001 --gid appgroup --create-home --shell /usr/sbin/nologin appuser
WORKDIR /app

COPY --from=builder --chown=appuser:appgroup /app/.venv /app/.venv
COPY --chown=appuser:appgroup app/ ./app/

ENV PATH="/app/.venv/bin:$PATH" \\
    PYTHONDONTWRITEBYTECODE=1 \\
    PYTHONUNBUFFERED=1

USER appuser:appgroup
EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]`,
              warn: "Never use shell-form `CMD uvicorn ...`—Docker wraps it in `/bin/sh -c`, which becomes PID 1 and often fails to forward `SIGTERM` to `uvicorn`, causing dropped requests after the grace period!",
            },
            {
              title: ".dockerignore hygiene (prevent secret leaks & slow context uploads)",
              lang: "plaintext",
              desc: "Without `.dockerignore`, `COPY . .` uploads `.git`, `.env`, local SSH/API keys, and multi-gigabyte caches into the daemon and potentially into image layers.",
              code: `.git
.gitignore
.env
.env.*
*.pem
*.key
.venv/
__pycache__/
*.pyc
node_modules/
dist/
coverage/
tests/
Dockerfile*
compose*.yaml`,
            },
          ],
        },
      ],
    },
    {
      id: "buildkit-secrets",
      title: "02 · Digest Pinning, BuildKit Cache & Secret Mounts",
      intro:
        "Use **`--mount=type=cache`** to keep rebuilds fast and **`--mount=type=secret`** to pass private registry/module tokens during build. **Never use `ARG` or `ENV` for secrets**—both are baked permanently into image metadata and `docker history`.",
      groups: [
        {
          title: "BuildKit Secret Mounts vs Leaky ARG/ENV",
          snippets: [
            {
              title: "BuildKit --mount=type=secret for private Go / Python packages",
              lang: "dockerfile",
              tag: "BuildKit",
              desc: "Mount a host secret file only for the duration of a single `RUN` instruction. It is never written to any image layer.",
              code: `# syntax=docker/dockerfile:1
FROM golang:1.25-alpine AS builder
WORKDIR /src
RUN apk add --no-cache git openssh-client

# Private GOPRIVATE auth via netrc secret mount (never ARG/ENV!):
COPY go.mod go.sum ./
RUN --mount=type=secret,id=netrc,target=/root/.netrc \\
    --mount=type=cache,target=/go/pkg/mod \\
    GOPRIVATE=github.com/my-org/* go mod download

# Python private PyPI index equivalent:
# RUN --mount=type=secret,id=pip_conf,target=/etc/pip.conf \\
#     --mount=type=cache,target=/root/.cache/uv \\
#     uv sync --frozen --no-dev`,
              note: "Pass the secret at build time via: `docker build --secret id=netrc,src=$HOME/.netrc -t api:local .`",
            },
            {
              title: "Why ARG / ENV secrets leak (and how to prove it)",
              lang: "bash",
              warn: "Even if you `unset` an `ENV` or delete a file in a later `RUN` step, earlier layers and image config JSON still contain the plaintext secret.",
              desc: "Verify what ends up inside your image config and layer history.",
              code: `# ANTI-PATTERN: secret permanently recorded in image metadata!
# ARG NPM_TOKEN
# RUN echo "//registry.npmjs.org/:_authToken=$NPM_TOKEN" > ~/.npmrc

# Inspect built image config & history for leaked values:
docker history --no-trunc myapp:latest
docker inspect myapp:latest --format='{{json .Config.Env}}'`,
            },
          ],
          tables: [
            {
              title: "Build Optimization & Security Mechanisms",
              columns: ["Mechanism", "Purpose", "Gotcha"],
              rows: [
                ["Pin `@sha256:...` digest", "Bit-for-bit reproducible base image", "Combine with Renovate/Dependabot to bump digests cleanly on CVEs"],
                ["`--mount=type=cache`", "Persists package/compiler caches across builds", "Cache is NOT part of final image; keep `target=` on the cache dir"],
                ["`--mount=type=secret`", "Ephemeral secret file available only during one `RUN`", "Requires `# syntax=docker/dockerfile:1` + BuildKit (`docker buildx build`)"],
                ["`ARG` / `ENV` for tokens", "Visible in `docker history` / `docker inspect`", "**Never use** for API keys, `.netrc`, SSH keys, or registry tokens"],
              ],
            },
          ],
        },
      ],
    },
    {
      id: "container-security",
      title: "03 · Container Security & Supply-Chain Gates",
      intro:
        "Runtime hardening shrinks blast radius if an app vulnerability is exploited; CI scanning, SBOMs, and cryptographic signing verify provenance before anything reaches production. **Always rebuild immutably** rather than patching running containers.",
      groups: [
        {
          title: "Runtime Hardening, Socket Danger & Provenance",
          snippets: [
            {
              title: "Hardened runtime defaults (non-root, read-only rootfs, cap-drop ALL)",
              lang: "bash",
              tag: "Runtime",
              desc: "Pair non-root execution with a read-only root filesystem (using `tmpfs` for scratch writes), dropped Linux capabilities, and no privilege escalation.",
              code: `docker run --rm -p 8080:8080 \\
  --user 10001:10001 \\
  --read-only \\
  --tmpfs /tmp:rw,noexec,nosuid,size=64m \\
  --cap-drop=ALL \\
  --security-opt=no-new-privileges:true \\
  orders-api:local`,
              warn: "**Never mount `/var/run/docker.sock`** inside an application or CI worker container! Access to the Docker socket lets any process spawn a `--privileged -v /:/host` container—equivalent to instant **host root access**.",
            },
            {
              title: "CI scanning, Dockerfile lint, SBOM & Cosign provenance",
              lang: "bash",
              tag: "Supply Chain",
              desc: "Gate builds with `hadolint` + `trivy` (or `docker scout`), emit an SPDX/CycloneDX SBOM, and sign/verify digests before deployment.",
              code: `# 1. Lint Dockerfile for bad practices (unpinned base, root user, missing --no-cache)
hadolint Dockerfile

# 2. Scan image for OS + language CVEs (fail CI on HIGH/CRITICAL with fixes)
trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 orders-api:local
# Or Docker Scout: docker scout cves --exit-code --only-severity critical,high orders-api:local

# 3. Emit SBOM (Software Bill of Materials)
trivy image --format spdx-json --output sbom.spdx.json orders-api:local

# 4. Sign & verify immutable digest with Cosign (keyless OIDC or KMS)
cosign sign --yes ghcr.io/my-org/orders-api@sha256:4f8a2b1c...
cosign verify ghcr.io/my-org/orders-api@sha256:4f8a2b1c...`,
            },
          ],
          tables: [
            {
              title: "Container Security Posture",
              columns: ["Practice", "Why It Matters", "What to Avoid"],
              rows: [
                ["Immutable rebuilds", "Fresh base digest + deterministic SBOM + clean rollback", "`docker exec` + `apt-get upgrade` inside running containers"],
                ["`--cap-drop=ALL`", "Removes `NET_RAW`, `SYS_PTRACE`, `CHOWN`, etc.", "Running with default capabilities or `--privileged`"],
                ["`--read-only` + `tmpfs`", "Prevents attacker from dropping binaries or modifying app code", "Writable root filesystem when only `/tmp` needs scratch writes"],
                ["No `docker.sock` mount", "Docker daemon runs as root on host", "Giving app/CI containers direct `/var/run/docker.sock` access"],
              ],
            },
          ],
        },
      ],
    },
    {
      id: "debugging-compose",
      title: "04 · Debugging, Compose Local Ops & Exit-Code Triage",
      intro:
        "Before touching cluster YAML, debug locally with **`docker history`**, realistic **Compose stacks** (app + Postgres + Redis + healthchecks), graceful **`SIGTERM` handling**, and **exit-code triage**.",
      quick: [
        ["Inspect image sizes & layer bloat", "docker images && docker history --human --no-trunc orders-api:local"],
        ["Check exact exit code & OOMKilled flag", "docker inspect <cid> --format='ExitCode={{.State.ExitCode}} OOMKilled={{.State.OOMKilled}}'"],
        ["Start realistic local stack & tail logs", "docker compose up --build -d && docker compose logs -f api"],
        ["Send SIGTERM and time graceful shutdown", "time docker stop -t 15 <cid>"],
      ],
      groups: [
        {
          title: "Compose Stack with Healthchecks & Graceful SIGTERM",
          snippets: [
            {
              title: "Realistic local Compose (App + Postgres + Redis + healthchecks + hardening)",
              lang: "yaml",
              tag: "Compose",
              desc: "Wait for Postgres and Redis `service_healthy` before starting the API, mirror prod runtime hardening locally, and set `stop_grace_period` for clean `SIGTERM` drain.",
              code: `services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: app
      POSTGRES_DB: orders
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d orders"]
      interval: 5s
      timeout: 3s
      retries: 5

  redis:
    image: redis:7-alpine
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 5

  api:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - "8080:8080"
    environment:
      DB_DSN: postgres://app:app@postgres:5432/orders?sslmode=disable
      REDIS_ADDR: redis:6379
    depends_on:
      postgres: { condition: service_healthy }
      redis: { condition: service_healthy }
    read_only: true
    tmpfs: ["/tmp:rw,noexec,nosuid,size=32m"]
    cap_drop: [ALL]
    security_opt: ["no-new-privileges:true"]
    stop_signal: SIGTERM
    stop_grace_period: 15s`,
            },
            {
              title: "Graceful SIGTERM drain in Go (and why PID 1 matters)",
              lang: "go",
              desc: "Stop accepting new requests on `SIGTERM`, wait for in-flight HTTP handlers to finish, then close DB/Redis pools cleanly before exiting `0`.",
              code: `ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
defer stop()

srv := &http.Server{Addr: ":8080", Handler: router}
go func() {
    if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
        log.Fatalf("listen: %v", err)
    }
}()

<-ctx.Done() // Blocks until SIGTERM arrives from Docker / K8s
shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
defer cancel()
if err := srv.Shutdown(shutdownCtx); err != nil {
    log.Printf("forced shutdown: %v", err)
}
_ = db.Close()`,
            },
          ],
          tables: [
            {
              title: "Container Exit-Code Triage",
              columns: ["Exit Code", "Signal / Cause", "Diagnostic & Fix"],
              rows: [
                ["`0`", "Clean exit", "Process finished work or handled `SIGTERM` cleanly"],
                ["`1` / `2`", "App startup failure / invalid CLI args", "Read `docker logs <cid>` — usually missing env var, failed DB connect, or bad flag"],
                ["`126` / `127`", "Permission denied / binary or shared lib missing", "Check `chmod +x`, non-root `USER` file permissions, or dynamic CGO binary in `distroless/static` (use `CGO_ENABLED=0`)"],
                ["`137`", "**`SIGKILL`** (`128 + 9`) — usually **OOMKill** or missed `SIGTERM` grace period", "Run `docker inspect` (`OOMKilled=true` -> raise memory limit / set `GOMEMLIMIT`; `false` -> fix PID 1 `SIGTERM` handling)"],
                ["`139`", "**`SIGSEGV`** (`128 + 11`) — Segmentation fault", "CGO/native wheel ABI mismatch (e.g. Alpine `musl` wheel copied onto `glibc` slim image) or memory corruption"],
                ["`143`", "`SIGTERM` (`128 + 15`) exited without catching signal", "Process died immediately on `SIGTERM` instead of trapping signal for graceful drain (may drop in-flight requests)"],
              ],
            },
          ],
        },
      ],
    },
    {
      id: "hands-on-checkpoint",
      title: "05 · Hands-On Checkpoint",
      intro:
        "Harden one Go or Python `Dockerfile` into a **multi-stage, digest-pinned, non-root** build with `.dockerignore` and a BuildKit secret mount, scan it locally with **Trivy**, and prove clean **`SIGTERM`** shutdown with zero dropped requests.",
      groups: [
        {
          title: "Verification Script (Build -> History -> Trivy -> SIGTERM Drain)",
          snippets: [
            {
              title: "End-to-end local verification commands",
              lang: "bash",
              tag: "Checkpoint",
              desc: "Run every check below after hardening your Dockerfile.",
              code: `# 1. Build multi-stage image with BuildKit secret mount
DOCKER_BUILDKIT=1 docker build \\
  --secret id=netrc,src=$HOME/.netrc \\
  -t orders-api:hardened .

# 2. Verify small size, non-root user & zero leaked secrets in history
docker image ls orders-api:hardened
docker history --no-trunc orders-api:hardened
docker inspect orders-api:hardened --format='User={{.Config.User}}'

# 3. Local vulnerability scan
trivy image --severity HIGH,CRITICAL --ignore-unfixed orders-api:hardened

# 4. Run hardened container & verify zero-drop SIGTERM drain
CID=$(docker run -d -p 8080:8080 --read-only --cap-drop=ALL --security-opt=no-new-privileges:true orders-api:hardened)

# Start an in-flight slow request (e.g. /slow?ms=3000) in background, then immediately SIGTERM:
curl -sS -w "HTTP %{http_code}\\n" http://localhost:8080/slow &
sleep 0.3
time docker stop -t 15 "$CID"
wait

# Expect: curl prints "HTTP 200" (not connection reset!) and ExitCode is 0:
docker inspect "$CID" --format='ExitCode={{.State.ExitCode}}'
docker rm "$CID"`,
            },
          ],
        },
      ],
    },
  ],
};
