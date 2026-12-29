import type { LearnLesson } from "./types";

export const dockerLesson: LearnLesson = {
  slug: "docker",
  eyebrow: "Containers & Build Security · Crispy Study Guide",
  title: "Docker & Containers (Multi-Stage, Distroless, Secrets & Exit Triage)",
  subtitle:
    "Build tiny, reproducible, non-root containers for Go and Python, avoid secret leaks in image layers, enforce runtime hardening, and debug Compose stacks and exit codes (137/139).",
  accent: "emerald",
  readTime: "10 min read",
  objectives: [
    "Use **multi-stage builds** as a security boundary (`CGO_ENABLED=0` Go -> `distroless:nonroot`, Python `uv` -> `slim`).",
    "Pin base images by `@sha256` digest, use exec-form `ENTRYPOINT [\"/api\"]` (PID 1 receives `SIGTERM`), and maintain `.dockerignore`.",
    "Mount secrets with BuildKit `--mount=type=secret`—**never** `ARG` or `ENV`.",
    "Harden runtime (`--read-only`, `--cap-drop=ALL`, never mount `docker.sock`) and triage exit codes `137` / `139`.",
  ],
  heroImage: {
    src: "/images/infra/docker-multistage-security.jpg",
    alt: "Docker Multi-Stage Security Boundary, Runtime Hardening and Exit-Code Triage",
    caption: "Container lifecycle: `.dockerignore` -> Builder stage -> Digest-pinned non-root Distroless -> Supply-chain gates & `SIGTERM` drain.",
  },
  prev: { href: "/git", label: "Prev: Git & Version Control" },
  next: { href: "/kubernetes", label: "Next: Kubernetes" },
  relatedLinks: [
    { href: "/workshops/docker", label: "Docker & Compose Live Workshop" },
    { href: "/interview/docker", label: "Docker Interview Bank" },
  ],
  sections: [
    {
      id: "build-mechanics",
      title: "01 · Multi-Stage Builds, Digests & Exec-Form PID 1",
      summary: "Keep compilers and shells out of production; pass SIGTERM directly to your binary.",
      blocks: [
        {
          type: "code",
          lang: "dockerfile",
          label: "DOCKERFILE · Hardened Go Multi-Stage (Distroless + BuildKit Cache)",
          caption: "Zero shell, non-root user, cached Go modules, and stripped static binary.",
          code: `# syntax=docker/dockerfile:1
FROM golang:1.26-alpine@sha256:0000000000000000000000000000000000000000000000000000000000000000 AS builder
WORKDIR /src
COPY go.mod go.sum ./
RUN --mount=type=cache,target=/go/pkg/mod go mod download
COPY . .
RUN --mount=type=cache,target=/go/pkg/mod \\
    --mount=type=cache,target=/root/.cache/go-build \\
    CGO_ENABLED=0 GOOS=linux go build -trimpath -ldflags="-s -w" -o /out/api ./cmd/api

FROM gcr.io/distroless/static-debian12:nonroot@sha256:0000000000000000000000000000000000000000000000000000000000000000
COPY --from=builder /out/api /api
USER nonroot:nonroot
EXPOSE 8080
ENTRYPOINT ["/api"]`,
        },
        {
          type: "ul",
          items: [
            "**Exec-form `ENTRYPOINT [\"/api\"]`:** Shell form (`CMD /api`) wraps your app in `/bin/sh -c`, which swallows `SIGTERM` -> 10s–30s hang then `SIGKILL`!",
            "**`.dockerignore`:** Always ignore `.git`, `.env*`, `node_modules`, `certs/`, and local DB files so builds stay fast and secrets never enter build context.",
            "**BuildKit secrets:** Use `RUN --mount=type=secret,id=npmrc ...` instead of `ARG`/`ENV` (which stay visible forever in `docker history`).",
          ],
        },
      ],
    },
    {
      id: "security-and-ops",
      title: "02 · Runtime Hardening, Exit Codes & Local Triage",
      summary: "Never mount docker.sock, scan with Trivy, and decode Exit 137 / 139 / 143.",
      blocks: [
        {
          type: "callout",
          tone: "trap",
          title: "Never Mount `/var/run/docker.sock`",
          text: "Mounting `docker.sock` inside a container grants **equivalent host root access** (anyone inside can spawn a privileged container mounting host `/`). Also run `--read-only --tmpfs /tmp --cap-drop=ALL` and scan images in CI with `trivy image --severity HIGH,CRITICAL`.",
        },
        {
          type: "table",
          caption: "Container Exit Code Triage",
          headers: ["Code", "Signal / Cause", "First Fix"],
          rows: [
            ["`137`", "`128 + 9 (SIGKILL)` — usually **OOMKill** or `SIGTERM` grace timeout expired", "Check `docker inspect` `OOMKilled: true`; raise memory limit / set `GOMEMLIMIT`; fix exec-form `ENTRYPOINT`"],
            ["`143`", "`128 + 15 (SIGTERM)` — clean stop signal", "Normal on `docker stop` unless graceful drain failed"],
            ["`139`", "`128 + 11 (SIGSEGV)` — Cgo/native segfault or wrong arch binary", "Verify `GOOS=linux GOARCH=amd64/arm64` matches host"],
            ["`1` / `127`", "App panic, missing env var, or missing dynamic libc (`alpine` vs `glibc`)", "Build with `CGO_ENABLED=0` or check `docker logs`"],
          ],
        },
        {
          type: "code",
          lang: "bash",
          label: "BASH · Daily Docker & Compose Debugging",
          caption: "Inspect layers, live stats, OOM status, and ephemeral debug shells on distroless.",
          code: `docker history my-api:latest                 # Spot huge layers or leaked args
docker inspect --format='{{.State.OOMKilled}} {{.State.ExitCode}}' <cid>
docker compose logs -f --tail=100 api
docker debug <cid>                           # Debug distroless without adding curl/sh to prod image`,
        },
      ],
    },
  ],
};
