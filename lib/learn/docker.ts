import type { LearnLesson } from "./types";

export const dockerLesson: LearnLesson = {
  slug: "docker",
  eyebrow: "Containers & Build Security · Learning Guide",
  title: "Docker & Containers (Build Mechanics, Security & Local Ops)",
  subtitle:
    "How to build minimal, reproducible, hardened container images for Go and Python, prevent secret leaks during builds, enforce runtime and supply-chain security gates, and debug Compose stacks and exit codes locally.",
  accent: "emerald",
  readTime: "13 min read",
  objectives: [
    "Use **multi-stage builds** as a security boundary: static Go (`CGO_ENABLED=0` -> `distroless`) and Python (`uv`/wheels -> `slim`), no compilers/git/shells.",
    "Pin base images by `@sha256` digest, set non-root `USER` before exec-form `CMD`, and maintain strict `.dockerignore` hygiene.",
    "Use BuildKit `--mount=type=cache` for speed and `--mount=type=secret` for private tokens—**never** `ARG` or `ENV`.",
    "Harden runtime (`--read-only` + `tmpfs`, `--cap-drop=ALL`, no `docker.sock`), scan with Trivy/Scout, emit SBOMs, sign images, and rebuild immutably.",
    "Inspect `docker history`, run Compose stacks with healthchecks + `SIGTERM` drain, and triage exit codes (`137`, `139`, `1`).",
  ],
  heroImage: {
    src: "/images/infra/docker-multistage-security.jpg",
    alt: "Docker Multi-Stage Security Boundary, Runtime Hardening and Exit-Code Triage",
    caption: "Container lifecycle: `.dockerignore` -> Builder stage (cache/secret mounts) -> Digest-pinned non-root Runtime -> Supply-chain gates & `SIGTERM` drain.",
  },
  prev: { href: "/kubernetes", label: "Prev: Kubernetes (Practical Backend Basics)" },
  next: { href: "/infra", label: "Next: Infra & Production Craft" },
  relatedLinks: [
    { href: "/workshops/docker", label: "Docker & Compose Live Workshop (PPT + Templates)" },
    { href: "/interview/docker", label: "Docker Interview Bank (60 Q&A)" },
  ],
  sections: [
    {
      id: "build-mechanics",
      title: "Build Mechanics & Stack-Specific Patterns",
      summary: "Multi-stage builds as a security boundary, Go static binaries vs. Python virtualenvs, digest pinning, BuildKit mounts, and .dockerignore hygiene.",
      blocks: [
        {
          type: "p",
          text: "A container image should contain **only what is needed to execute your service—nothing else**. When you compile inside a single-stage image, you ship `gcc`, `git`, `curl`, package managers, and build caches directly into production. If an attacker exploits a request handler, those tools become a ready-made post-exploitation toolkit.",
        },
        {
          type: "p",
          text: "**Multi-stage builds act as a security boundary**: Stage 1 (`builder`) compiles binaries or builds Python wheels with full toolchains; Stage 2 (runtime) starts fresh from a minimal base image and copies **only** the compiled artifact or virtual environment.",
        },
        {
          type: "h",
          text: "Go vs. Python multi-stage patterns",
        },
        {
          type: "ul",
          items: [
            "**Go (`CGO_ENABLED=0`)**: Compile a fully static binary in `golang:alpine`, then copy only that single binary into `gcr.io/distroless/static-debian12:nonroot`. Distroless has no shell (`/bin/sh`), no `apt`, and almost zero OS CVEs.",
            "**Python (`uv` / wheels -> `slim`)**: Build C-extension wheels and create `/app/.venv` inside a builder stage, then copy only `/app/.venv` and your source package into `python:3.12-slim` with a dedicated non-root `USER`.",
          ],
        },
        {
          type: "h",
          text: "Pin base images by digest & switch to non-root USER",
        },
        {
          type: "p",
          text: "Mutable tags like `python:3.12-slim` or `golang:1.25-alpine` silently change underneath you when upstream maintainers push security patches or rebuilds. Pinning the **immutable `@sha256:...` digest** guarantees two builds of the same commit produce the exact same base layers. Always switch to a non-root `USER` explicitly before `CMD` or `ENTRYPOINT` (and use JSON exec-form `[\"app\"]` so PID 1 receives `SIGTERM` directly instead of `/bin/sh -c`).",
        },
        {
          type: "code",
          lang: "dockerfile",
          label: "DOCKERFILE · Go Multi-Stage (Distroless + Digest + BuildKit Cache)",
          caption: "Resolves base digest with `docker buildx imagetools inspect`, caches Go modules/build cache via BuildKit, and runs as `nonroot`.",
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
        },
        {
          type: "code",
          lang: "dockerfile",
          label: "DOCKERFILE · Python Multi-Stage (uv venv + slim non-root)",
          caption: "Builds the `.venv` in stage 1, copies only runtime artifacts into `python:3.12-slim`, and uses exec-form `CMD` for clean `SIGTERM` handling.",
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
        },
        {
          type: "h",
          text: "BuildKit secret mounts vs. ARG/ENV leaks & .dockerignore hygiene",
        },
        {
          type: "p",
          text: "If your build pulls private Go modules or private PyPI packages, **never** pass credentials via `ARG` or `ENV`—even if you unset them later, they remain readable forever in `docker history` and image layer metadata. Instead, use BuildKit's **`--mount=type=secret`**, which mounts the secret only into the single `RUN` step without writing it to any layer. Pair this with a strict **`.dockerignore`** excluding `.git`, `.env*`, private keys, local `.venv`/`node_modules`, and test artifacts so sensitive local files never enter the build context.",
        },
        {
          type: "code",
          lang: "dockerfile",
          label: "DOCKERFILE · BuildKit Secret Mount + .dockerignore",
          caption: "Mount `.netrc` or `pip.conf` ephemerally during dependency install (`docker build --secret id=netrc,src=$HOME/.netrc .`).",
          code: `# syntax=docker/dockerfile:1
FROM golang:1.25-alpine AS builder
WORKDIR /src
COPY go.mod go.sum ./
RUN --mount=type=secret,id=netrc,target=/root/.netrc \\
    --mount=type=cache,target=/go/pkg/mod \\
    GOPRIVATE=github.com/my-org/* go mod download`,
        },
        {
          type: "code",
          lang: "plaintext",
          label: "TEXT · .dockerignore",
          caption: "Keep build contexts fast and leak-free by ignoring VCS metadata, env files, and local caches.",
          code: `.git
.gitignore
.env
.env.*
*.pem
*.key
.venv/
__pycache__/
node_modules/
dist/
coverage/
tests/`,
        },
      ],
    },
    {
      id: "container-security",
      title: "Container Security & Supply-Chain Gates",
      summary: "Why exposing docker.sock equals host root, runtime hardening flags, CI vulnerability/SBOM/signing gates, and immutable rebuilds.",
      blocks: [
        {
          type: "callout",
          tone: "trap",
          title: "Never expose /var/run/docker.sock inside a container",
          text: "The Docker daemon runs with root privileges on the host. Mounting `/var/run/docker.sock` inside a container lets any process in that container call the Docker API to start a `--privileged -v /:/host` container—effectively handing out instant **host-level root control**.",
        },
        {
          type: "h",
          text: "Runtime hardening defaults",
        },
        {
          type: "p",
          text: "Treat containers as disposable, least-privilege sandboxes. Even if an application dependency has a remote code execution flaw, runtime hardening sharply limits what an attacker can touch:",
        },
        {
          type: "ul",
          items: [
            "**Non-root execution (`--user 10001:10001`)**: Process cannot modify system files or escalate easily.",
            "**Read-only root filesystem (`--read-only`)**: Prevents attackers from downloading scripts or overwriting app files; grant a small memory-backed `--tmpfs /tmp:rw,noexec,nosuid,size=64m` if temporary files are needed.",
            "**Drop all Linux capabilities (`--cap-drop=ALL`) + no privilege escalation (`--security-opt=no-new-privileges:true`)**: Strips unnecessary kernel capabilities (`NET_RAW`, `CHOWN`, etc.) and blocks setuid binaries from gaining privileges.",
          ],
        },
        {
          type: "code",
          lang: "bash",
          label: "BASH · Hardened Runtime + CI Supply-Chain Gates",
          caption: "Run containers locked down locally, and gate CI builds with Dockerfile linting, vulnerability scanning, SBOM generation, and cryptographic image signing.",
          code: `# Hardened container execution
docker run --rm -p 8080:8080 \\
  --user 10001:10001 \\
  --read-only \\
  --tmpfs /tmp:rw,noexec,nosuid,size=64m \\
  --cap-drop=ALL \\
  --security-opt=no-new-privileges:true \\
  orders-api:local

# CI supply-chain gates: lint -> scan -> SBOM -> sign/verify
hadolint Dockerfile
trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 orders-api:local
# (or: docker scout cves --exit-code --only-severity critical,high orders-api:local)
trivy image --format spdx-json --output sbom.spdx.json orders-api:local
cosign sign --yes ghcr.io/my-org/orders-api@sha256:4f8a2b1c...
cosign verify ghcr.io/my-org/orders-api@sha256:4f8a2b1c...`,
        },
        {
          type: "callout",
          tone: "rule",
          title: "Immutable rebuilds over in-place patching",
          text: "Never `docker exec` into a running container to run `apt-get upgrade` or edit config files. Patch the base image digest or dependency lockfile in Git, rebuild cleanly in CI, re-scan/re-sign, and redeploy—so every running instance matches its audited SBOM and rolls back deterministically.",
        },
      ],
    },
    {
      id: "debugging-local-ops",
      title: "Debugging & Local Ops (What Interviews Probe)",
      summary: "Layer/size inspection with docker history, realistic Compose stacks with healthchecks & SIGTERM drain, and exit-code triage.",
      blocks: [
        {
          type: "h",
          text: "1. Layer & size inspection",
        },
        {
          type: "p",
          text: "When an image balloons to 1.4 GB or fails a security audit, run **`docker history --no-trunc <image>`** and `docker images`. `docker history` shows the exact command and byte size added by every layer—immediately exposing forgotten `COPY . .` build caches, uncleaned `apt` lists, or accidentally baked `ARG`/`ENV` secrets.",
        },
        {
          type: "h",
          text: "2. Compose for realistic locals + graceful SIGTERM shutdown",
        },
        {
          type: "p",
          text: "Do not test your backend against SQLite mocks when production runs PostgreSQL and Redis. Use **`compose.yaml`** with **`healthcheck`**, **`depends_on: condition: service_healthy`**, and **`stop_grace_period`** so your local environment mirrors production startup dependencies, runtime hardening, and `SIGTERM` graceful connection draining.",
        },
        {
          type: "code",
          lang: "yaml",
          label: "YAML · compose.yaml (App + Postgres + Redis + Healthchecks)",
          caption: "Ensures Postgres and Redis pass real healthchecks before `api` boots, and mirrors non-root/read-only hardening locally.",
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
    build: .
    ports: ["8080:8080"]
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
          type: "h",
          text: "3. Exit-code triage before touching cluster configs",
        },
        {
          type: "p",
          text: "Before tweaking Kubernetes probes or node groups, read the container's exact exit code (`docker inspect <cid> --format='{{.State.ExitCode}} OOM={{.State.OOMKilled}}'`). Three exit codes cover the vast majority of container failures:",
        },
        {
          type: "table",
          caption: "Container Exit-Code Triage",
          headers: ["Exit Code", "Signal / Meaning", "How to Diagnose & Fix"],
          rows: [
            ["**`137`**", "`128 + 9` (**`SIGKILL`**) — most often **OOMKilled** or ignored `SIGTERM`", "Check `OOMKilled`: if `true`, raise memory limit or set `GOMEMLIMIT`; if `false`, your PID 1 ignored `SIGTERM` and Docker/K8s killed it after the grace period"],
            ["**`139`**", "`128 + 11` (**`SIGSEGV`**) — Segmentation fault", "Commonly ABI mismatch (e.g., copying Alpine `musl` C-extension wheels into a `glibc` Debian slim runtime) or native memory bug"],
            ["**`1`**", "Application startup or runtime error", "Read `docker logs <cid>` — missing env var, refused DB connection, port conflict, or uncaught startup exception"],
            ["**`126` / `127`**", "Not executable / binary or dynamic loader missing", "Check file execute bit (`+x`), non-root `USER` permissions, or missing `CGO_ENABLED=0` in `distroless/static`"],
          ],
        },
      ],
    },
    {
      id: "checkpoint",
      title: "Hands-On Checkpoint",
      summary: "Harden a Go or Python Dockerfile, scan with Trivy, and verify zero-drop SIGTERM shutdown under an active HTTP request.",
      blocks: [
        {
          type: "callout",
          tone: "checkpoint",
          title: "Hands-On Checkpoint: Multi-Stage Hardening + Trivy + SIGTERM Proof",
          text: "Validate your container end-to-end on your laptop before deploying to any cluster:",
          items: [
            "Harden one Go or Python `Dockerfile` into a **multi-stage, digest-pinned, non-root** build with a `.dockerignore` and a BuildKit `--mount=type=secret`.",
            "Inspect `docker history --no-trunc <image>` and `docker inspect --format='{{.Config.User}}'` to confirm small size, non-root user, and zero leaked build secrets.",
            "Run `trivy image --severity HIGH,CRITICAL --ignore-unfixed <image>` locally and resolve any fixable findings.",
            "Start the container with `--read-only --cap-drop=ALL --security-opt=no-new-privileges:true`, send an in-flight slow HTTP request, run `docker stop -t 15 <cid>` (`SIGTERM`), and verify the request completes with `HTTP 200` and container exit code `0`.",
          ],
        },
        {
          type: "code",
          lang: "bash",
          label: "BASH · Local Checkpoint Verification",
          caption: "Run this sequence to prove build hygiene, CVE scan pass, and graceful `SIGTERM` drain.",
          code: `DOCKER_BUILDKIT=1 docker build --secret id=netrc,src=$HOME/.netrc -t orders-api:hardened .
docker history --no-trunc orders-api:hardened
trivy image --severity HIGH,CRITICAL --ignore-unfixed orders-api:hardened

CID=$(docker run -d -p 8080:8080 --read-only --tmpfs /tmp:rw,noexec,nosuid,size=64m --cap-drop=ALL --security-opt=no-new-privileges:true orders-api:hardened)
curl -sS -w "HTTP %{http_code}\\n" http://localhost:8080/slow &
sleep 0.3
time docker stop -t 15 "$CID"
wait
docker inspect "$CID" --format='ExitCode={{.State.ExitCode}}'
docker rm "$CID"`,
        },
      ],
    },
  ],
};
