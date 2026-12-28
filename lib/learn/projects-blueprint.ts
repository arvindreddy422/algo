import type { LearnLesson } from "./types";

export const projectsBlueprintLesson: LearnLesson = {
  slug: "projects-blueprint",
  eyebrow: "Flagship Engineering Projects · Portfolio Proof",
  title: "Flagship Go + Kubernetes Projects: sentinel-gw & K8s Guardrail Controller",
  subtitle:
    "Two infrastructure-grade repositories (not toy CRUD apps) that hold up under senior Go, Kubernetes, and Cloud Security interviews—complete with architecture matrices, repo layouts, 4-week TDD gates, pprof/k6 verification, and interview defenses.",
  accent: "sky",
  readTime: "22 min read",
  objectives: [
    "Build **Project 1 (`sentinel-gw`)**: a Go mTLS rate-limiting reverse proxy & gRPC gateway with dual listeners (`:8443` public vs `127.0.0.1:9090` admin), `singleflight` cache, load shedder, circuit breaker, OTel, `k6`, and `pprof`.",
    "Build **Project 2 (`k8s-security-guardrail`)**: a Go `controller-runtime` operator & Admission Webhook enforcing non-root/read-only Pods, blocking static AWS keys, injecting default-deny `NetworkPolicy`, and gating Python AI agent tool calls.",
    "Ship both together via **Terraform + GitHub Actions OIDC + Trivy + OPA/Kyverno** with a 1-page Threat Model and benchmark numbers.",
  ],
  prev: { href: "/cloud-security", label: "Prev: Cloud Security, IAM & Terraform" },
  next: { href: "/go-k8s-roadmap", label: "Next: 3-Month Go + K8s Intensive Plan" },
  relatedLinks: [
    { href: "/go-k8s-roadmap", label: "Where to Start Today (Ordered Plan)" },
    { href: "/golang", label: "Go Study Path" },
    { href: "/kubernetes", label: "Kubernetes Basics & Control Plane" },
  ],
  sections: [
    {
      id: "sentinel-architecture",
      title: "Project 1 (sentinel-gw): Architecture & Request Lifecycle",
      summary: "Dual listeners (public `:8443` vs localhost `:9090`), 8-stage middleware chain, and Security Design Matrix.",
      blocks: [
        {
          type: "p",
          text: "Build `sentinel-gw` as a standalone Go repository using stdlib (`net/http`, `net/http/httputil`, `crypto/tls`, `sync`, `context`) plus minimal production libraries (`go-chi/chi`, `google.golang.org/grpc`, `prometheus/client_golang`, `go.opentelemetry.io/otel`). Hand-writing the sharded rate limiter, `singleflight` TTL cache, circuit breaker, load shedder, and mTLS plumbing proves systems mastery.",
        },
        {
          type: "callout",
          tone: "rule",
          title: "Dual Listeners: Public Data Plane vs. Private Admin Plane",
          text: "Bind **two separate `http.Server` listeners** in the same Go binary: public TLS/mTLS (`:8443`) for client traffic, and localhost-only admin (`127.0.0.1:9090`) for `/metrics`, `/healthz`, `/readyz`, and `/debug/pprof/`. **Never expose `pprof` or raw metrics on the public port!**",
        },
        {
          type: "ol",
          items: [
            "**TLS 1.3 & mTLS Handshake (`crypto/tls`)**: Rejects untrusted peers before HTTP parsing; uses `GetConfigForClient` + `atomic.Pointer` for zero-downtime certificate rotation.",
            "**Identity & Header Sanitization**: Extracts verified tenant ID from `r.TLS.PeerCertificates[0]` SAN URI (`spiffe://sentinel.local/tenant/a`) into `context.Context`. **Strips** untrusted client `X-Tenant-ID` and `X-Forwarded-*` headers to block identity spoofing.",
            "**Observability & Panic Recovery**: Attaches `request_id`, starts an OpenTelemetry span, tracks `gw_inflight_requests` & p99 histograms, and recovers panics into structured `500` responses.",
            "**Per-Tenant Sharded Token-Bucket Limiter**: 32-shard `RWMutex` map; returns `429 Too Many Requests` + `Retry-After` without global lock contention.",
            "**Stampede-Proof TTL Cache (`GET` only)**: Tenant-scoped bounded cache wrapped in `golang.org/x/sync/singleflight` so 200 concurrent misses trigger 1 upstream call.",
            "**Bounded Concurrency Load Shedder**: Fixed-capacity buffered semaphore `chan struct{}` using `select` against `r.Context().Done()` and short acquire timeout -> `503 Service Unavailable` immediately instead of OOM goroutine pileups.",
            "**Per-Upstream Circuit Breaker**: 3-state machine (`Closed -> Open -> Half-Open`) failing fast when an upstream degrades.",
            "**Reverse Proxy / gRPC Forwarding**: `httputil.ReverseProxy` with tuned `http.Transport` timeouts + pooling, plus HTTP/2 gRPC forwarding with mTLS.",
          ],
        },
        {
          type: "table",
          caption: "Component & Security Design Matrix",
          headers: ["Component", "Go Implementation Detail", "Threat / Failure Mitigated"],
          rows: [
            ["`http.Server`", "`ReadHeaderTimeout`, `ReadTimeout`, `WriteTimeout`, `IdleTimeout`, `MaxHeaderBytes`", "Slowloris & memory-exhaustion DoS"],
            ["mTLS Loader", "`tls.VersionTLS13`, `RequireAndVerifyClientCert`, `atomic.Pointer` reload", "Rogue clients, header spoofing, expired cert outages"],
            ["Rate Limiter", "32-shard bucket map + context-stopped cleanup goroutine", "Noisy-neighbor abuse & goroutine/memory leaks"],
            ["TTL Cache", "Bounded capacity + `singleflight.Group` + tenant-prefixed keys", "Cache stampedes & cross-tenant cache poisoning"],
            ["Circuit Breaker", "Mutex-protected state machine with half-open probe cap", "Cascading failures & retry storms"],
            ["Container Image", "Multi-stage `CGO_ENABLED=0` on `distroless/static:nonroot` + `--read-only`", "Shell-based post-exploitation & escape surface"],
          ],
        },
        {
          type: "code",
          lang: "plaintext",
          label: "TEXT · sentinel-gw Repository Layout",
          caption: "Clean `cmd/` + `internal/` + `deploy/` structure ready for portfolio review.",
          code: `sentinel-gw/
├── cmd/
│   ├── gateway/main.go          # Wiring, dual listeners (:8443 + 127.0.0.1:9090), graceful drain
│   └── mock-upstream/main.go    # Test backend supporting ?delay=500ms and ?status=500
├── internal/
│   ├── config/                  # Typed config + validation
│   ├── tlsutil/                 # mTLS config + SIGHUP atomic cert reloader
│   ├── middleware/              # Identity extraction, header strip, logging, OTel, recovery
│   ├── ratelimit/               # 32-shard token-bucket limiter + eviction
│   ├── cache/                   # Bounded TTL cache + singleflight.Group
│   ├── resilience/              # Circuit breaker + buffered-channel concurrency shedder
│   ├── proxy/                   # httputil.ReverseProxy + gRPC mTLS forwarder
│   └── telemetry/               # Prometheus registry + OTel tracer setup
├── deploy/
│   ├── Dockerfile               # Multi-stage non-root Distroless build
│   ├── docker-compose.yml       # Gateway + mock upstreams + Prometheus/Grafana/Tempo
│   └── k6/loadtest.js           # Steady, 10x spike, and fault-injection scripts
├── certs/                       # Git-ignored local CA, server & tenant client certs
└── Makefile                     # make certs, make test-race, make up, make loadtest`,
        },
      ],
    },
    {
      id: "sentinel-weeks",
      title: "sentinel-gw: Build Milestones & TDD Gates (Weeks 1–6 Core -> Week 13 Hardening)",
      summary: "Ship functional Go gateway + observability first (Weeks 1–6) so you can deploy it into Kubernetes in Weeks 7–12, then layer full mTLS & Distroless hardening in Week 13.",
      blocks: [
        {
          type: "h",
          text: "Weeks 1–2 · Core Reverse Proxy, Load Shedding & Graceful Shutdown",
        },
        {
          type: "ul",
          items: [
            "**Build**: `cmd/mock-upstream` (`?delay=500ms`, `?status=500`); `httputil.ReverseProxy` + tuned `http.Transport` (`MaxIdleConnsPerHost`, `DialContext`, `ResponseHeaderTimeout`); strict `http.Server` timeouts; buffered-channel load shedder; `signal.NotifyContext` flipping `/readyz` to `503` and calling `srv.Shutdown(ctx)` (10s deadline).",
            "**TDD Gate**: `go test -race ./...` passes cleanly; send a 2s slow `curl` request and press `Ctrl+C` midway -> active request finishes with `200`, new requests during drain fail fast.",
          ],
        },
        {
          type: "h",
          text: "Weeks 3–4 · Sharded Rate Limiter, Circuit Breaker & Stampede-Proof Cache",
        },
        {
          type: "ul",
          items: [
            "**Build**: 32-shard token-bucket limiter (`internal/ratelimit`) with context-cancelled cleanup goroutine; 3-state circuit breaker (`Closed`/`Open`/`Half-Open`); tenant-scoped TTL cache wrapped in `singleflight.Group`—all behind small Go interfaces.",
            "**TDD Gate**: Stress test with 200 concurrent goroutines under `go test -race`; prove 100 simultaneous cache misses trigger **1** upstream hit; point at `mock-upstream?status=500` and verify circuit trips `Open` (`503` without touching upstream during cooldown).",
          ],
        },
        {
          type: "h",
          text: "Weeks 5–6 · gRPC Forwarding, OTel/Prometheus, Containers, k6 & pprof Tuning",
        },
        {
          type: "ul",
          items: [
            "**Build**: HTTP/2 gRPC forwarding endpoint; Prometheus metrics on `127.0.0.1:9090/metrics` (`gw_requests_total`, `gw_request_duration_seconds`, `gw_inflight_requests`, `gw_rate_limited_total`, `gw_circuit_breaker_state`); OpenTelemetry traces wired to Compose (Prometheus + Grafana + Tempo); multi-stage Dockerfile.",
            "**Portfolio Gate**: Run `k6` (steady, 10x spike, fault injection) while capturing `/debug/pprof/profile?seconds=30` and `/debug/pprof/heap`. Fix at least one real bottleneck (`sync.Pool` buffer reuse, cache-key alloc reduction, or lock sharding) and publish **before/after RPS, p95/p99, and heap allocs** in `README.md` (then deploy this gateway to `kind` across Weeks 7–12!).",
          ],
        },
        {
          type: "h",
          text: "Week 13 · mTLS Termination, SIGHUP Rotation, Distroless Hardening & STRIDE",
        },
        {
          type: "ul",
          items: [
            "**Build**: `make certs` generating local Root CA, server cert, and `tenant-a`/`tenant-b` client certs with SAN URIs (`spiffe://sentinel.local/tenant/a`); `internal/tlsutil` (`TLS 1.3`, `RequireAndVerifyClientCert`, `sync/atomic.Pointer` hot reload on `SIGHUP`); strip `X-Tenant-ID` and bind peer SAN into `context.Context`; upgrade container to `distroless/static:nonroot` with `--read-only --cap-drop=ALL --security-opt=no-new-privileges` and add the 1-page **STRIDE Threat Model** to `README.md`.",
            "**TDD Gate**: Requests without a client cert fail at TLS handshake; exhausting `tenant-a` returns `429` while `tenant-b` keeps getting `200`; rotate cert via `make certs` + `kill -HUP` and confirm new connections see the new serial with zero dropped traffic.",
          ],
        },
        {
          type: "code",
          lang: "go",
          label: "GO · Hot mTLS Cert Reloader + SAN Tenant Extraction",
          caption: "Lock-free `atomic.Pointer` swap on `SIGHUP` + stripping spoofed client `X-Tenant-ID` headers.",
          code: `type CertReloader struct {
    cur atomic.Pointer[tls.Certificate]
}

func (cr *CertReloader) GetCertificate(*tls.ClientHelloInfo) (*tls.Certificate, error) {
    return cr.cur.Load(), nil
}

func ExtractTenant(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        r.Header.Del("X-Tenant-ID") // Prevent header spoofing!
        r.Header.Del("X-Forwarded-For")
        if r.TLS == nil || len(r.TLS.PeerCertificates) == 0 {
            http.Error(w, "client cert required", http.StatusUnauthorized)
            return
        }
        tenant := r.TLS.PeerCertificates[0].URIs[0].String()
        ctx := context.WithValue(r.Context(), tenantKey{}, tenant)
        next.ServeHTTP(w, r.WithContext(ctx))
    })
}`,
        },
      ],
    },
    {
      id: "sentinel-interview-checklist",
      title: "Project 1: 4 Staff-Engineer Interview Questions (Do Not Skip)",
      summary: "Ensure your `README.md` and spoken pitch answer these four exact questions cleanly.",
      blocks: [
        {
          type: "qa",
          q: "1. Why sharded locks instead of one global `sync.Mutex`?",
          a: "A single mutex serializes every incoming request across all CPU cores on a global map lookup. Splitting into 32 shards (`fnv32a(tenant) % 32`) cuts contention 32x—back this up in `README.md` with your exact `go test -bench=. -benchmem` numbers comparing 1 lock vs. 32 shards.",
        },
        {
          type: "qa",
          q: "2. Why derive tenant ID from an mTLS SAN URI instead of an API key or HTTP header?",
          a: "Client-supplied `X-Tenant-ID` headers are trivially spoofed, and API keys travel in headers that leak in proxy logs. mTLS authenticates the peer cryptographically during the TLS 1.3 handshake (`r.TLS.PeerCertificates[0].URIs`), never sends secrets per request, and leaves zero room for spoofing once edge middleware strips incoming headers.",
        },
        {
          type: "qa",
          q: "3. What happens in `sentinel-gw` if an upstream hangs for 60 seconds?",
          a: "Three layers cooperate: (1) the bounded concurrency channel caps active goroutines and sheds excess requests immediately with `503`; (2) `http.Transport.ResponseHeaderTimeout` aborts hung upstream calls after e.g. 2s; (3) the circuit breaker trips `Open` after threshold failures, failing fast during cooldown so goroutines never pile up to OOM.",
        },
        {
          type: "qa",
          q: "4. How do you reproduce the full stack locally?",
          a: "One command: `make certs && make up && make loadtest` — generates local mTLS CA/tenant certs, boots `sentinel-gw` + mock upstreams + Prometheus/Grafana/Tempo in Docker Compose, and runs `k6` printing live p95/p99 latency and error rates.",
        },
      ],
    },
    {
      id: "project-2-k8s-guardrail",
      title: "Project 2 (Flagship K8s Security): k8s-guardrail-controller & AI Agent Policy",
      summary: "Kubebuilder / `controller-runtime` operator + Admission Webhook + `AgentPolicy` CRD + Python MCP agent + Terraform (`tflint`/`checkov`) + `envtest`.",
      blocks: [
        {
          type: "p",
          text: "Everyone has a Go REST API with Postgres. Building **`k8s-guardrail-controller`** in Go (`sigs.k8s.io/controller-runtime` + Kubebuilder informers/workqueues) signals immediately to hiring managers that you understand the Kubernetes reconciliation loop, admission pipeline, and cloud/AI-workload security.",
        },
        {
          type: "ul",
          items: [
            "**Week 13 · Mutating + Validating Admission Webhooks (TLS in `kind`)**: Understand API server admission order—**Mutating** runs first to inject hardened defaults (e.g., `automountServiceAccountToken: false` and strict Pod labels), then **Validating** runs after schema settlement to reject any Pod with `runAsUser: 0`, `privileged: true`, missing `readOnlyRootFilesystem: true`, or static cloud keys (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `GOOGLE_APPLICATION_CREDENTIALS`) in `env`.",
            "**Week 14 · Namespace Guardrail Reconciler**: Watches labeled namespaces (`security.sentinel.io/enforce: strict`) and self-heals a default-deny `NetworkPolicy` + approved Gateway/DNS egress + `PodDisruptionBudget` within seconds if manually deleted.",
            "**Week 15 · AI/LLM & MCP Tool-Call CRD (`AgentPolicy`)**: Deploy a lightweight Python MCP/AI-agent worker Pod; route all outbound tool calls through **`sentinel-gw`** over mTLS with allowlisted tool/domain policies enforced by Project 2's custom `AgentPolicy` CRD (stopping SSRF and prompt-injected exfiltration).",
            "**Week 16 · Modular Terraform + IaC & `envtest` Gates**: Provision AWS/GCP networking, Workload Identity roles (IRSA / Pod Identity), and EKS/GKE config in Terraform (`terraform validate`, `tflint`, `checkov`/`tfsec`) + `controller-runtime` `envtest` integration tests.",
            "**Week 17 · End-to-End CI/CD Ship & Threat Model**: Wire both `sentinel-gw` and `k8s-guardrail-controller` with GitHub Actions OIDC, `go test -race`, `golangci-lint`, Trivy (`CRITICAL,HIGH`), and OPA/Kyverno policy tests, plus an architecture diagram and concise **STRIDE threat model** in `README.md` (covering webhook `failurePolicy: Fail` vs `Ignore` availability risks, SSRF/prompt-injected exfiltration, and controller RBAC blast radius).",
          ],
        },
        {
          type: "code",
          lang: "go",
          label: "GO · controller-runtime Level-Triggered Reconcile Skeleton",
          caption: "Idempotently ensure a default-deny `NetworkPolicy` exists in every guarded namespace.",
          code: `func (r *GuardrailReconciler) Reconcile(ctx context.Context, req ctrl.Request) (ctrl.Result, error) {
    var ns corev1.Namespace
    if err := r.Get(ctx, req.NamespacedName, &ns); err != nil {
        return ctrl.Result{}, client.IgnoreNotFound(err)
    }
    if ns.Labels["security.sentinel.io/enforce"] != "strict" {
        return ctrl.Result{}, nil
    }
    netpol := &networkingv1.NetworkPolicy{
        ObjectMeta: metav1.ObjectMeta{Name: "default-deny-all", Namespace: ns.Name},
    }
    _, err := controllerutil.CreateOrUpdate(ctx, r.Client, netpol, func() error {
        netpol.Spec = networkingv1.NetworkPolicySpec{
            PodSelector: metav1.LabelSelector{},
            PolicyTypes: []networkingv1.PolicyType{
                networkingv1.PolicyTypeIngress,
                networkingv1.PolicyTypeEgress,
            },
        }
        return controllerutil.SetControllerReference(&ns, netpol, r.Scheme)
    })
    return ctrl.Result{}, err
}`,
        },
      ],
    },
  ],
};
