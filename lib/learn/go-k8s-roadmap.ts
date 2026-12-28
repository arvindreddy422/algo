import type { LearnLesson } from "./types";

export const goK8sRoadmapLesson: LearnLesson = {
  slug: "go-k8s-roadmap",
  eyebrow: "Start Here · 24-Week Single Source of Truth",
  title: "24-Week Go + Kubernetes + Cloud Security Operating Map",
  subtitle:
    "Your single source of truth from Day 1 to offer: fixed 14-hour weekly rhythm, strict 80/20 language rule, Week 1–24 execution tables with Exit Gates, Day-1 page-by-page app order, and 5-round interview calibration.",
  accent: "emerald",
  readTime: "16 min read",
  objectives: [
    "Follow the **80/20 Language Rule**: solve algorithmic DSA screens in **Python or Go** (whichever is fastest), and reserve **Go strictly** for machine-coding rounds and both flagship projects (`sentinel-gw` & `k8s-guardrail-controller`).",
    "Run the fixed **14-hour/week** rhythm (`Mon–Fri 45m` DSA/Go drills + `Mon–Thu 45m` study/labs + `Sat–Sun 5–6h` project engineering & write-ups) and **never advance until you clear the current week's Exit Gate**.",
    "Build muscle memory using [Go Concurrency Simulations](/go-concurrency-labs) and [Go Machine Coding Ladder](/go-machine-coding) alongside [Flagship Projects](/projects-blueprint).",
  ],
  next: { href: "/go-concurrency-labs", label: "Day 1: Go Concurrency Simulations" },
  relatedLinks: [
    { href: "/go-concurrency-labs", label: "Go Concurrency & Context Simulations" },
    { href: "/go-machine-coding", label: "Go Machine Coding (Beginner -> Deep)" },
    { href: "/projects-blueprint", label: "Flagship Projects (sentinel-gw + K8s Controller)" },
    { href: "/cloud-security", label: "Cloud Security, IAM & Terraform" },
  ],
  sections: [
    {
      id: "day-1-order",
      title: "Where to Start Today (Day 1 Exact Page-by-Page Order)",
      summary: "Open these pages in this exact order so you can start executing Week 1 within a single day.",
      blocks: [
        {
          type: "callout",
          tone: "rule",
          title: "Strict 80/20 Language Rule + Exit Gate Discipline",
          text: "Use whichever language (**Python or Go**) lets you solve Round 1 algorithmic DSA screens fastest, and reserve **Go strictly** for machine-coding rounds (`go test -race`) and both flagship projects. **Do not move to the next week until you clear the Exit Gate for the current week.**",
        },
        {
          type: "table",
          caption: "Exact Page-by-Page Execution Order Inside This App (Go -> K8s App/Deploy -> K8s Admin -> Security)",
          headers: ["When", "Open This Page", "What to Execute"],
          rows: [
            ["**Today · Block 1 (45m)**", "[DSA Dashboard](/) + [Python DSA Arsenal](/python-dsa)", "Solve 1–2 LeetCode Mediums (Arrays, Hashing, Two Pointers) using your fastest DSA language (Python or Go)."],
            ["**Today · Block 2 (45m)**", "[Go Study Path](/golang) -> Levels 1–3, then [Level 5](/golang/level-05-concurrency)", "Lock in slice headers, implicit interfaces, `errors.Is/As`, `defer`, and `net/http` server timeouts."],
            ["**Today · Block 3 (45m)**", "[Go Concurrency Simulations](/go-concurrency-labs) + [Go Machine Coding](/go-machine-coding)", "Run the first 3 Go simulations with `go run -race` and code Drill #2 (CLI HTTP client with `context.WithTimeout`)."],
            ["**Month 1 · Weeks 1–4**", "[Flagship Projects Blueprint](/projects-blueprint) (`sentinel-gw` Phases 1–2)", "Build `sentinel-gw` core HTTP reverse proxy, load shedder, 32-shard rate limiter, `singleflight` TTL cache, and circuit breaker under `go test -race ./...`."],
            ["**Month 2 · Weeks 5–6**", "[Docker Guide](/docker) + [Docker Workshop](/workshops/docker) + [Infra & Production](/infra)", "Add gRPC forwarding, Prometheus/OTel metrics, multi-stage Dockerfile, `k6` load tests, and `pprof` CPU/heap optimization."],
            ["**Month 2–3 · Weeks 7–9**", "[Kubernetes Guide](/kubernetes) (Parts 1–8) + [K8s Interview Bank](/interview/kubernetes)", "**K8s App/Deployment First (CKAD Scope)**: Multi-stage image readiness, Deployments/Jobs/PVCs, Services/Ingress/Gateway API, ConfigMaps/Secrets, Probes, graceful `SIGTERM` drain, HPA, and `kubectl` debugging in `kind`."],
            ["**Month 3 · Weeks 10–12**", "[Kubernetes Guide](/kubernetes) (Parts 9–10 Admin & Cluster Internals)", "**K8s Admin Next**: Control plane (`apiserver`/`etcd`/`scheduler`), CNI (Cilium/Calico) & `CoreDNS`, `StatefulSets`/PDBs, QoS eviction, Taints/Affinity & 5-way break-fix."],
            ["**Month 4 · Weeks 13–16**", "[Kubernetes Guide](/kubernetes) (Part 11 Security) + [Cloud Security & IAM](/cloud-security) + [Project 2](/projects-blueprint#project-2-k8s-guardrail)", "**Security Phase**: `sentinel-gw` mTLS/SIGHUP hardening -> K8s Webhooks/RBAC/`NetworkPolicy` -> Standalone AWS/GCP IAM, VPC/PrivateLink, KMS/IMDSv2 & CloudTrail IR."],
            ["**Month 5–6 · Weeks 17–24**", "[GitHub Actions & OIDC](/github-actions) + [Cloud Security Interviews](/interview/cloud-security) + [HLD Book](/hld)", "Terraform IaC + Trivy/OPA CI ship -> ATS resume, warm outreach, 2 timed mocks/week, 48h remediation & offers."],
          ],
        },
      ],
    },
    {
      id: "weekly-rhythm",
      title: "Fixed 14-Hour Weekly Rhythm",
      summary: "Zero decision fatigue—repeat this exact weekly schedule from Week 1 through Week 24.",
      blocks: [
        {
          type: "table",
          caption: "Weekly Time Allocation (14 Hours / Week)",
          headers: ["Slot", "Commitment", "Focus"],
          rows: [
            ["**Mon–Fri** (Morning or Evening)", "45 min / day (~3.75 hrs)", "DSA problem solving (arrays, graphs, trees, heaps) OR timed Go concurrency drills ([Go Machine Coding](/go-machine-coding))"],
            ["**Mon–Thu** (Study Block)", "45 min / day (3 hrs)", "Focused reading, local `kind` deployment/admin labs, Linux/K8s/CloudSec drills ([Go Concurrency Labs](/go-concurrency-labs), [Kubernetes](/kubernetes), [Cloud Security](/cloud-security))"],
            ["**Saturday & Sunday**", "5–6 hrs total", "Deep project engineering (`sentinel-gw` / `k8s-guardrail-controller`), `k6` load testing, + one 45-min architecture or threat-model write-up"],
          ],
        },
      ],
    },
    {
      id: "month-1",
      title: "Month 1: Idiomatic Go, Concurrency & Core Gateway (Weeks 1–4)",
      summary: "Stage 1A — Master Go's runtime & concurrency while shipping the HTTP core of `sentinel-gw`.",
      blocks: [
        {
          type: "table",
          caption: "Weeks 1–4 Operating Table",
          headers: ["Week", "Core Study & Labs", "Project 1 Build (sentinel-gw)", "DSA & Interview Prep", "Exit Gate (Done When)"],
          rows: [
            ["**Week 1**", "Go runtime basics: slices/maps internals, structs, implicit interfaces, `errors.Is/As`, `defer/panic/recover`, `net/http` server timeouts", "Scaffold repo + `cmd/mock-upstream` (`?delay=500ms`, `?status=500`). Build `httputil.ReverseProxy` with custom `http.Transport` pooling & strict timeouts", "8 DSA Mediums (Arrays, Hashing, Two Pointers). Drill: CLI HTTP client with `context.WithTimeout`", "Reverse proxy forwards traffic cleanly to `mock-upstream` and passes `go test -race ./...`"],
            ["**Week 2**", "Goroutines (2KB stacks, GMP, `GOMAXPROCS`), buffered vs unbuffered channels, `select`, `context` cancel, graceful shutdown", "Add bounded concurrency load shedder (semaphore channel respecting `r.Context().Done()`) + `signal.NotifyContext` shutdown + `/healthz` `/readyz` on `127.0.0.1:9090`", "8 DSA Mediums (Sliding Window, Stack/Queue). Machine coding: alternating odd/even goroutines & bounded worker pool", "Killing gateway mid-request (`Ctrl+C`) finishes in-flight requests with `200` while rejecting new ones with `503`"],
            ["**Week 3**", "`sync.Mutex`, `RWMutex`, `WaitGroup`, `Once`, `sync/atomic`, race detector mechanics, memory/goroutine leak patterns", "Build 32-shard per-tenant token-bucket rate limiter + context-stopped cleanup goroutine. Return `429` + `Retry-After`", "8 DSA Mediums (Binary Search, Linked Lists). Machine coding: thread-safe rate limiter from scratch in 45 min", "`go test -bench=. -benchmem` shows lower lock contention on 32 shards vs. 1 global mutex under `-race`"],
            ["**Week 4**", "Caching strategies, stampedes, `golang.org/x/sync/singleflight`, circuit-breaker state machines, backpressure", "Build tenant-scoped bounded TTL cache wrapped in `singleflight.Group` + per-upstream 3-state circuit breaker (`Closed -> Open -> Half-Open`)", "8 DSA Mediums (Trees, DFS/BFS). System design drill #1: Distributed rate limiter", "100 concurrent cold-cache requests trigger **1** upstream hit; sustained 500s trip circuit to `Open` automatically"],
          ],
        },
      ],
    },
    {
      id: "month-2",
      title: "Month 2: Go gRPC/Profiling & K8s App Deployment Basics (Weeks 5–8)",
      summary: "Stage 1B -> Stage 2A — Finish `sentinel-gw` gRPC, OTel, `pprof` & Containers, then master the K8s App/Deployment side first.",
      blocks: [
        {
          type: "table",
          caption: "Weeks 5–8 Operating Table",
          headers: ["Week", "Core Study & Labs", "Project Build / K8s App Lab", "DSA & Interview Prep", "Exit Gate (Done When)"],
          rows: [
            ["**Week 5**", "HTTP/2 multiplexing, Protobuf, gRPC interceptors & deadlines, Prometheus metric types, OpenTelemetry tracing", "Add gRPC forwarding endpoint to `sentinel-gw` + `/metrics` (RPS, p99 histograms, in-flight gauge, 429s) + OTel traces wired to Compose Prometheus/Grafana/Tempo", "8 DSA Mediums (Graphs: BFS/DFS, Topo Sort). Machine coding: thread-safe TTL cache with eviction in 45 min", "Live gRPC & HTTP traffic populates Grafana dashboards and Tempo distributed traces cleanly"],
            ["**Week 6**", "Go GC basics, escape analysis (`-gcflags=\"-m\"`), `pprof` CPU/heap/goroutine profiling, Linux namespaces/cgroups, multi-stage Docker builds", "Build multi-stage Dockerfile for `sentinel-gw`; run steady, 10x spike & fault `k6` scripts; capture 30s CPU/heap `pprof` on `:9090` & fix >=1 alloc bottleneck", "8 DSA Mediums (Heaps, Intervals). System design drill #2: Multi-tenant webhook & notification pipeline", "Before/after `pprof` + `k6` RPS, p99 latency & allocs/op improvements documented in `README.md`"],
            ["**Week 7**", "**K8s App Side #1**: Pods, ReplicaSets, `Deployment` rolling update math (`maxSurge`/`maxUnavailable`), `ClusterIP`/NodePort, Gateway API vs Ingress", "Deploy `sentinel-gw` + `mock-upstream` into local `kind` using `Deployment`, `Service`, and `HTTPRoute`/Ingress; practice `kubectl rollout status` & `undo` under load", "8 DSA Mediums (Tries, Union-Find). System design drill #3: Resilient API gateway architecture", "Can deploy, roll forward, and roll back `sentinel-gw` in `kind` with zero failed requests"],
            ["**Week 8**", "**K8s App Side #2**: `ConfigMap` vs `Secret` (base64 vs ESO/KMS), `startupProbe`/`readinessProbe`/`livenessProbe`, CPU/Memory `requests`/`limits`, HPA", "Wire ConfigMaps, all 3 probes & HPA on `sentinel-gw`; test `k6` HPA scale-out and intentionally break `mock-upstream` DB readiness check", "8 DSA Mediums (1D/2D DP essentials). System design drill #4: Migrating Docker Compose to HA K8s", "Broken dependency pulls Pod cleanly out of `EndpointSlice` (traffic drains cleanly) instead of causing liveness restart loops"],
          ],
        },
      ],
    },
    {
      id: "month-3",
      title: "Month 3: K8s Pod Triage -> Cluster Administration & Internals (Weeks 9–12)",
      summary: "Stage 2B -> Stage 3 — Lock in App/Pod debugging first, then master K8s control plane, networking, scheduling & multi-node cluster admin.",
      blocks: [
        {
          type: "table",
          caption: "Weeks 9–12 Operating Table",
          headers: ["Week", "Core Study & Labs", "Hands-On Kubernetes Lab", "DSA & Interview Prep", "Exit Gate (Done When)"],
          rows: [
            ["**Week 9**", "**App/Pod Triage**: Exit codes (`137` OOMKilled, `139`, `1`), `CrashLoopBackOff`, `ImagePullBackOff`, `Pending` scheduling failures, ephemeral containers", "Rehearse fast Pod triage loop (`kubectl get`, `describe`, `logs --previous`, `events`, `top`) on broken app deployments in `kind`", "5 DSA Mediums (review weak patterns). Timed Go drill: bounded worker pool + graceful cancel", "Can diagnose any broken Deployment/Pod/Service/ConfigMap mismatch in under 5 minutes without docs"],
            ["**Week 10**", "**K8s Admin #1**: Control plane (`kube-apiserver`, `etcd`, `kube-scheduler`, `kube-controller-manager`), worker (`kubelet`, `kube-proxy`, `containerd`), `StatefulSet` vs `DaemonSet`, PDBs", "Spin up 3-node `kind` cluster; trace exact `kubectl apply` -> `etcd` -> Pod running lifecycle; add `PodDisruptionBudget` and practice `kubectl drain` under `k6` load", "5 DSA Mediums (timed 30m each). Rehearse `kubectl apply` control-plane flow aloud", "Can draw every control-plane/worker interaction from memory; `kubectl drain` completes with zero `5xx` errors"],
            ["**Week 11**", "**K8s Admin #2**: Pod CIDR, CNI (`Cilium`/`Calico`), `CoreDNS` & `ndots:5`, `iptables`/eBPF `kube-proxy` packet flow, QoS (`Guaranteed`/`Burstable`/`BestEffort`), Taints & Affinity", "Install Cilium (or Calico) in 3-node `kind`; debug CoreDNS with `dig`/`nslookup`, inspect `EndpointSlice` & eBPF/iptables rules, test Pod eviction & anti-affinity", "5 DSA Mediums + 1 timed Go concurrency drill. Explain external Client -> Gateway -> Service -> Pod packet path", "Can pinpoint why a Node evicts `BestEffort` Pods under pressure and diagnose CoreDNS or CNI routing failures"],
            ["**Week 12**", "**Cluster Admin Break-Fix Week**: Node pressure evictions, stuck PDB drains (`minAvailable: 100%`), tainted nodes, CoreDNS outages, broken `targetPort`/selectors", "Intentionally break your 3-node cluster across 5 cluster/admin failure modes and write a repeatable incident runbook", "5 DSA Mediums. Mock incident round: diagnose sudden 502s, DNS timeouts & OOM eviction storm on a production node", "Can triage all 5 cluster-level & pod-level failure states cleanly under interview pressure"],
          ],
        },
      ],
    },
    {
      id: "month-4",
      title: "Month 4: Security Layer-by-Layer (mTLS -> K8s Security -> Cloud Security) (Weeks 13–16)",
      summary: "Stage 4A — Now that Go + K8s Deployments + K8s Admin are solid, stack App/Transport Security, K8s Admission/Isolation, and standalone Cloud Security cleanly.",
      blocks: [
        {
          type: "table",
          caption: "Weeks 13–16 Operating Table",
          headers: ["Week", "Core Study & Labs", "Security Project Build", "DSA & Interview Prep", "Exit Gate (Done When)"],
          rows: [
            ["**Week 13**", "**App & Container Security**: TLS 1.3 handshake, PKI/X.509 SAN (`SPIFFE`), mTLS vs JWT, `SIGHUP` `atomic.Pointer` cert rotation, Distroless `--read-only --cap-drop=ALL`", "Harden **`sentinel-gw`** (Project 1 Phase 4): `make certs`, `RequireAndVerifyClientCert`, strip spoofed `X-Tenant-ID`, `SIGHUP` reload, non-root Distroless & 1-page STRIDE threat model", "5 DSA Mediums. System design drill #5: Zero-trust service-to-service AuthN/AuthZ & key rotation", "No client cert fails at TLS handshake; `SIGHUP` rotates certs with zero drops; STRIDE threat model published"],
            ["**Week 14**", "**K8s Admission & RBAC**: `Role`/`ClusterRole`, token projection, Pod Security Standards (`restricted`), `controller-runtime` & Kubebuilder Mutating vs Validating Webhooks", "Scaffold **Project 2 (`k8s-guardrail-controller`)**: wire TLS **Mutating + Validating Admission Webhooks** in `kind` + RBAC least privilege", "5 DSA Mediums. CloudSec #1: Kubernetes API admission order & RBAC escalation blast-radius review", "Mutating webhook injects safe defaults; Validating webhook rejects `runAsUser: 0`, `privileged: true`, or static `AWS_ACCESS_KEY_ID`/`AWS_SECRET_ACCESS_KEY`"],
            ["**Week 15**", "**K8s Network Isolation & AI/MCP Security**: Default-deny `NetworkPolicy`, SSRF, prompt-injected outbound exfiltration, least-privilege tool tokens & audit logs", "Add Namespace Guardrail Reconciler (self-healing default-deny `NetworkPolicy`) + `AgentPolicy` CRD + Python MCP worker routing outbound calls via `sentinel-gw` mTLS", "5 DSA Mediums. CloudSec #2: 5-min STRIDE threat model of a multi-tenant AI agent platform on K8s", "Deleting auto-created `NetworkPolicy` self-heals in seconds; unauthorized AI agent domains/tools are blocked & logged"],
            ["**Week 16**", "**Standalone Cloud Security (AWS/GCP)**: IAM evaluation (Explicit Deny, SCP, Boundary, Cross-Account `AssumeRole` + `ExternalId`, Condition keys, IRSA/Pod Identity), VPC/SGs/NACLs/PrivateLink, KMS envelope encryption, IMDSv2, CloudTrail/GuardDuty IR", "Add IRSA/Pod Identity roles + VPC PrivateLink/SG egress architecture & CloudTrail/GuardDuty detection playbook for your stack", "5 DSA Mediums. CloudSec #3 & #4: Leaked AWS key containment + 3 AM IAM spike & org-wide public S3 lockdown", "Can trace IAM evaluation, SGs vs NACLs, IMDSv2 SSRF defense & CloudTrail IR scenarios cleanly out loud"],
          ],
        },
      ],
    },
    {
      id: "month-5",
      title: "Month 5: Terraform IaC, CI/CD Supply Chain, Resume & Warm Pipeline (Weeks 17–20)",
      summary: "Stage 4B -> Pipeline — Lock down IaC + CI/CD supply chain for both repos, then turn proof-of-work into interviews.",
      blocks: [
        {
          type: "table",
          caption: "Weeks 17–20 Operating Table",
          headers: ["Week", "Core Study & Labs", "Portfolio & Pipeline Execution", "DSA & Interview Prep", "Exit Gate (Done When)"],
          rows: [
            ["**Week 17**", "**Terraform & Supply-Chain Security**: Encrypted remote S3 state locking, VPC/IAM/KMS modules, `tflint`/`checkov`/`trivy config`, `envtest`, GitHub OIDC, Gitleaks, Trivy, SBOM/Cosign, OPA/Kyverno", "Add modular Terraform (VPC + IAM + KMS + EKS/GKE) + `envtest` + GitHub OIDC CI (`go test -race`, Trivy `CRITICAL,HIGH`, Checkov, OPA/Kyverno) + Project 2 architecture diagram & STRIDE `README.md`", "6 DSA Mediums (<25 min each). Drill [Cloud Security Interview Bank](/interview/cloud-security)", "Both repos pass green security CI (`tflint`/`checkov`/Trivy/OIDC) and reproduce locally via 1 command (`make up`)"],
            ["**Week 18**", "Security architecture storytelling, translating internal backend work into reliability/scale/security impact", "Overhaul resume to *Backend & Cloud Infrastructure Engineer (Go, Python, K8s, AWS/GCP)* with quantified metrics from Projects 1 & 2", "6 DSA Mediums. Write 6 STAR stories from 2 YOE work + 5-min & 15-min project pitch scripts", "1-page ATS-clean resume with zero fluff and direct links to both repos + benchmarks"],
            ["**Week 19**", "Map 30 established Series B+ startups, fintechs, cloud-native product firms & Big Tech GCCs hiring Go/Platform/CloudSec", "Send 15 tailored outreach messages directly to HMs & Staff Engineers linking `k8s-guardrail-controller` + benchmarks; apply on ATS portals", "2 full timed mocks: 1 DSA/Go coding + 1 K8s/System Design. Log every gap in an error notebook", ">=15 targeted applications + warm referrals submitted across Backend (Go), Platform/Infra & CloudSec"],
            ["**Week 20**", "Close top mock weak areas (Go map/GC internals, K8s DNS timeouts, IAM cross-account assume-role chains)", "Submit next 15–20 high-fit roles; follow up on Week 19 outreach; publish 1 concise technical post on `pprof` or K8s guardrail controller", "2 full timed mocks: 1 Go machine coding + 1 CloudSec incident & threat-model round", "Active recruiter screens scheduled; error notebook shows closing trends on weak topics"],
          ],
        },
      ],
    },
    {
      id: "month-6",
      title: "Month 6: Interview Loops, 48-Hr Gap Closure & Offer Negotiation (Weeks 21–24)",
      summary: "Shift 70% of hours to timed execution, 48-hour post-interview remediation, and converting loops into competing offers.",
      blocks: [
        {
          type: "table",
          caption: "Weeks 21–24 Operating Table",
          headers: ["Week", "Primary Focus", "Execution Routine", "Targeted Practice & Remediation", "Exit Gate (Done When)"],
          rows: [
            ["**Week 21**", "Early Screens & Online Assessments", "Complete recruiter calls & OAs; keep 5–10 fresh targeted applications going weekly", "1 daily timed DSA Medium (30m) + 2 weekly Go concurrency drills (worker pool, fan-in/out, rate limiter)", "Consistently solving unfamiliar Mediums cleanly under 30 min with edge cases handled"],
            ["**Week 22**", "Technical Deep-Dive Loops (Rounds 2–3)", "Run live coding, Go machine-coding & K8s debugging loops; fix every question that slowed you down within 48 hours", "2 mock system design & incident rounds (multi-region secrets rotation, cascading K8s 503 triage)", "Zero repeated mistakes across consecutive company loops"],
            ["**Week 23**", "Hiring Manager, Security & Final Loops", "Present Projects 1 & 2 confidently—tradeoffs, `pprof` numbers, threat model, and 100x scale evolution", "Rehearse CloudSec whiteboard scenarios (IAM least privilege, container blast radius, OIDC) + STAR stories", "Advancing to final/HM rounds with at least 2–3 target companies"],
            ["**Week 24**", "Offer Evaluation & Negotiation", "Compare total comp (base, equity/RSUs, bonus), Go/K8s/security scope & mentorship; negotiate calmly with timelines", "Light daily warmup only (1 easy/medium) if final loops remain—protect sleep & sharpness", "Signed offer aligned with Go, K8s & Cloud-Infra Security (`Backend Go`, `Platform/Infra`, `CloudSec`, `Security SWE`)"],
          ],
        },
      ],
    },
    {
      id: "five-rounds-mistakes",
      title: "5 Interview Rounds & 3 Switch-Derailing Mistakes",
      summary: "Calibrate for what established startups & Big Tech test across all 5 rounds.",
      blocks: [
        {
          type: "ol",
          items: [
            "**Round 1 — DSA & Problem Solving**: 1–2 LeetCode Mediums (graphs, trees, sliding window, binary search, heaps). Use Python or Go—whichever makes you fastest and cleanest.",
            "**Round 2 — Practical Go & Concurrency Machine Coding**: Bounded worker pool, thread-safe TTL cache, rate limiter, or concurrent pipeline with `context` cancellation and `go test -race` cleanliness.",
            "**Round 3 — System Design & K8s/Infra Deep Dive**: Scaling Docker Compose -> K8s, debugging intermittent 502s / `CrashLoopBackOff`, cluster upgrades with PDBs, or explaining the K8s controller reconciliation loop.",
            "**Round 4 — Cloud Security & Threat Modeling**: Least-privilege IAM, IRSA over static secrets, default-deny pod networking, CI/CD OIDC supply-chain hardening, and live incident containment.",
            "**Round 5 — Hiring Manager / Ownership**: Production incident postmortems, tradeoffs chosen, and walking through `sentinel-gw` + `k8s-guardrail-controller` end-to-end.",
          ],
        },
        {
          type: "callout",
          tone: "trap",
          title: "Three Mistakes That Derail 6-Month Switches",
          text: "Never violate these three guardrails:",
          items: [
            "**Waiting until Month 5 to start DSA**: Product firms & Big Tech filter ruthlessly on Round 1; daily reps beat cramming.",
            "**Collecting certifications instead of building**: CKA/AWS badges help HR filters only when backed by real Go systems and K8s debugging stories.",
            "**Building a toy CRUD app instead of an infrastructure system**: Everyone has Go + Postgres CRUD; `sentinel-gw` + a `controller-runtime` Admission Controller in Go prove genuine infrastructure depth.",
          ],
        },
      ],
    },
  ],
};
