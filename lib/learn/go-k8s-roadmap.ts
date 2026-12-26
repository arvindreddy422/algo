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
          caption: "Exact Page-by-Page Execution Order Inside This App",
          headers: ["When", "Open This Page", "What to Execute"],
          rows: [
            ["**Today · Block 1 (45m)**", "[DSA Dashboard](/) + [Python DSA Arsenal](/python-dsa)", "Solve 1–2 LeetCode Mediums (Arrays, Hashing, Two Pointers) using your fastest DSA language."],
            ["**Today · Block 2 (45m)**", "[Go Study Path](/golang) -> Levels 1–3, then [Level 5](/golang/level-05-concurrency)", "Lock in slice headers, implicit interfaces, `errors.Is/As`, `defer`, and `net/http` server timeouts."],
            ["**Today · Block 3 (45m)**", "[Go Concurrency Simulations](/go-concurrency-labs) + [Go Machine Coding](/go-machine-coding)", "Run the first 3 Go simulations with `go run -race` and code Drill #2 (CLI HTTP client with `context.WithTimeout`)."],
            ["**This Weekend (5–6h)**", "[Flagship Projects Blueprint](/projects-blueprint) (`sentinel-gw` Week 1)", "Scaffold `sentinel-gw`, build `cmd/mock-upstream` + `httputil.ReverseProxy`, and clear Week 1 Exit Gate (`go test -race ./...`)."],
            ["**Month 2 (Weeks 5–8)**", "[Docker Guide](/docker) + [Docker Workshop](/workshops/docker) + [Infra & Production](/infra)", "Add mTLS + `SIGHUP` cert reload, gRPC, Prometheus/OTel, non-root Distroless `--read-only`, `k6`, and `pprof` tuning."],
            ["**Month 3 (Weeks 9–12)**", "[Kubernetes Guide](/kubernetes) + [K8s Interview Bank](/interview/kubernetes)", "Run 3-node `kind` cluster labs: `kubectl apply` lifecycle, Cilium/Gateway API, Probes, PDBs, QoS, and 5-way break-fix drills."],
            ["**Month 4 (Weeks 13–16)**", "[Cloud Security & IAM](/cloud-security) + [Projects Blueprint (Project 2)](/projects-blueprint#project-2-k8s-guardrail)", "Build `k8s-guardrail-controller` (Kubebuilder + Webhook + `AgentPolicy` CRD + Python MCP agent + `envtest`) + Terraform + `checkov`."],
            ["**Month 5–6 (Weeks 17–24)**", "[GitHub Actions & OIDC](/github-actions) + [HLD Book](/hld) + [Interview Hub](/interview)", "Wire CI/CD security gates (Trivy/OPA/Kyverno), STAR stories, ATS resume, 2 timed mocks/week, and 48h post-interview remediation."],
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
            ["**Mon–Thu** (Study Block)", "45 min / day (3 hrs)", "Focused reading, local `kind` break-fix labs, Linux/K8s/IAM drills ([Go Concurrency Labs](/go-concurrency-labs), [Kubernetes](/kubernetes), [Cloud Security](/cloud-security))"],
            ["**Saturday & Sunday**", "5–6 hrs total", "Deep project engineering (`sentinel-gw` / `k8s-guardrail-controller`), `k6` load testing, + one 45-min architecture or threat-model write-up"],
          ],
        },
      ],
    },
    {
      id: "month-1",
      title: "Month 1: Idiomatic Go, Concurrency & Core Gateway (Weeks 1–4)",
      summary: "Think natively in Go's runtime & memory model while shipping the non-TLS core of `sentinel-gw`.",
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
      title: "Month 2: mTLS Security, gRPC, Containers & Profiling (Weeks 5–8)",
      summary: "Turn `sentinel-gw` into a cryptographically authenticated, Distroless container with gRPC, OTel/Prometheus, and `pprof`-proven performance.",
      blocks: [
        {
          type: "table",
          caption: "Weeks 5–8 Operating Table",
          headers: ["Week", "Core Study & Labs", "Project 1 Build (sentinel-gw)", "DSA & Interview Prep", "Exit Gate (Done When)"],
          rows: [
            ["**Week 5**", "TLS 1.3 handshake, PKI/X.509 certs, SAN URIs (SPIFFE format), mTLS vs JWT tradeoffs, header spoofing threats", "Add `make certs` (CA, server cert, `tenant-a`/`tenant-b` client certs). Enforce TLS 1.3 + `RequireAndVerifyClientCert`, strip `X-Tenant-ID`, bind verified SAN into context", "8 DSA Mediums (Graphs: BFS/DFS, Topo Sort). System design drill #2: Service-to-service AuthN/AuthZ", "Requests without valid client cert fail at TLS handshake; `tenant-a` hitting `429` does not impact `tenant-b`"],
            ["**Week 6**", "Atomic zero-downtime cert rotation (`GetConfigForClient`), HTTP/2 multiplexing, Protobuf, gRPC interceptors & deadlines", "Add hot cert reload via `SIGHUP` + `atomic.Pointer` swap. Add gRPC forwarding endpoint sharing the same mTLS CA & identity middleware", "8 DSA Mediums (Heaps, Intervals). Machine coding: thread-safe TTL cache with eviction in 45 min", "Rotating server certs via `SIGHUP` serves new cert serial on fresh connections with zero dropped active calls"],
            ["**Week 7**", "Linux namespaces (`PID`, `NET`, `MNT`), `cgroups v2`, container hardening, Prometheus metric types, OpenTelemetry tracing", "Expose `/metrics` (RPS, p99 histograms, in-flight gauge, 429s, circuit state) + OTel traces wired to Prometheus + Grafana + Tempo. Build `distroless/static:nonroot` Dockerfile", "8 DSA Mediums (Tries, Union-Find). System design drill #3: Multi-tenant notification & webhook pipeline", "Container runs with `--read-only --cap-drop=ALL --security-opt=no-new-privileges` and live Grafana dashboards populate"],
            ["**Week 8**", "Go GC basics, escape analysis (`-gcflags=\"-m\"`), `pprof` CPU/heap/goroutine profiling, `k6` load testing", "Run steady, 10x spike & fault `k6` scripts. Capture 30s CPU & heap profiles on `127.0.0.1:9090/debug/pprof`, optimize >=1 alloc bottleneck, publish `README` + threat model", "8 DSA Mediums (1D/2D DP essentials). System design drill #4: Resilient API gateway", "`README.md` documents before/after RPS, p99 latency, allocs/op, and 1-page threat model; Project 1 is portfolio-complete"],
          ],
        },
      ],
    },
    {
      id: "month-3",
      title: "Month 3: Kubernetes Architecture & Production Debugging (Weeks 9–12)",
      summary: "Master control-plane internals, networking, scheduling, and incident triage on a 3-node local `kind` cluster.",
      blocks: [
        {
          type: "table",
          caption: "Weeks 9–12 Operating Table",
          headers: ["Week", "Core Study & Labs", "Hands-On Kubernetes Lab", "DSA & Interview Prep", "Exit Gate (Done When)"],
          rows: [
            ["**Week 9**", "Control plane (`kube-apiserver`, `etcd`, `kube-scheduler`, `kube-controller-manager`) & node components (`kubelet`, `kube-proxy`, `containerd`)", "Spin up a 3-node local `kind` cluster. Trace full `kubectl apply` lifecycle from API validation & `etcd` write to `kubelet` container start", "5 DSA Mediums (review weak patterns). Rehearse `kubectl apply` control-plane flow aloud", "Can draw & explain every control-plane and worker component interaction from memory without notes"],
            ["**Week 10**", "`Deployment` vs `StatefulSet` vs `DaemonSet`, rolling update math (`maxSurge`/`maxUnavailable`), probes, `PodDisruptionBudget`s", "Deploy `sentinel-gw` + `mock-upstream` into `kind` with non-root `securityContext`, ConfigMaps, HPA & PDBs. Practice rolling upgrades under live `k6` load", "5 DSA Mediums (timed 30m each). System design drill #5: Migrating Docker Compose to HA K8s", "Rolling update + `kubectl drain` completes with zero `5xx` errors under active `k6` traffic"],
            ["**Week 11**", "Pod CIDR, CNI basics (Cilium/Calico), CoreDNS, `ClusterIP`/`NodePort`/Ingress vs Gateway API, `iptables`/eBPF `kube-proxy`", "Install Cilium (or Calico) in `kind`. Expose `sentinel-gw` via Gateway API / Ingress, trace DNS with `dig`/`nslookup`, inspect Endpoints during restarts", "5 DSA Mediums + 1 timed Go concurrency drill. Explain packet path: Client -> Gateway/Ingress -> Service -> Pod", "Can diagnose a broken Service selector, CoreDNS timeout, or wrong `targetPort` in under 5 minutes"],
            ["**Week 12**", "Requests vs limits, QoS (`Guaranteed`, `Burstable`, `BestEffort`), OOM eviction order, taints/tolerations, affinity/anti-affinity", "**Break-Fix Week**: Intentionally break cluster 5 ways (`ImagePullBackOff`, `CrashLoopBackOff`, `OOMKilled`, unschedulable `Pending`, failed drain) & write runbook", "5 DSA Mediums. Mock incident round: diagnose sudden 502s & OOM kills on a production node", "Can triage all 5 failure states using `describe`, `logs --previous`, `events`, and `top` without searching docs"],
          ],
        },
      ],
    },
    {
      id: "month-4",
      title: "Month 4: Cloud IAM, K8s Security & Project 2 Controller (Weeks 13–16)",
      summary: "Build deep Cloud Security differentiation and ship Project 2 (`k8s-guardrail-controller` + Python MCP agent + Terraform).",
      blocks: [
        {
          type: "table",
          caption: "Weeks 13–16 Operating Table",
          headers: ["Week", "Core Study & Labs", "Project 2 Build (k8s-guardrail-controller)", "DSA & Interview Prep", "Exit Gate (Done When)"],
          rows: [
            ["**Week 13**", "AWS/GCP IAM evaluation (explicit deny, SCPs, boundaries), Roles over static keys, IRSA / Pod Identity / GKE WI, CloudTrail", "Study `controller-runtime` & Kubebuilder (informers, workqueues, reconciliation). Scaffold Project 2 + TLS Validating Admission Webhook in `kind`", "5 DSA Mediums. CloudSec #1: Leaked AWS access key pushed to public GitHub repo", "Applying a Pod with `runAsUser: 0`, `privileged: true`, or `AWS_SECRET_ACCESS_KEY` env is rejected by webhook"],
            ["**Week 14**", "K8s RBAC (`Role`/`ClusterRole`, token projection), PSS (`restricted`), default-deny `NetworkPolicy`, KMS secrets encryption at rest", "Add Go Reconciler watching labeled namespaces: auto-creates & self-heals default-deny `NetworkPolicy` + approved Gateway/DNS egress", "5 DSA Mediums. CloudSec #2: Investigating anomalous IAM API spikes & blocking public S3/GCS org-wide", "Deleting the auto-generated `NetworkPolicy` causes your Go controller to recreate it within seconds"],
            ["**Week 15**", "Securing AI/LLM & MCP tool-calling workloads (SSRF, prompt-injected exfiltration, least-privilege tokens, egress filtering, audit logs)", "Add lightweight Python MCP/AI-agent worker Pod; route outbound tool calls through `sentinel-gw` via mTLS + CRD `AgentPolicy` allowlists", "5 DSA Mediums. CloudSec #3: 5-min STRIDE threat model of a multi-tenant AI agent platform on K8s", "Python agent calls allowlisted tools via mTLS while unauthorized domains/tools are blocked & logged"],
            ["**Week 16**", "Terraform workflow: remote state + locking, modules, least-privilege IAM roles, VPC private subnets, drift detection", "Write modular Terraform provisioning AWS/GCP networking, Workload Identity roles & EKS/GKE cluster config (`terraform plan` + `tflint`/`checkov`)", "5 DSA Mediums. CloudSec #4: Hardening CI/CD with OIDC federation instead of static keys", "`terraform validate`, `checkov`/`tfsec`, and Project 2 `envtest` integration tests all pass cleanly"],
          ],
        },
      ],
    },
    {
      id: "month-5",
      title: "Month 5: Supply-Chain Hardening, Portfolio & Warm Pipeline (Weeks 17–20)",
      summary: "Wire automated CI security gates, overhaul your resume, and start warm referrals before mass applications.",
      blocks: [
        {
          type: "table",
          caption: "Weeks 17–20 Operating Table",
          headers: ["Week", "Core Study & Labs", "Portfolio & Pipeline Execution", "DSA & Interview Prep", "Exit Gate (Done When)"],
          rows: [
            ["**Week 17**", "Supply-chain security: SBOMs, Trivy image scan, OPA Gatekeeper / Kyverno policy-as-code, GitHub Actions OIDC", "Wire CI for both repos: `go test -race`, `golangci-lint`, Trivy (`CRITICAL,HIGH`), `checkov` IaC scan, OPA/Kyverno policy tests", "6 DSA Mediums (<25 min each). Review Go concurrency edge cases (deadlocks, channel close rules)", "Both repos have green security CI, clean architecture diagrams & 1-command local repro (`make up`)"],
            ["**Week 18**", "STRIDE storytelling, translating backend work into reliability/scale/security impact", "Overhaul resume to *Backend & Cloud Infrastructure Engineer (Go, Python, K8s, AWS/GCP)* with quantified metrics from Projects 1 & 2", "6 DSA Mediums. Write 6 STAR stories from 2 YOE work + 5-min & 15-min project pitch scripts", "1-page ATS-clean resume with zero fluff and direct links to both repos + benchmarks"],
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
