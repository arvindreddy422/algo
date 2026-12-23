import type { InterviewTrack } from "./types";

export const dockerInterview: InterviewTrack = {
  slug: "docker",
  title: "Docker & Containers Interview Question Bank",
  blurb:
    "60 tricky, production-focused Docker & container questions—covering multi-stage security boundaries, Go/Python runtime images, digest pinning, BuildKit cache & secret mounts, docker.sock danger, runtime hardening, Compose healthchecks, and exit-code triage.",
  guideHref: "/docker",
  guideLabel: "Docker & Containers Learning Guide",
  levels: [
    {
      id: "builds-layers",
      title: "1. Multi-Stage Builds, Layers & Image Hygiene",
      subtitle: "Security Boundaries · Reproducible Artifacts",
      focus: "Overlay2 layers, cache invalidation order, Go static/distroless vs Python venv/slim, digest pinning, and .dockerignore.",
      topics: [
        {
          id: "builds-layers-qa",
          title: "Dockerfile Mechanics & Stack Patterns",
          questions: [
            {
              q: "Why are multi-stage builds treated as a **security boundary**, not just an image-size optimization?",
              hint: "Compilers, `git`, `curl`, shells, and test fixtures stay out of production.",
              a: "A single-stage build leaves `gcc`, `git`, `pip`/`go`, headers, and shells inside the final image. If an attacker achieves RCE inside the container, they have compilers and network tools ready to use. Multi-stage builds keep toolchains in Stage 1 (`builder`) and copy only the compiled binary/venv into a minimal runtime stage.",
            },
            {
              q: "Why does a Go multi-stage build set `CGO_ENABLED=0` before copying the binary into `distroless/static`?",
              hint: "Dynamic linking to `glibc` / `musl` fails inside `distroless/static` or `scratch` with Exit 127!",
              a: "With `CGO_ENABLED=1` (e.g., if `net` or `sqlite` links `libc`), the binary dynamically depends on `libc.so` from the builder (`alpine` musl or `debian` glibc). `distroless/static` and `scratch` have **no `libc`**, causing `exec /api: no such file or directory` (Exit 127). `CGO_ENABLED=0` produces a self-contained static binary.",
            },
            {
              q: "How do you structure a Python multi-stage Dockerfile (`uv` or wheels) so runtime stays small and fast?",
              hint: "Build `.venv` in Stage 1, `COPY --from=builder /app/.venv`, set `PATH`.",
              a: "Install `uv` and compile any C-extension wheels into `/app/.venv` in Stage 1 (`builder`), then copy **only** `/app/.venv` and app source into a clean `python:3.12-slim` Stage 2 (matching `glibc`!), prepend `/app/.venv/bin` to `PATH`, and switch to a non-root `USER`.",
            },
            {
              q: "Tricky Python trap: Why does copying a virtualenv built in `python:3.12-alpine` onto `python:3.12-slim` crash with Exit `139` (segfault) or `ImportError`?",
              hint: "`musl` vs `glibc` C-extension ABI mismatch.",
              a: "Alpine uses **`musl` libc** while Debian `slim` uses **`glibc`** (and different system library paths). Compiled wheels (`psycopg2`, `cryptography`, `numpy`) built against `musl` fail or segfault (`139`) on `glibc`. Always use matching base OS families across builder and runtime stages!",
            },
            {
              q: "Why is pinning base images by `@sha256:` digest superior to pinning `python:3.12.8-slim`?",
              hint: "Tags are mutable and get overwritten for rebuilds/patches.",
              a: "Even patch tags like `3.12.8-slim` are mutable pointers overwritten in Docker Hub whenever OS packages rebuild. Pinning `FROM python:3.12-slim@sha256:...` guarantees bit-for-bit reproducible builds across CI and laptops, while Dependabot/Renovate opens PRs when digests update.",
            },
            {
              q: "Why should `COPY go.mod go.sum ./` + `RUN go mod download` come BEFORE `COPY . .`?",
              hint: "Layer cache invalidation cascade.",
              a: "Docker invalidates all subsequent layers whenever a `COPY` or `RUN` input changes. Copying lockfiles and installing dependencies first means editing `.go`/`.py` source files reuses the cached dependency layer instead of re-downloading every library on every build.",
            },
            {
              q: "Why does `RUN apt-get update` in one `RUN` instruction and `RUN apt-get install -y curl` in a second `RUN` cause stale-package build failures later?",
              hint: "`apt-get update` gets cached separately and serves outdated package index URLs.",
              a: "If `apt-get update` is cached from 3 months ago and you add a package to the second `RUN`, `apt-get install` tries to fetch old package versions that Debian already deleted from mirrors (`404 Not Found`). Always chain `apt-get update && apt-get install -y --no-install-recommends ... && rm -rf /var/lib/apt/lists/*` in one `RUN`.",
            },
            {
              q: "What happens if you create a 500 MB file in `RUN` #1 and delete it (`rm -f big.tar`) in `RUN` #2?",
              hint: "Overlay2 layers are append-only; whiteout files hide it, they don't shrink Layer 1!",
              a: "The final image **still ships the 500 MB** inside Layer 1's tarball—Layer 2 only adds a tiny OverlayFS whiteout marker hiding it at runtime! Always download, extract, and delete temporary installers within the **same single `RUN`** step.",
            },
            {
              q: "What is the difference between `COPY` and `ADD`, and why do linters flag `ADD`?",
              hint: "`ADD` auto-extracts tarballs and fetches remote URLs.",
              a: "`COPY` only copies local build-context files deterministically. `ADD` silently auto-unpacks local `.tar`/`.gz` archives and downloads remote URLs (without checksum verification or cleanup). Always prefer `COPY` unless you explicitly want local tar auto-extraction.",
            },
            {
              q: "Explain the critical difference between **exec form** `CMD [\"uvicorn\", ...]` and **shell form** `CMD uvicorn ...`.",
              hint: "PID 1 signal handling (`SIGTERM`).",
              a: "Shell form wraps your command in `/bin/sh -c \"uvicorn ...\"`, making `/bin/sh` PID 1. Many shells do **not** forward `SIGTERM` to child processes—so `docker stop` or Kubernetes waits the entire 30s grace period and then sends uncatchable `SIGKILL` (Exit 137), dropping in-flight HTTP requests. Always use exec form!",
            },
            {
              q: "How do `ENTRYPOINT` and `CMD` interact when both are present?",
              hint: "`CMD` supplies default arguments appended to `ENTRYPOINT`.",
              a: "When both are in exec form, `CMD` becomes the default argument list passed to `ENTRYPOINT` (e.g., `ENTRYPOINT [\"/api\"]` + `CMD [\"--port\", \"8080\"]`). Passing arguments to `docker run img --port 9090` overrides `CMD` while keeping `ENTRYPOINT` fixed.",
            },
            {
              q: "Why is `.dockerignore` both a performance and a security requirement?",
              hint: "Prevents `.git`, `.env`, keys, and multi-GB caches from entering the build context.",
              a: "Before building, the CLI tars the build context and sends it to the Docker daemon. Without `.dockerignore`, `COPY . .` can accidentally bake `.env`, `~/.ssh`, `.git` (full commit history + old secrets!), `.venv`, and `node_modules` directly into image layers.",
            },
            {
              q: "What happens if `USER appuser` is placed at the top of the runtime stage vs. right before `CMD`?",
              hint: "`RUN apt-get` / `chown` need root; `COPY --chown` avoids a duplicate layer!",
              a: "Switch to non-root `USER` after root-only OS installs, and use `COPY --chown=appuser:appgroup` instead of a separate `RUN chown -R appuser /app` (running `chown -R` on large files duplicates every chowned file into a brand-new OverlayFS layer, doubling image size!).",
            },
            {
              q: "Why does `PYTHONUNBUFFERED=1` matter inside Docker containers?",
              hint: "Python block-buffers stdout when not attached to a TTY.",
              a: "Without `PYTHONUNBUFFERED=1`, Python buffers `print()`/logs in memory instead of flushing line-by-line to stdout—so crash logs right before an `OOMKill` or `SIGKILL` are lost and never reach `docker logs` or CloudWatch/Loki.",
            },
            {
              q: "Why does `COPY` inside a multi-stage build beat `WORKDIR` + `chmod 777`?",
              hint: "World-writable app directories let a compromised process overwrite code.",
              a: "With `--read-only` or strict `--chown=appuser` + read-only permissions (`0555`/`0444`), even a compromised web handler cannot modify its own Python/config files on disk.",
            },
          ],
        },
      ],
    },
    {
      id: "buildkit-secrets",
      title: "2. BuildKit Cache, Secret Mounts & Forensics",
      subtitle: "Zero Leaked Tokens · Fast Rebuilds",
      focus: "BuildKit --mount=type=cache, --mount=type=secret vs ARG/ENV leaks, docker history, and buildx.",
      topics: [
        {
          id: "buildkit-secrets-qa",
          title: "BuildKit Internals & Secret Safety",
          questions: [
            {
              q: "Why is passing a private PyPI or GitHub token via `ARG NPM_TOKEN` or `ENV TOKEN` a severe security leak?",
              hint: "`ARG` and `ENV` are stored permanently in image config/history JSON.",
              a: "Every `ARG` used in a `RUN` command and every `ENV` is embedded in plaintext inside the image's config JSON (`docker history --no-trunc`, `docker inspect`)—even if you unset `ENV` or `rm ~/.netrc` in a later `RUN` step!",
            },
            {
              q: "How does BuildKit `--mount=type=secret` fix private dependency auth without leaking anything into the image?",
              hint: "Ephemeral tmpfs mount active for one `RUN` step only.",
              a: "`RUN --mount=type=secret,id=netrc,target=/root/.netrc ...` mounts the secret file from the build host solely for that single `RUN` instruction. Nothing is written to the filesystem snapshot or image history.",
              code: `# syntax=docker/dockerfile:1
RUN --mount=type=secret,id=netrc,target=/root/.netrc \\
    GOPRIVATE=github.com/my-org/* go mod download`,
              lang: "dockerfile",
            },
            {
              q: "How does `--mount=type=cache` differ from standard Docker layer caching?",
              hint: "Incremental compiler/package cache persists even when `go.mod` or `uv.lock` changes!",
              a: "Normal layer caching invalidates the entire `go mod download` / `uv sync` layer when a single dependency bumps. `--mount=type=cache,target=/go/pkg/mod` keeps a persistent host-side BuildKit cache directory across builds so adding 1 package only downloads that 1 delta, and the cache itself is **not** shipped in the image.",
            },
            {
              q: "Why must a Dockerfile start with `# syntax=docker/dockerfile:1` when using `--mount=type=...`?",
              hint: "Enables BuildKit Dockerfile frontend syntax features reliably.",
              a: "The parser directive tells BuildKit to use the v1 Dockerfile frontend supporting `--mount=type=cache`, `--mount=type=secret`, and heredocs consistently across Docker Engine versions.",
            },
            {
              q: "How do you check an existing third-party or team image for accidentally baked secrets or bloated layers?",
              hint: "`docker history --no-trunc` + `docker inspect`.",
              a: "Run `docker history --no-trunc <image>` to view the full unclipped command and byte size of every layer, and `docker inspect <image> --format='{{json .Config.Env}}'` to verify no tokens exist in `Env`.",
            },
            {
              q: "What does `docker build --target builder` let you do during debugging or CI?",
              hint: "Stop build at an intermediate stage (e.g. run unit tests or debug compiler issues).",
              a: "`--target <stage>` builds only up to that named stage—letting CI run unit tests in a `tester` stage or letting you shell into `builder` when `distroless` lacks debugging tools.",
            },
            {
              q: "Why can `--mount=type=cache` cause `Permission denied` or lock errors in parallel CI builds, and what is the `sharing=` option?",
              hint: "`sharing=locked` vs `shared` vs `private`.",
              a: "By default, `sharing=shared` lets concurrent builds write to the same cache mount simultaneously—which can corrupt package managers that take lockfiles (`apt`, `pip`). Use `sharing=locked` for lock-sensitive caches like `/var/cache/apt`.",
            },
            {
              q: "How do you build multi-architecture (`linux/amd64` + `linux/arm64`) Go or Python images cleanly?",
              hint: "`docker buildx build --platform` + Go native `TARGETOS`/`TARGETARCH` cross-compile.",
              a: "For Python with C extensions, `buildx` runs ARM64 under QEMU (slow) or remote ARM builders. For Go, set `--platform=$BUILDPLATFORM` on the builder stage and pass `GOOS=$TARGETOS GOARCH=$TARGETARCH` to `go build`—native cross-compilation in milliseconds with zero QEMU overhead!",
            },
            {
              q: "What happens if you use `docker build` with `--network=host` or `--add-host` vs default bridge?",
              hint: "Build-step access to host-local services/registries.",
              a: "Containerized build steps normally run on an isolated bridge network (unable to reach `localhost:5000` on the host). `--network=host` shares the host network stack during build if accessing a local proxy/registry.",
            },
            {
              q: "Why does changing a single file timestamp or `ARG BUILD_DATE` break layer caching?",
              hint: "Any `ARG` referenced before `COPY`/`RUN` invalidates everything below it.",
              a: "Putting `ARG GIT_SHA` or `ARG BUILD_DATE` at the top of the Dockerfile invalidates every layer below it on every commit! Declare metadata `ARG`s and OCI `LABEL`s near the **very bottom** of the final stage.",
            },
            {
              q: "How do you pass an SSH agent safely into a `docker build` for private Git submodules without copying `~/.ssh/id_ed25519`?",
              hint: "`--mount=type=ssh` + `docker build --ssh default`.",
              a: "Forward your local SSH agent socket via `docker build --ssh default .` and `RUN --mount=type=ssh git clone ...`. Your private key never touches the container filesystem or any image layer.",
            },
            {
              q: "Why does `docker build --no-cache` sometimes still fail to pick up a new remote base image patch?",
              hint: "`--no-cache` ignores local RUN cache, not a stale local base tag—add `--pull`.",
              a: "`--no-cache` skips cached build layers, but still uses whatever `python:3.12-slim` image is already cached locally unless you also pass **`--pull`** (or better, pin an immutable `@sha256` digest).",
            },
            {
              q: "What is the `cache-to` / `cache-from` registry pattern (`type=registry` or `type=gha`)?",
              hint: "External remote cache across ephemeral CI VMs.",
              a: "Because CI VMs are ephemeral, local `/var/lib/docker` cache disappears after every run. BuildKit exports/imports layer metadata + compressed layers to a container registry (`type=registry,ref=...`) or GitHub Actions cache (`type=gha,mode=max`).",
            },
            {
              q: "Why do `docker save` / `docker load` differ from `docker export` / `docker import`?",
              hint: "Full layered image with metadata/CMD vs. flattened container rootfs tarball.",
              a: "`docker save` preserves all image layers, tags, `ENTRYPOINT`/`CMD`, and `ENV`. `docker export` flattens a running/stopped container filesystem into a single tar—stripping layers and metadata (`CMD`, `ENV`, `USER`).",
            },
            {
              q: "How do you reclaim gigabytes of stale BuildKit cache on a dev laptop or runner?",
              hint: "`docker builder prune` and `docker system df`.",
              a: "Inspect disk breakdown with `docker system df` and clean unused BuildKit layers safely with `docker builder prune --filter 'until=168h'` (or `docker system prune -af` when resetting).",
            },
          ],
        },
      ],
    },
    {
      id: "security-supply-chain",
      title: "3. Container Security & Supply-Chain Gates",
      subtitle: "Isolation · Hardening · Provenance",
      focus: "Namespaces vs cgroups, docker.sock root escape, read-only + tmpfs, cap-drop ALL, Trivy/Scout, SBOM, Cosign, immutable rebuilds.",
      topics: [
        {
          id: "security-supply-qa",
          title: "Runtime Hardening & Image Provenance",
          questions: [
            {
              q: "Under the hood, what two Linux kernel primitives make a container 'a container'?",
              hint: "Visibility isolation vs. resource accounting/limits.",
              a: "**Namespaces** (`pid`, `net`, `mnt`, `ipc`, `uts`, `user`) isolate *what a process can see*. **cgroups** (control groups) limit and meter *how much CPU, memory, PIDs, and I/O a process can consume*.",
            },
            {
              q: "Why does mounting `/var/run/docker.sock` inside a container effectively grant **root access to the host**?",
              hint: "The container can tell the host Docker daemon to spawn a privileged container mounting `/`.",
              a: "The Docker daemon runs as root on the host. Any container with `/var/run/docker.sock` mounted can run `docker run -v /:/host --privileged alpine chroot /host sh` and gain instant full root control over the host machine and every other container!",
              code: `# Why docker.sock = host root:
docker run --rm -v /:/hostfs alpine cat /hostfs/etc/shadow`,
              lang: "bash",
            },
            {
              q: "If you are `USER root` inside a normal (non-privileged) container, are you root on the host? What if user namespaces aren't remapped?",
              hint: "UID 0 inside container == UID 0 on host kernel unless userns-remap / rootless is enabled!",
              a: "Without user-namespace remapping, UID `0` inside the container IS UID `0` in the host kernel (only constrained by dropped capabilities, seccomp, and mount namespaces). If a host volume is mounted or a kernel exploit hits, UID 0 owns host files—which is why running as non-root `USER 10001` is essential.",
            },
            {
              q: "What do the 4 runtime hardening flags `--user`, `--read-only` (+ `--tmpfs`), `--cap-drop=ALL`, and `--security-opt=no-new-privileges:true` each block?",
              hint: "Privilege level, persistent malware writes, kernel syscalls, and setuid escalation.",
              a: "`--user 10001` drops root UID. `--read-only` prevents writing binaries/configs to disk (use `--tmpfs /tmp:rw,noexec,nosuid,size=64m` for scratch). `--cap-drop=ALL` strips default kernel capabilities (`NET_RAW`, `CHOWN`, `SETUID`). `no-new-privileges` blocks setuid binaries (`sudo`/`su`) from elevating privileges.",
            },
            {
              q: "Why should `--tmpfs /tmp` include `noexec,nosuid`?",
              hint: "Even if an attacker writes a payload into `/tmp`, the kernel refuses to `execve()` it.",
              a: "`noexec` blocks executing binaries dropped into `/tmp` (e.g., downloaded crypto-miners or reverse shells), and `nosuid` ignores setuid bits.",
            },
            {
              q: "Why do teams enforce **immutable rebuilds** instead of `docker exec` + `apt-get upgrade` on running containers?",
              hint: "Reproducibility, SBOM accuracy, and cattle-vs-pets rollbacks.",
              a: "Mutating a live container creates snowflake state that disappears on restart, invalidates the audited SBOM/signature, and breaks rollbacks. Always patch base digests/lockfiles in Git, rebuild, scan, sign, and redeploy.",
            },
            {
              q: "What is an SBOM (`spdx-json` / `cyclonedx`), and why do CI pipelines generate one alongside Trivy/Docker Scout?",
              hint: "Inventory of every OS and app package inside an image for instant zero-day impact lookups.",
              a: "When a new zero-day CVE (like Log4Shell or OpenSSL) drops tomorrow, you don't have to rebuild or re-pull every production image to find out if you're exposed—you query your stored **SBOM** archive to see every service shipping the vulnerable package version in seconds.",
            },
            {
              q: "How do `cosign sign` and `cosign verify` (or Kyverno/OPA admission policies) prevent deploying un-scanned images?",
              hint: "Cryptographically sign immutable `@sha256` digest in CI; verify signature in K8s admission controller.",
              a: "CI signs the image digest (`cosign sign img@sha256:...` via OIDC keyless or KMS) **only after** tests, Trivy, and SBOM checks pass. The Kubernetes cluster admission controller verifies that signature before scheduling any Pod.",
            },
            {
              q: "What does `hadolint` catch that `trivy image` does NOT catch?",
              hint: "Static Dockerfile best-practice & anti-pattern linting before building.",
              a: "`hadolint` lints the `Dockerfile` itself (unpinned `apt`/`pip` versions, missing `--no-install-recommends`, missing `USER`, `CD` instead of `WORKDIR`, `curl | sh` pipes, shell-form `CMD`), whereas `trivy image` scans built packages for known CVEs.",
            },
            {
              q: "What happens if an attacker exploits SSRF or path traversal in a container running inside AWS ECS/EKS without IMDSv2?",
              hint: "`169.254.169.254` instance metadata endpoint.",
              a: "Containers share host routing to `169.254.169.254` (IMDSv1) and can steal the EC2 node's IAM role credentials unless IMDSv2 (`HttpPutResponseHopLimit: 1`, requiring a PUT session token) is enforced or metadata egress is blocked.",
            },
            {
              q: "What is the risk of `--cap-add=SYS_PTRACE` or `--pid=host` in production?",
              hint: "Inspecting memory of other processes on the host (including secrets).",
              a: "`--pid=host` + `SYS_PTRACE` allows a container to attach `gdb`/`strace` to processes on the host or other containers and dump secrets straight from RAM.",
            },
            {
              q: "How does `rootless` Docker / Podman differ from `--user 10001` inside standard rootful Docker?",
              hint: "The daemon itself runs unprivileged in a user namespace.",
              a: "`--user 10001` runs the *container* as non-root while `dockerd` still runs as root. **Rootless Docker** (or Podman) runs the container engine itself without root privileges via `user_namespaces`.",
            },
            {
              q: "Why should you scan the **final image** with Trivy rather than scanning only `go.mod` / `uv.lock`?",
              hint: "OS libraries (`openssl`, `glibc`, `busybox`, `ca-certificates`) aren't in `go.mod`!",
              a: "Your language lockfile only tracks Go/Python libraries. `trivy image` scans OS packages and shared C libraries baked into the runtime base image.",
            },
            {
              q: "What does `--security-opt=seccomp=unconfined` disable, and why is default seccomp valuable?",
              hint: "Blocks ~40+ dangerous Linux syscalls (`kexec_load`, `mount`, `reboot`, `keyctl`).",
              a: "Docker's default seccomp profile blocks dozens of dangerous syscalls even before capabilities are considered; disabling it (`unconfined`) widens kernel attack surface.",
            },
            {
              q: "If you need CI inside a container to build Docker images without mounting `/var/run/docker.sock`, what are the safer alternatives?",
              hint: "Rootless BuildKit daemon, Kaniko, or GitHub-hosted VM isolation.",
              a: "Use daemonless/rootless builders (BuildKit rootless, `ko` for Go, Kaniko) or ephemeral single-use VM runners instead of sharing the host's Docker socket across builds.",
            },
          ],
        },
      ],
    },
    {
      id: "compose-triage",
      title: "4. Local Ops, Compose & Exit-Code Triage",
      subtitle: "Graceful SIGTERM · Exit 137 vs 139 vs 1",
      focus: "PID 1, tini/--init, Compose healthchecks, SIGTERM draining, and container exit-code debugging.",
      topics: [
        {
          id: "compose-triage-qa",
          title: "Signals, Compose & Failure Diagnosis",
          questions: [
            {
              q: "Distinguish container Exit Codes **`137`**, **`139`**, **`143`**, **`126`/`127`**, and **`1`**.",
              hint: "`128 + signal` formula (`SIGKILL=9`, `SIGSEGV=11`, `SIGTERM=15`).",
              a: "**`137`** (`128+9`): **`SIGKILL`** — either **OOMKilled** (`OOMKilled=true`) or failed to exit within `SIGTERM` grace period (`OOMKilled=false`). **`139`** (`128+11`): **`SIGSEGV`** segfault (often `musl`/`glibc` ABI mismatch). **`143`** (`128+15`): terminated by **`SIGTERM`** without trapping it. **`126`/`127`**: permission denied / binary or `libc` missing. **`1`**: app startup failure.",
              code: `docker inspect <cid> --format='Exit={{.State.ExitCode}} OOM={{.State.OOMKilled}} Error={{.State.Error}}'`,
              lang: "bash",
            },
            {
              q: "A container exited with code `137`, yet `docker inspect` shows `OOMKilled: false`. What happened?",
              hint: "Container ignored `SIGTERM` during `docker stop` or K8s termination!",
              a: "When `OOMKilled` is `false`, Exit `137` means Docker/Kubernetes sent `SIGTERM`, waited `stop_grace_period` (10s default in Docker, 30s in K8s), and then sent `SIGKILL`. Usually your Dockerfile used shell-form `CMD` (`/bin/sh -c` swallowed `SIGTERM`) or the app doesn't handle `SIGTERM`.",
            },
            {
              q: "Why does PID 1 inside a Linux container behave differently from PID 1000 regarding signals and zombie processes?",
              hint: "Linux kernel ignores unhandled `SIGTERM`/`SIGINT` for PID 1 and reparents orphans to PID 1.",
              a: "In Linux, PID 1 has special kernel semantics: (1) default signal dispositions for `SIGTERM`/`SIGINT` are ignored unless the process explicitly registers a handler; (2) orphaned child processes get reparented to PID 1, creating **zombie (`Z`)** accumulation if PID 1 doesn't call `wait()`. Use `docker run --init` (`tini`) if your app spawns subprocesses.",
            },
            {
              q: "In `compose.yaml`, why isn't `depends_on: [postgres]` alone enough to prevent API startup crashes?",
              hint: "Container 'started' != Postgres ready to accept TCP/SQL connections.",
              a: "Plain `depends_on` only waits for the Postgres container to be **created/started**, not initialized. Combine `healthcheck:` (`pg_isready -U app -d orders`) with `depends_on: postgres: { condition: service_healthy }`.",
            },
            {
              q: "Why does `localhost:5432` fail inside a Docker Compose `api` container trying to reach `postgres`?",
              hint: "Inside a container, `localhost` is the container's own loopback namespace!",
              a: "Each container has its own network namespace, so `127.0.0.1` inside `api` points to `api` itself. Use the Compose service DNS name (`postgres:5432`), and bind the API server to `0.0.0.0:8080` (not `127.0.0.1:8080`) so port-forwarding `-p 8080:8080` works.",
            },
            {
              q: "Why does `docker compose up` hide changes you made to source files if you don't pass `--build`?",
              hint: "Compose reuses the previously built image unless `--build` or `develop.watch` is used.",
              a: "`docker compose up` starts containers from the existing local image tag. Pass `docker compose up --build` (or use bind mounts / `compose watch` in dev) whenever Dockerfile or baked code changes.",
            },
            {
              q: "How do you verify locally that your Go or Python HTTP server exits cleanly on `SIGTERM` without dropping in-flight requests?",
              hint: "Start a slow request in background, run `docker stop -t 15`, check `HTTP 200` + Exit `0`.",
              a: "Run `curl http://localhost:8080/slow &`, immediately run `docker stop -t 15 <cid>` (which sends `SIGTERM`), wait for `curl` to finish, and verify `curl` printed `HTTP 200` (not connection reset) and `docker inspect` shows `ExitCode=0`.",
            },
            {
              q: "What causes a server's root disk to hit 100% full (`No space left on device`) after weeks of running a noisy Docker container?",
              hint: "Default `json-file` logging driver has unbounded log size (`max-size` not set).",
              a: "Docker's default `json-file` log driver stores every stdout/stderr line in `/var/lib/docker/containers/<id>/*-json.log` with **no rotation limit**! Always configure `log-opts: { max-size: \"50m\", max-file: \"3\" }` in `/etc/docker/daemon.json` or Compose.",
            },
            {
              q: "Why does a Python/Node app fail with `Permission denied` when writing to a host bind mount `-v ./data:/app/data` on Linux?",
              hint: "Host directory UID (`1000`) vs. container `USER appuser` (`10001`).",
              a: "Bind mounts preserve the host directory's numeric UID/GID ownership. If the host dir is owned by `1000` (or `root`) and the container runs as `10001`, writes fail. Align UIDs, use named Docker volumes, or `chown` the host directory appropriately.",
            },
            {
              q: "What is the difference between `docker stop` and `docker kill`?",
              hint: "`SIGTERM` + grace period -> `SIGKILL` vs. immediate `SIGKILL`.",
              a: "`docker stop -t 15` sends `SIGTERM` first, waits up to 15s for graceful drain, and only sends `SIGKILL` if the process hangs. `docker kill` sends `SIGKILL` immediately (exit `137`), skipping shutdown hooks.",
            },
            {
              q: "Why can `docker stats` show memory creeping up toward the limit even when your Go/Python app isn't leaking heap objects?",
              hint: "Linux page cache for file I/O inside container cgroup counts toward container memory.",
              a: "Container cgroup memory usage includes both **anonymous RSS** (app heap) and **filesystem page cache** (e.g., reading/writing large files inside the container). The Linux kernel reclaims page cache before triggering `OOMKill`.",
            },
            {
              q: "In `compose.yaml`, why should you avoid `network_mode: host` for multi-service local stacks?",
              hint: "Loses service DNS isolation and port conflict protection.",
              a: "`network_mode: host` shares the host network namespace directly (breaking container-name DNS like `postgres:5432`, exposing internal DB ports to the host, and behaving inconsistently on macOS/Windows Docker Desktop VMs).",
            },
            {
              q: "How do you inspect a crashed `distroless` container's files when it won't even stay running?",
              hint: "`docker cp` from stopped container or `docker debug` / `--entrypoint` override (for slim images).",
              a: "A stopped container's filesystem still exists until `docker rm`! Use `docker logs <cid>` for stdout, `docker cp <cid>:/path ./out` to extract crash dumps/files, or `docker debug` to attach a toolbox shell.",
            },
            {
              q: "Why does `uvicorn --workers 4` inside a Kubernetes Pod often perform WORSE than `--workers 1` with 4 Pods?",
              hint: "Memory multiplication + uneven worker queue + HPA/probe skew.",
              a: "4 Uvicorn workers inside 1 container multiply base memory 4x, complicate `/readyz` (one stuck worker vs 3 healthy ones), and defeat Kubernetes per-Pod scheduling/HPA granularity. Prefer 1 worker per Pod (or `workers = container_vCPU` up to 2) and scale Pods horizontally.",
            },
            {
              q: "Summarize the 4-item Docker Hands-On Checkpoint every backend engineer should verify locally.",
              hint: "Multi-stage + digest + non-root + `.dockerignore` + secret mount + Trivy + `SIGTERM`.",
              a: "1) Harden a Go or Python Dockerfile (multi-stage, `@sha256` digest, non-root `USER`, `.dockerignore`, BuildKit `--mount=type=secret`). 2) Verify `docker history --no-trunc` has zero leaked secrets. 3) Pass `trivy image --severity HIGH,CRITICAL`. 4) Confirm `docker stop -t 15` drains an active HTTP request with `HTTP 200` and `ExitCode=0`.",
            },
          ],
        },
      ],
    },
  ],
};
