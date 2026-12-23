import type { WorkshopDeck } from "./types";

export const dockerWorkshop: WorkshopDeck = {
  slug: "docker",
  eyebrow: "Live Workshop · Interactive Deck & Templates Vault",
  title: "Docker & Compose Live Workshop: Build, Harden & Debug",
  subtitle:
    "Containerize the same `team-notes-api` project step-by-step—mastering every Dockerfile instruction, multi-stage builds, BuildKit secret mounts, Compose anatomy (App + Postgres + Redis), live SIGTERM drain, exit-code triage, and copy-ready templates.",
  accent: "emerald",
  starterProject: {
    name: "team-notes-api (Containerized)",
    summary:
      "Take the exact `team-notes-api` repo from the Git workshop, start from a naive 900 MB Dockerfile, harden it into a minimal non-root multi-stage image, and wire it to PostgreSQL + Redis in Docker Compose.",
    files: [
      { path: "Dockerfile", role: "Multi-stage build (builder -> non-root runtime)" },
      { path: ".dockerignore", role: "Keep .git, .env, .venv out of build context" },
      { path: "compose.yaml", role: "API + Postgres + Redis + healthchecks" },
      { path: "app.py / main.go", role: "Graceful SIGTERM + /healthz /readyz" },
    ],
  },
  relatedLinks: [
    { href: "/workshops/git-github", label: "Prev Workshop: Git & GitHub Live Lab" },
    { href: "/docker", label: "Docker Learning Guide" },
    { href: "/interview/docker", label: "Docker 60-Q&A Interview Bank" },
  ],
  slides: [
    {
      id: "why-containers",
      part: "Part 1 · Mental Model",
      title: "Why Docker? Containers vs. VMs Under the Hood",
      subtitle: "Kill 'works on my machine'—and know the two Linux kernel primitives interviewers ask about.",
      duration: "6 min",
      why: "Explaining namespaces vs. cgroups + copy-on-write layers is a classic backend & DevOps screen opener.",
      speakerNotes:
        "Contrast a VM (full guest OS + hypervisor, GBs, boots in minutes) with a Container (shares host Linux kernel, MBs, boots in milliseconds). Explain that Docker Desktop on macOS/Windows runs a tiny hidden Linux VM.",
      blocks: [
        {
          type: "table",
          caption: "Container Building Blocks in Linux",
          headers: ["Kernel / Engine Primitive", "What It Controls", "Everyday Impact"],
          rows: [
            ["**Namespaces** (`pid`, `net`, `mnt`, `uts`, `user`)", "**Visibility isolation** — what processes, ports, and files a container can see", "Each container gets its own `localhost` and PID 1"],
            ["**cgroups** (Control Groups)", "**Resource metering** — hard limits on CPU, RAM, and PIDs", "Exceeding memory limit triggers `OOMKill` (Exit 137)"],
            ["**Overlay2 (UnionFS)**", "**Stacked read-only image layers** + 1 thin writable container layer", "Unchanged base/dependency layers are shared and cached across builds"],
          ],
        },
        {
          type: "callout",
          tone: "interview",
          title: "Image vs. Container in one sentence",
          text: "An **Image** is an immutable, read-only stack of filesystem layers + config JSON (like a class). A **Container** is a live running process with a thin ephemeral writable layer mounted on top of that image (like an instance).",
        },
      ],
    },
    {
      id: "dockerfile-anatomy",
      part: "Part 2 · Dockerfile Anatomy",
      title: "Every Dockerfile Instruction Explained (What to Use & Avoid)",
      subtitle: "Understand what `FROM`, `WORKDIR`, `COPY`, `RUN`, `ARG`, `ENV`, `USER`, `ENTRYPOINT`, and `CMD` actually do.",
      duration: "9 min",
      why: "You cannot write clean Dockerfiles for new services until you know how each instruction builds layers or sets metadata.",
      speakerNotes:
        "Walk down the table top-to-bottom. Highlight the 3 most misunderstood keywords: `EXPOSE` does NOT publish ports, `ADD` has hidden tar/URL magic (prefer `COPY`), and shell-form `CMD` breaks `SIGTERM`!",
      blocks: [
        {
          type: "table",
          caption: "Complete Dockerfile Keywords Reference",
          headers: ["Instruction", "Purpose", "Production Best Practice / Trap"],
          rows: [
            ["`FROM <img@sha256> AS builder`", "Sets base image & names build stage", "Pin `@sha256:` digests; name Stage 1 `AS builder`"],
            ["`WORKDIR /app`", "Sets working dir (creates if missing)", "Never use `RUN cd /app` — it resets on the next `RUN`"],
            ["`COPY src/ ./src/`", "Copies files from build context or `--from=builder`", "Prefer `COPY` over `ADD` (avoid accidental tar/URL fetch); use `--chown=app:app`"],
            ["`RUN <cmd>`", "Executes command at **build time**, commits layer", "Chain `apt-get update && install && rm -rf /var/lib/apt/lists/*` in one `RUN`"],
            ["`ARG KEY=val`", "Build-time variable (gone at runtime)", "**Never** put secrets in `ARG`—still visible in `docker history`!"],
            ["`ENV PATH=...`", "Runtime environment variable", "Persists into container; set `PYTHONUNBUFFERED=1`"],
            ["`USER 10001:10001`", "Switches runtime UID/GID", "Always drop `root` before `CMD`/`ENTRYPOINT`"],
            ["`EXPOSE 8080`", "Documentation metadata only", "Does **not** open host ports—you still need `-p 8080:8080`"],
            ["`HEALTHCHECK`", "Docker/Compose readiness check", "Keep interval sensible (`10s`); K8s ignores it and uses `readinessProbe`"],
            ["`ENTRYPOINT` + `CMD`", "Executable + default args", "**Always use JSON exec form** `[\"uvicorn\", ...]` so PID 1 gets `SIGTERM`!"],
          ],
        },
      ],
    },
    {
      id: "lab-multistage",
      part: "Part 3 · Live Build Lab",
      title: "Live Lab 1: Naive Dockerfile -> Hardened Multi-Stage Build",
      subtitle: "Build a bloated single-stage image first, inspect its waste, then refactor into a slim non-root multi-stage build.",
      duration: "10 min",
      why: "Multi-stage builds shrink images 5–40x AND remove compilers, `git`, and shells from production.",
      speakerNotes:
        "Have your friends run `docker images` and `docker history` after Step 1 vs Step 2 so they see the dramatic size drop and non-root `USER`!",
      blocks: [
        {
          type: "twoPlayer",
          scenario: "Host builds naive vs. hardened Dockerfile; Friend inspects layers & verifies non-root",
          hostTitle: "You (Step 1: Naive vs Step 2: Hardened)",
          hostSteps: [
            {
              label: "Watch what goes wrong with a naive Dockerfile + missing `.dockerignore`",
              lang: "dockerfile",
              code: `# BAD: ships build tools, runs as root, copies .git & .env!
FROM python:3.12
WORKDIR /app
COPY . .
RUN pip install -r requirements.txt
CMD uvicorn app:app --host 0.0.0.0 --port 8000`,
            },
            {
              label: "Add `.dockerignore`, switch to Multi-Stage + Non-Root + Exec `CMD`",
              lang: "dockerfile",
              code: `# syntax=docker/dockerfile:1
FROM python:3.12-slim AS builder
WORKDIR /app
RUN pip install --no-cache-dir uv
COPY pyproject.toml uv.lock ./
RUN --mount=type=cache,target=/root/.cache/uv \\
    uv sync --frozen --no-dev --no-install-project

FROM python:3.12-slim
RUN useradd --uid 10001 --create-home appuser
WORKDIR /app
COPY --from=builder --chown=appuser:appuser /app/.venv /app/.venv
COPY --chown=appuser:appuser . .
ENV PATH="/app/.venv/bin:$PATH" PYTHONUNBUFFERED=1
USER appuser
EXPOSE 8000
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]`,
            },
          ],
          friendTitle: "Friend (Audit & Verify)",
          friendSteps: [
            {
              label: "Build & compare size + inspect `USER` and layer history",
              lang: "bash",
              code: `DOCKER_BUILDKIT=1 docker build -t notes-api:hardened .
docker image ls notes-api
docker history --no-trunc notes-api:hardened
docker run --rm notes-api:hardened id`,
              note: "Verify `id` prints `uid=10001(appuser)`, NOT `uid=0(root)`!",
            },
          ],
        },
      ],
    },
    {
      id: "layer-cache-traps",
      part: "Part 4 · Cache & Layer Traps",
      title: "4 Layer Traps That Bloat Images & Bust Caches",
      subtitle: "Fix `COPY . .` ordering, Overlay2 `rm` ghosts, `chown -R` duplication, and `alpine` ABI segfaults.",
      duration: "7 min",
      why: "These exact 4 bugs waste CI minutes and double image sizes on real engineering teams.",
      speakerNotes:
        "Show how `COPY . .` before `pip install`/`go mod download` forces full reinstall on every 1-line edit in `app.py`.",
      blocks: [
        {
          type: "ul",
          items: [
            "**Trap 1 — `COPY . .` too early**: Copy `go.mod`/`go.sum` or `pyproject.toml`/`uv.lock` FIRST, install dependencies, THEN `COPY` source code.",
            "**Trap 2 — `RUN rm big.tar` in the next `RUN`**: Overlay2 layers are append-only! Deleting a file in a later `RUN` only hides it—the bytes remain in the earlier layer. Download, unpack, and delete in **one single `RUN`**.",
            "**Trap 3 — `RUN chown -R appuser /app`**: Chowning copied files in a separate `RUN` duplicates every file into a new layer, doubling image size! Use `COPY --chown=appuser:appuser` instead.",
            "**Trap 4 — Copying Alpine (`musl`) Python wheels onto Debian (`glibc`)**: Fails or segfaults (`Exit 139`). Match builder & runtime OS families!",
          ],
        },
      ],
    },
    {
      id: "buildkit-secrets",
      part: "Part 5 · BuildKit Secrets",
      title: "Live Leak Demo: Why `ARG` Leaks & `--mount=type=secret` Saves You",
      subtitle: "Bake an `ARG` token to prove it survives in `docker history`, then replace it with BuildKit secret mounts.",
      duration: "7 min",
      why: "One of the highest-signal container security questions in backend & platform interviews.",
      speakerNotes:
        "Live-run `docker history --no-trunc` on an `ARG`-based build so everyone sees the secret token printed right on screen—that visual shock makes the lesson unforgettable.",
      blocks: [
        {
          type: "code",
          lang: "bash",
          label: "BASH · Prove ARG Leaks -> Switch to --mount=type=secret",
          caption: "BuildKit secret mounts exist only in RAM/tmpfs during a single `RUN` step.",
          code: `# 1. Anti-pattern: ARG/ENV bakes token into image history forever!
#    Run: docker history --no-trunc leak-demo | grep TOKEN

# 2. Safe pattern in Dockerfile:
#    RUN --mount=type=secret,id=netrc,target=/root/.netrc \\
#        GOPRIVATE=github.com/my-org/* go mod download

# 3. Pass secret at build time without storing it in any layer:
DOCKER_BUILDKIT=1 docker build \\
  --secret id=netrc,src="$HOME/.netrc" \\
  -t notes-api:secure .

# 4. Also speed up rebuilds with cache mounts (excluded from final image):
#    RUN --mount=type=cache,target=/go/pkg/mod go mod download`,
        },
      ],
    },
    {
      id: "runtime-hardening",
      part: "Part 6 · Security & Scanning",
      title: "Runtime Lockdown, `docker.sock` Danger & Supply-Chain Gates",
      subtitle: "Run containers read-only with zero capabilities, never mount `docker.sock`, and scan with Trivy.",
      duration: "8 min",
      why: "Production clusters (K8s Pod Security / ECS) enforce these exact flags—test them locally first.",
      speakerNotes:
        "Explain why `-v /var/run/docker.sock:/var/run/docker.sock` is instant host root escape: any container can spawn `--privileged -v /:/host` and read `/host/etc/shadow`.",
      blocks: [
        {
          type: "code",
          lang: "bash",
          label: "BASH · Hardened Run Flags + Trivy + SBOM + Cosign",
          caption: "Test your app under read-only rootfs locally before Kubernetes rejects your `/tmp` writes!",
          code: `# 1. Locked-down runtime execution:
docker run --rm -p 8000:8000 \\
  --user 10001:10001 \\
  --read-only \\
  --tmpfs /tmp:rw,noexec,nosuid,size=64m \\
  --cap-drop=ALL \\
  --security-opt=no-new-privileges:true \\
  notes-api:hardened

# 2. Lint Dockerfile + CVE scan + SBOM + Sign:
hadolint Dockerfile
trivy image --severity HIGH,CRITICAL --ignore-unfixed notes-api:hardened
trivy image --format spdx-json --output sbom.spdx.json notes-api:hardened`,
        },
        {
          type: "callout",
          tone: "trap",
          title: "Never mount `/var/run/docker.sock` & never patch live containers",
          text: "Mounting `docker.sock` gives the container root control over the host daemon. And never `docker exec` to run `apt-get upgrade`—always rebuild immutably from an updated base digest.",
        },
      ],
    },
    {
      id: "compose-anatomy",
      part: "Part 7 · Compose Anatomy",
      title: "Docker Compose Anatomy: Every Field Explained",
      subtitle: "Understand `name`, `services`, `build`, `ports`, `volumes`, `networks`, `depends_on`, `healthcheck`, and `restart`.",
      duration: "9 min",
      why: "Every local multi-service dev environment (App + Postgres + Redis + Worker) runs on `compose.yaml`.",
      speakerNotes:
        "Point out the Templates tab where they can copy the complete annotated `compose.yaml` reference! Emphasize `name:` (sets project prefix cleanly), `service_healthy` vs plain `depends_on`, and omitting `container_name` when scaling.",
      blocks: [
        {
          type: "table",
          caption: "Core `compose.yaml` Options Reference",
          headers: ["Key", "What It Configures", "Practical Tip / Gotcha"],
          rows: [
            ["`name: notes-stack`", "Top-level Compose project name", "Prefixes networks/volumes cleanly regardless of folder name"],
            ["`services.<svc>.build`", "`context`, `dockerfile`, `target`, `args`", "Use `target: dev` vs `target: prod` from one multi-stage Dockerfile"],
            ["`image:`", "Registry image (`postgres:16-alpine`)", "Combine `image:` + `build:` to name/tag your locally built image"],
            ["`container_name:`", "Fixed container name", "**Omit** if you ever want `docker compose up --scale api=3`"],
            ["`ports:` vs `expose:`", "`ports` publishes to host (`8000:8000`); `expose` is internal-only", "Never publish Postgres `5432:5432` in prod—use internal networks"],
            ["`environment` / `env_file`", "Injects runtime env vars", "Keep `.env` out of Git; commit `.env.example`"],
            ["`volumes:`", "Named (`pgdata:/var/lib/postgresql/data`), Bind (`./:/app`), `tmpfs`", "Named volumes survive `compose down`; `compose down -v` deletes them!"],
            ["`networks:`", "Private bridge DNS (`postgres:5432`)", "Set `internal: true` on backend-only DB networks"],
            ["`depends_on` + `healthcheck`", "Startup order gated on real readiness", "`condition: service_healthy` waits for `pg_isready`, not just PID start"],
            ["`restart:`", "`no`, `always`, `unless-stopped`, `on-failure`", "Use `unless-stopped` for local daemons"],
            ["`stop_grace_period`", "Wait time between `SIGTERM` and `SIGKILL`", "Set `15s`–`30s` to match app shutdown drain"],
          ],
        },
      ],
    },
    {
      id: "lab-compose-stack",
      part: "Part 8 · Live Compose Lab",
      title: "Live Lab 2: Wire App + PostgreSQL + Redis in Compose",
      subtitle: "Boot the full stack, see why `localhost:5432` fails inside containers, and persist DB data across restarts.",
      duration: "10 min",
      why: "Mirrors real production dependencies locally instead of mocking DBs with SQLite.",
      speakerNotes:
        "Show `docker compose ps` waiting on `(healthy)` for Postgres and Redis before `api` even starts. Deliberately test `localhost:5432` once so they see `Connection refused` and understand container DNS (`postgres:5432`).",
      blocks: [
        {
          type: "code",
          lang: "yaml",
          label: "YAML · compose.yaml (App + Postgres + Redis)",
          caption: "Copy from the Templates tab too—notice `service_healthy`, non-root/read-only hardening, and `logging` rotation.",
          code: `name: notes-stack

services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: app
      POSTGRES_DB: notes
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d notes"]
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
      - "8000:8000"
    environment:
      DB_DSN: postgres://app:app@postgres:5432/notes
      REDIS_ADDR: redis:6379
    depends_on:
      postgres: { condition: service_healthy }
      redis: { condition: service_healthy }
    read_only: true
    tmpfs: ["/tmp:rw,noexec,nosuid,size=32m"]
    cap_drop: [ALL]
    security_opt: ["no-new-privileges:true"]
    stop_signal: SIGTERM
    stop_grace_period: 15s

volumes:
  pgdata:`,
        },
        {
          type: "code",
          lang: "bash",
          label: "BASH · Daily Compose Commands",
          caption: "Remember `--build` when code changes, and `down -v` only when you want a fresh empty database.",
          code: `docker compose up --build -d
docker compose ps
docker compose logs -f api
docker compose exec postgres psql -U app -d notes
docker compose down           # Keeps pgdata volume intact
docker compose down -v        # Wipes pgdata volume for clean reset`,
        },
      ],
    },
    {
      id: "lab-sigterm-drain",
      part: "Part 9 · Live Signal Lab",
      title: "Live Signal Lab: Graceful `SIGTERM` Drain vs. Dropped Requests",
      subtitle: "Send a slow in-flight request and run `docker stop`—compare shell-form `CMD` vs. exec-form `CMD`.",
      duration: "8 min",
      why: "This is the root cause behind 502 Bad Gateways during deployments in Docker, ECS, and Kubernetes.",
      speakerNotes:
        "Run the slow curl in background (`&`), immediately run `time docker stop -t 15`. With shell-form `CMD`, it hangs 15s and kills the request (`137`). With exec-form `CMD`, `uvicorn` drains and exits in ~3s (`0`)!",
      blocks: [
        {
          type: "code",
          lang: "bash",
          label: "BASH · Live Zero-Drop SIGTERM Proof",
          caption: "Verify `curl` returns `HTTP 200` and container exits `0` cleanly.",
          code: `CID=$(docker run -d -p 8000:8000 notes-api:hardened)

# Simulate an active 3-second checkout/DB request, then immediately stop container:
curl -sS -w "HTTP %{http_code}\\n" http://localhost:8000/slow &
sleep 0.3
time docker stop -t 15 "$CID"
wait

docker inspect "$CID" --format='ExitCode={{.State.ExitCode}}'
docker rm "$CID"`,
          expectedOutput: `HTTP 200
real    0m3.12s     # Drained the 3s request and exited immediately — didn't hang 15s!
ExitCode=0`,
        },
      ],
    },
    {
      id: "debugging-exit-codes",
      part: "Part 10 · Live Debugging",
      title: "Container Debugging & Exit-Code Triage (`137` vs `139` vs `1`)",
      subtitle: "Diagnose crashed containers in 15 seconds using `docker logs`, `inspect`, `stats`, and exit codes.",
      duration: "7 min",
      why: "Every container outage maps back to an exit code—diagnose here before touching Kubernetes YAML.",
      speakerNotes:
        "Trigger a quick OOM (`docker run --memory=32m ...`) or missing env var (`Exit 1`) live and run `docker inspect` to show `OOMKilled=true` + `ExitCode=137`.",
      blocks: [
        {
          type: "table",
          caption: "Container Exit-Code Cheat Table",
          headers: ["Exit Code", "Signal / Cause", "First Command & Fix"],
          rows: [
            ["`0`", "Clean exit / graceful `SIGTERM`", "Normal completion"],
            ["`1` / `2`", "App startup crash / bad CLI flag", "`docker logs <cid>` -> missing env var or refused DB"],
            ["`126` / `127`", "Permission denied / missing binary or `libc`", "Check `+x`, `USER` perms, or `CGO_ENABLED=0` for `distroless`"],
            ["`137`", "`SIGKILL` (`128+9`) — **OOMKilled** or ignored `SIGTERM`", "`docker inspect`: `OOMKilled=true` -> raise RAM; `false` -> fix PID 1 `CMD` exec form"],
            ["`139`", "`SIGSEGV` (`128+11`) — Segmentation fault", "Check `musl` (Alpine) vs `glibc` (Slim) native wheel ABI mismatch"],
            ["`143`", "`SIGTERM` (`128+15`) unhandled", "App died immediately on `SIGTERM` instead of draining requests"],
          ],
        },
        {
          type: "code",
          lang: "bash",
          label: "BASH · 4-Command Local Triage Loop",
          code: `docker ps -a --no-trunc
docker logs --tail=100 <cid>
docker inspect <cid> --format='Exit={{.State.ExitCode}} OOM={{.State.OOMKilled}} Err={{.State.Error}}'
docker stats --no-stream`,
        },
      ],
    },
    {
      id: "production-wrapup",
      part: "Part 11 · Production & Interviews",
      title: "Production Checklist & Rapid-Fire Interview Check",
      subtitle: "Turn everything from today's workshop into a repeatable checklist for work and interviews.",
      duration: "5 min",
      why: "Recaps the exact habits interviewers look for when reviewing your Dockerfile and Compose setup.",
      speakerNotes:
        "Point friends to the **Copy-Ready Templates** tab so they can copy the Master Dockerfile, Python/Go/Node templates, `.dockerignore`, and Master `compose.yaml` for their own projects.",
      blocks: [
        {
          type: "ul",
          items: [
            "**Build hygiene**: `.dockerignore` + multi-stage build + `@sha256` digest pin + `--mount=type=cache` + `--mount=type=secret` (never `ARG`/`ENV`).",
            "**Runtime hygiene**: non-root `USER` + exec-form `CMD`/`ENTRYPOINT` + `--read-only` + `tmpfs /tmp` + `--cap-drop=ALL` + `no-new-privileges` + NO `docker.sock` mount.",
            "**Supply-chain & ops**: `hadolint` + `trivy` + SBOM + `cosign` + `json-file` log rotation (`max-size`, `max-file`) + immutable rebuilds.",
          ],
        },
      ],
      interviewCheck: {
        q: "Why does `docker compose` fail with `No space left on device` on a long-running VM even when images are small?",
        a: "Docker's default `json-file` logging driver writes unbounded stdout/stderr logs in `/var/lib/docker/containers/` unless `max-size` and `max-file` log rotation options are configured.",
      },
    },
  ],
  templates: [
    {
      id: "master-dockerfile",
      title: "Master Dockerfile Reference Template (All Common Options Annotated)",
      filename: "Dockerfile",
      category: "Dockerfile · Complete Template",
      desc: "A copy-ready master blueprint showing every major Dockerfile instruction, BuildKit mount, and security best practice—delete what your stack doesn't need.",
      lang: "dockerfile",
      code: `# syntax=docker/dockerfile:1

# ── STAGE 1: BUILDER (compilers, package managers, private tokens stay here) ──
ARG BASE_IMAGE=python:3.12-slim
FROM --platform=$BUILDPLATFORM \${BASE_IMAGE} AS builder

WORKDIR /build

# Build-only argument (never use ARG for secrets!)
ARG APP_ENV=production

# Copy ONLY dependency manifests first for layer caching
COPY pyproject.toml uv.lock ./

# Fast rebuild cache + safe ephemeral secret mount (never baked into layers)
RUN --mount=type=cache,target=/root/.cache/uv \\
    --mount=type=secret,id=netrc,target=/root/.netrc \\
    pip install --no-cache-dir uv && uv sync --frozen --no-dev --no-install-project

# Now copy application source code
COPY app/ ./app/

# ── STAGE 2: RUNTIME (minimal OS, non-root user, zero build tools) ──
FROM \${BASE_IMAGE} AS runtime

# Optional OCI metadata labels (keep near bottom so they don't bust build cache)
ARG GIT_SHA=dev
LABEL org.opencontainers.image.revision="\${GIT_SHA}" \\
      org.opencontainers.image.source="https://github.com/org/repo"

# Create deterministic non-root user & group
RUN groupadd --gid 10001 appgroup && \\
    useradd --uid 10001 --gid appgroup --create-home --shell /usr/sbin/nologin appuser

WORKDIR /app

# Copy ONLY runtime artifacts with proper ownership (avoids duplicate chown layer!)
COPY --from=builder --chown=appuser:appgroup /build/.venv /app/.venv
COPY --from=builder --chown=appuser:appgroup /build/app ./app

# Runtime environment defaults (never secrets)
ENV PATH="/app/.venv/bin:$PATH" \\
    PYTHONDONTWRITEBYTECODE=1 \\
    PYTHONUNBUFFERED=1 \\
    PORT=8000

# Drop root privileges BEFORE entrypoint/cmd
USER appuser:appgroup

# Documentation metadata only (does not publish port by itself)
EXPOSE 8000

# Graceful shutdown signal (default is SIGTERM)
STOPSIGNAL SIGTERM

# Optional container healthcheck for Docker / Compose
HEALTHCHECK --interval=15s --timeout=3s --start-period=10s --retries=3 \\
  CMD ["python", "-c", "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/healthz')"]

# ALWAYS use JSON exec form so PID 1 receives SIGTERM directly!
ENTRYPOINT ["uvicorn", "app.main:app"]
CMD ["--host", "0.0.0.0", "--port", "8000"]`,
      optionsBreakdown: [
        { key: "# syntax=docker/dockerfile:1", meaning: "Enables BuildKit features (`--mount=type=cache`, `--mount=type=secret`, heredocs)." },
        { key: "FROM ... AS builder", meaning: "Starts Stage 1. Pin `@sha256:...` digests in production so base tags never drift." },
        { key: "WORKDIR /app", meaning: "Creates and sets active directory for subsequent `COPY`, `RUN`, `CMD`." },
        { key: "COPY --from=builder --chown=...", meaning: "Copies artifacts across stages with final ownership in 1 layer (no `RUN chown -R` bloat)." },
        { key: "RUN --mount=type=cache", meaning: "Persists compiler/package cache on host without bloating the final image." },
        { key: "RUN --mount=type=secret", meaning: "Injects private registry/SSH credentials for a single `RUN` only (zero trace in `docker history`)." },
        { key: "ARG vs ENV", meaning: "`ARG` exists at build time only; `ENV` persists at runtime. **Never** put passwords/tokens in either." },
        { key: "USER appuser:appgroup", meaning: "Switches container runtime UID/GID away from `root`." },
        { key: "EXPOSE 8000", meaning: "Documents listening port; still publish with `-p 8000:8000` or Compose `ports:`." },
        { key: "STOPSIGNAL SIGTERM", meaning: "Signal sent by `docker stop` (use `SIGQUIT` for Nginx, `SIGTERM` for Go/Python/Node)." },
        { key: "ENTRYPOINT + CMD", meaning: "Fixed executable + overridable default args; always use JSON exec array `[\"bin\", \"arg\"]`." },
      ],
    },
    {
      id: "go-dockerfile-template",
      title: "Go Multi-Stage Production Dockerfile (Static Binary + Distroless)",
      filename: "Dockerfile.go",
      category: "Dockerfile · Go",
      desc: "Produces a ~15–25 MB image with no shell, no `apt`, and static binary execution as `nonroot`.",
      lang: "dockerfile",
      code: `# syntax=docker/dockerfile:1
FROM golang:1.25-alpine AS builder
WORKDIR /src

COPY go.mod go.sum ./
RUN --mount=type=cache,target=/go/pkg/mod \\
    go mod download

COPY . .
RUN --mount=type=cache,target=/go/pkg/mod \\
    --mount=type=cache,target=/root/.cache/go-build \\
    CGO_ENABLED=0 GOOS=linux GOARCH=amd64 \\
    go build -trimpath -ldflags="-s -w" -o /out/api ./cmd/api

FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=builder /out/api /api
USER nonroot:nonroot
EXPOSE 8080
ENTRYPOINT ["/api"]`,
    },
    {
      id: "node-dockerfile-template",
      title: "Node.js / Next.js Multi-Stage Dockerfile (Non-Root)",
      filename: "Dockerfile.node",
      category: "Dockerfile · Node",
      desc: "Uses `npm ci` + build stage, copies only production deps/standalone output into `node:22-alpine` as `node` user.",
      lang: "dockerfile",
      code: `# syntax=docker/dockerfile:1
FROM node:22-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \\
    npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder --chown=node:node /app/node_modules ./node_modules
COPY --from=builder --chown=node:node /app/dist ./dist
COPY --from=builder --chown=node:node /app/package.json ./package.json
USER node
EXPOSE 3000
CMD ["node", "dist/server.js"]`,
    },
    {
      id: "dockerignore-template",
      title: "Master .dockerignore Template",
      filename: ".dockerignore",
      category: ".dockerignore",
      desc: "Keep `.git`, `.env*`, keys, local caches, and tests out of build context uploads and accidental `COPY . .` layers.",
      lang: "plaintext",
      code: `.git
.gitignore
.github
.env
.env.*
*.pem
*.key
*.log
.venv/
__pycache__/
*.pyc
node_modules/
dist/
build/
coverage/
tests/
Dockerfile*
compose*.yaml
docker-compose*.yml
README.md`,
    },
    {
      id: "master-compose",
      title: "Master compose.yaml Reference Template (All Common Options Annotated)",
      filename: "compose.yaml",
      category: "Docker Compose · Complete Template",
      desc: "Copy-ready multi-service stack (API + Worker + Postgres + Redis) demonstrating every key Compose option: `build`, `ports`, `volumes`, `networks`, `healthcheck`, `depends_on`, `resources`, `logging`, `profiles`, and security hardening.",
      lang: "yaml",
      code: `name: app-stack

services:
  postgres:
    image: postgres:16-alpine
    restart: unless-stopped
    environment:
      POSTGRES_USER: \${DB_USER:-app}
      POSTGRES_PASSWORD: \${DB_PASS:-app}
      POSTGRES_DB: \${DB_NAME:-notes}
    volumes:
      - pgdata:/var/lib/postgresql/data
      - ./db/init.sql:/docker-entrypoint-initdb.d/01-init.sql:ro
    networks:
      - backend
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U \${DB_USER:-app} -d \${DB_NAME:-notes}"]
      interval: 5s
      timeout: 3s
      retries: 5
      start_period: 10s
    logging:
      driver: json-file
      options:
        max-size: "20m"
        max-file: "3"

  redis:
    image: redis:7-alpine
    command: ["redis-server", "--save", "60", "1"]
    restart: unless-stopped
    volumes:
      - redisdata:/data
    networks:
      - backend
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 5

  api:
    build:
      context: .
      dockerfile: Dockerfile
      target: runtime
      args:
        GIT_SHA: \${GIT_SHA:-local}
    image: notes-api:local
    restart: unless-stopped
    ports:
      - "8000:8000"                 # host:container (omit if behind reverse proxy)
    env_file:
      - path: .env
        required: false
    environment:
      DB_DSN: postgres://\${DB_USER:-app}:\${DB_PASS:-app}@postgres:5432/\${DB_NAME:-notes}
      REDIS_ADDR: redis:6379
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    networks:
      - frontend
      - backend
    # Security & runtime hardening
    user: "10001:10001"
    read_only: true
    tmpfs:
      - /tmp:rw,noexec,nosuid,size=64m
    cap_drop:
      - ALL
    security_opt:
      - no-new-privileges:true
    # Graceful SIGTERM drain
    stop_signal: SIGTERM
    stop_grace_period: 15s
    # Resource caps
    deploy:
      resources:
        limits:
          cpus: "1.0"
          memory: 512M
        reservations:
          memory: 128M
    logging:
      driver: json-file
      options:
        max-size: "20m"
        max-file: "3"

  worker:
    build:
      context: .
      dockerfile: Dockerfile
      target: runtime
    command: ["python", "-m", "app.worker"]
    profiles: ["workers"]           # Start only with: docker compose --profile workers up
    depends_on:
      postgres: { condition: service_healthy }
      redis: { condition: service_healthy }
    networks:
      - backend

volumes:
  pgdata:                           # Persistent named volume managed by Docker
  redisdata:

networks:
  frontend:
    driver: bridge
  backend:
    driver: bridge
    internal: true                  # Isolates DB/Redis from direct internet egress`,
      optionsBreakdown: [
        { key: "name:", meaning: "Top-level project identifier (prefixes containers, networks, and volumes)." },
        { key: "build: { context, dockerfile, target, args }", meaning: "Controls where `Dockerfile` lives, which multi-stage target to stop at, and build-time `ARG`s." },
        { key: "ports: vs expose:", meaning: "`ports: [\"8000:8000\"]` binds to host; `expose: [\"8000\"]` only documents/exposes to linked Compose services." },
        { key: "env_file: + environment:", meaning: "Loads `.env` defaults and overrides with explicit service values (`environment:` wins over `env_file:`)." },
        { key: "depends_on: service_healthy", meaning: "Delays `api` startup until Postgres/Redis pass their `healthcheck` (not just container boot)." },
        { key: "volumes: (named vs :ro bind vs tmpfs)", meaning: "Named volumes persist data across `down`; `:ro` mounts read-only host files; `tmpfs` gives fast RAM scratch." },
        { key: "networks: internal: true", meaning: "Blocks external outbound internet access from DB/Redis network while allowing container DNS." },
        { key: "read_only / cap_drop / security_opt", meaning: "Mirrors Kubernetes Pod Security Standards locally so you catch permission bugs before prod." },
        { key: "deploy.resources.limits", meaning: "Sets CPU/memory limits in Compose v2 (`docker compose up`) without needing Swarm." },
        { key: "logging: max-size / max-file", meaning: "Prevents `json-file` container logs from filling up host disk over time." },
        { key: "profiles: [\"workers\"]", meaning: "Keeps optional services (seeders, workers, admin UIs) off unless `--profile workers` is passed." },
      ],
    },
  ],
};
