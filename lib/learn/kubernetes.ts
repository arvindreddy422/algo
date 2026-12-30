import type { LearnLesson } from "./types";

export const kubernetesLesson: LearnLesson = {
  slug: "kubernetes",
  eyebrow: "Container Orchestration · Crispy Study Guide",
  title: "Kubernetes (App Deployment, Probes, Drain, Debugging & Controllers)",
  subtitle:
    "Focused CKAD + Backend Kubernetes essentials: Deployments, ClusterIP gRPC traps, ConfigMaps/Secrets/IRSA, Probes, zero-5xx SIGTERM drain, HPA/CFS throttling, kubectl triage, and controller-runtime.",
  accent: "cyan",
  readTime: "15 min read",
  objectives: [
    "Ship zero-downtime **Deployments** with proper `readinessProbe`, `livenessProbe`, `startupProbe`, and `SIGTERM` drain (`preStop` + `terminationGracePeriodSeconds`).",
    "Understand **ClusterIP Services, Ingress/Gateway API, and the HTTP/2 gRPC single-TCP-connection LB trap**.",
    "Avoid **CFS CPU throttling** (`limits.cpu`) and **OOMKills (Exit 137)** (`limits.memory` vs Go `GOMEMLIMIT`).",
    "Triage broken Pods in 30 seconds (`get pods`, `describe`, `logs --previous`, `events`) and explain **Informers + `controller-runtime` Reconcile**.",
  ],
  heroImage: {
    src: "/images/infra/kubernetes-runtime-flow.jpg",
    alt: "Kubernetes Pod Scheduling, Probes, Service Traffic, and Graceful SIGTERM Drain",
    caption: "Request & Pod lifecycle: Deployment -> Readiness Gate -> ClusterIP/Ingress -> Probes -> SIGTERM Endpoint Drain.",
  },
  prev: { href: "/docker", label: "Prev: Docker & Containers" },
  next: { href: "/github-actions", label: "Next: GitHub Actions" },
  relatedLinks: [
    { href: "/labs", label: "Live AWS EKS + Helm + Kubebuilder Lab" },
    { href: "/interview/kubernetes", label: "K8s Interview Bank" },
    { href: "/go-practice/k8s-reconciler-workqueue", label: "Lab #25: Mini K8s Reconciler" },
    { href: "/go-practice/k8s-operator-crd-envtest", label: "Lab #34: K8s Operator & Finalizers" },
  ],
  sections: [
    {
      id: "workloads-storage",
      title: "01 · Deployments, Jobs, Init Containers & Storage",
      summary: "RollingUpdate vs Recreate, initContainers for ordering, and ephemeral vs persistent volumes.",
      blocks: [
        {
          type: "ul",
          items: [
            "**Deployment (`RollingUpdate`):** Set `maxUnavailable: 0, maxSurge: 1` for zero-downtime rollouts—only works if `readinessProbe` accurately gates traffic.",
            "**`Job` / `CronJob`:** One-off migrations (`backoffLimit: 3`, `ttlSecondsAfterFinished`). Never run schema migrations concurrently across 10 app replicas on boot.",
            "**`initContainers`:** Wait for DB/dependencies before starting the app container (`restartPolicy` runs them sequentially to completion).",
            "**Storage:** `emptyDir` dies with the Pod (use for `/tmp` scratch with `readOnlyRootFilesystem: true`); `PersistentVolumeClaim (PVC)` survives Pod restarts (`ReadWriteOnce` vs `ReadWriteMany`).",
          ],
        },
        {
          type: "callout",
          tone: "rule",
          title: "Container Runtime Readiness Rule",
          text: "Use multi-stage non-root Distroless Go (`CGO_ENABLED=0`) or slim Python images, drop all Linux capabilities (`capabilities: { drop: [\"ALL\"] }`), and set `readOnlyRootFilesystem: true`.",
        },
      ],
    },
    {
      id: "services-grpc-trap",
      title: "02 · Services, Ingress & The gRPC HTTP/2 Load-Balancing Trap",
      summary: "ClusterIP vs NodePort vs LoadBalancer vs Headless, plus why gRPC ignores ClusterIP L4 round-robin.",
      blocks: [
        {
          type: "table",
          caption: "Kubernetes Service types",
          headers: ["Type", "How Traffic Routes", "When to Use"],
          rows: [
            ["`ClusterIP`", "Stable virtual IP (`kube-proxy`/eBPF) inside cluster", "Default internal service-to-service HTTP"],
            ["`Headless (clusterIP: None)`", "DNS returns all Pod IPs directly", "StatefulSets & **client-side gRPC load balancing**"],
            ["`LoadBalancer` / `Ingress`", "Cloud LB + L7 TLS/path routing (Gateway API)", "External HTTP/gRPC traffic"],
          ],
        },
        {
          type: "callout",
          tone: "trap",
          title: "gRPC / HTTP2 Load-Balancing Trap on ClusterIP",
          text: "`ClusterIP` load-balances at **L4 (per TCP connection)**. Because gRPC multiplexes thousands of RPCs over **one long-lived HTTP/2 TCP connection**, scaling backend Pods from 1 to 10 sends 100% of traffic to the first Pod! Fix: use a **Headless Service + client-side round-robin** (`dns:///svc.ns.svc.cluster.local:9000`) or an **L7 proxy/mesh** (Envoy/Istio/Linkerd).",
        },
      ],
    },
    {
      id: "probes-sigterm",
      title: "03 · Probes & Zero-5xx Graceful SIGTERM Drain",
      summary: "Why liveness must never check Postgres, and how to eliminate 502s during rolling deploys.",
      blocks: [
        {
          type: "callout",
          tone: "trap",
          title: "Liveness DB Ping = Cascading Outage",
          text: "`livenessProbe` **restarts** the Pod; `readinessProbe` **removes it from Service Endpoints**. Never check Postgres/Redis inside `livenessProbe`—a 5-second DB blip will restart-loop every Pod in the fleet! Use `startupProbe` for slow-booting apps.",
        },
        {
          type: "p",
          text: "On `SIGTERM`, kubelet deletes the Pod from Endpoints **asynchronously** while simultaneously signaling PID 1. If your app exits in 5 ms, kube-proxy/Ingress rules haven't updated yet -> **502 Bad Gateway**! Fix: sleep ~5s in `preStop` (or wait briefly after flipping `/readyz` to `503`) then call Go `srv.Shutdown(ctx)` within `terminationGracePeriodSeconds`.",
        },
        {
          type: "code",
          lang: "yaml",
          label: "YAML · Production Deployment Probes, Drain & SecurityContext",
          caption: "Safe defaults: non-root, readOnlyRootFilesystem, readiness vs liveness separation, and preStop drain.",
          code: `spec:
  terminationGracePeriodSeconds: 35
  containers:
    - name: api
      image: ghcr.io/org/api@sha256:...
      securityContext:
        runAsNonRoot: true
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        capabilities: { drop: ["ALL"] }
      lifecycle:
        preStop:
          exec: { command: ["sh", "-c", "sleep 5"] } # wait for Endpoints propagation
      readinessProbe:
        httpGet: { path: /readyz, port: 8080 }
        periodSeconds: 5
      livenessProbe:
        httpGet: { path: /healthz, port: 8080 }
        periodSeconds: 10
      resources:
        requests: { cpu: "250m", memory: "256Mi" }
        limits:   { memory: "256Mi" }               # avoid blind limits.cpu throttling!`,
        },
      ],
    },
    {
      id: "configs-resources-hpa",
      title: "04 · ConfigMaps, Secrets/IRSA, HPA & CFS Throttling",
      summary: "Secrets are base64 (not encrypted), Workload Identity replaces static keys, and requests vs limits.",
      blocks: [
        {
          type: "ul",
          items: [
            "**Secrets:** Native K8s `Secret` objects are only base64-encoded in etcd unless KMS encryption-at-rest + RBAC are enabled. Use **External Secrets Operator** + **IRSA / EKS Pod Identity** instead of static cloud keys.",
            "**Requests vs Limits:** Scheduler uses `requests`; kernel enforces `limits`. Setting tight `limits.cpu` triggers **Linux CFS CPU throttling** -> p99 latency spikes! Setting `limits.memory == requests.memory` gives `Guaranteed` QoS and prevents surprise OOMKill (Exit 137)—pair with Go `GOMEMLIMIT` at ~85%.",
            "**HPA:** Scales replicas on `requests.cpu` utilization (or custom Prometheus metrics via KEDA). Always set a **`PodDisruptionBudget` (`minAvailable: 1` or `maxUnavailable: 1`)** so node drains don't kill all replicas at once.",
          ],
        },
      ],
    },
    {
      id: "kubectl-controllers",
      title: "05 · kubectl Triage Loop & `controller-runtime` Operators",
      summary: "Debug any broken Pod in 4 commands, plus how Go operators reconcile desired state.",
      blocks: [
        {
          type: "code",
          lang: "bash",
          label: "BASH · 30-Second kubectl Triage Loop",
          caption: "Inspect status, events, crashed previous container logs, and live endpoints.",
          code: `kubectl get pods -A -o wide
kubectl describe pod <pod> -n <ns>        # Events: ImagePullBackOff, FailedScheduling, OOMKilled
kubectl logs <pod> -n <ns> --previous     # CrashLoopBackOff logs before restart
kubectl get endpoints <svc> -n <ns>       # Verify ready Pod IPs exist behind Service
kubectl top pods -n <ns>                  # Live CPU / RAM pressure`,
        },
        {
          type: "p",
          text: "**Kubernetes Control Loop (`controller-runtime`):** Informers watch the API server -> update an in-memory cache -> enqueue `namespace/name` keys into a deduplicating **Workqueue** -> workers call idempotent `Reconcile(ctx, req)` to converge `actual -> desired`, using `GenerationChangedPredicate` (to avoid status-update loops), `Finalizers` (for external cleanup), and `LeaderElection` (single active controller).",
        },
      ],
    },
  ],
};
