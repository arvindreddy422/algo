import type { LearnLesson } from "./types";

export const kubernetesLesson: LearnLesson = {
  slug: "kubernetes",
  eyebrow: "Runtime Operations · Learning Guide",
  title: "Kubernetes (Practical Backend Basics)",
  subtitle:
    "Follow the progressive mastery order: (1) App/Deployment Side first (Deployments, Gateway API, ConfigMaps/Secrets, Probes, HPA & Pod Debugging), then (2) Cluster Admin & Internals (Control Plane, CNI/CoreDNS Networking, Scheduling, PDBs & QoS), then (3) K8s Security & Isolation.",
  accent: "cyan",
  readTime: "20 min read",
  objectives: [
    "**Stage 1 (App & Deployment First)**: Master `Deployment`/`ReplicaSet` rollouts, `ClusterIP` & **Gateway API**, `ConfigMap`/`Secret` + ESO, `startup`/`readiness`/`liveness` probes, `HPA`, and the 3-step Pod triage loop.",
    "**Stage 2 (Admin & Cluster Internals)**: Trace **CNI/eBPF/CoreDNS** traffic (`ndots:5`), **Taints/Tolerations & Anti-Affinity**, `kube-apiserver -> etcd -> scheduler -> kubelet` lifecycle, `StatefulSets`/`DaemonSets`, `PDB`s, and QoS eviction.",
    "**Stage 3 (K8s Security & Isolation)**: Lock down `securityContext` (non-root, read-only root, dropped caps), disable unnecessary token automounts, apply RBAC least privilege, and enforce `NetworkPolicy`.",
  ],
  heroImage: {
    src: "/images/infra/kubernetes-runtime-flow.jpg",
    alt: "Kubernetes Runtime Traffic, Probes and Incident Triage Diagram",
    caption: "Kubernetes backend mental model: Gateway API -> ClusterIP -> Deployment/Pod -> Startup/Readiness/Liveness probes -> 3-step incident loop.",
  },
  prev: { href: "/docker", label: "Prev: Docker & Containers" },
  next: { href: "/cloud-security", label: "Next: Cloud Security & IAM" },
  relatedLinks: [
    { href: "/interview/kubernetes", label: "Kubernetes Interview Bank (60 Q&A)" },
    { href: "/cloud-security", label: "Cloud Security, IAM & Terraform" },
    { href: "/projects-blueprint", label: "Project 2: K8s Security Controller" },
  ],
  sections: [
    {
      id: "deployments",
      title: "Deployments & ReplicaSets",
      summary: "Why naked Pods fail in production, and how Deployments orchestrate rolling updates and instant rollbacks.",
      blocks: [
        {
          type: "p",
          text: "Beginners often deploy a raw `kind: Pod`. The problem is that a Pod is **ephemeral and un-managed**: if its underlying node crashes, gets cordoned for maintenance, or runs out of disk, Kubernetes does **not** recreate a naked Pod elsewhere. Your service simply disappears.",
        },
        {
          type: "p",
          text: "In production, you declare a **`Deployment`**. A Deployment creates and owns a **`ReplicaSet`**, which continuously reconciles actual running Pods against your desired `replicas` count. When you push a new container digest, the Deployment creates a second ReplicaSet and shifts Pods incrementally using **`maxUnavailable`** and **`maxSurge`**, while retaining old ReplicaSets (at 0 replicas) so `kubectl rollout undo` can revert in seconds.",
        },
        {
          type: "code",
          lang: "yaml",
          label: "YAML · k8s/deployment.yaml",
          caption: "Setting `maxUnavailable: 0` and `maxSurge: 1` ensures capacity never dips below `replicas: 3` during a rollout.",
          code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: orders-api
  namespace: prod
spec:
  replicas: 3
  revisionHistoryLimit: 5
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxUnavailable: 0    # Never terminate an old Pod before a new one is Ready
      maxSurge: 1          # Spin up 1 extra Pod per wave
  selector:
    matchLabels:
      app: orders-api
  template:
    metadata:
      labels:
        app: orders-api
    spec:
      terminationGracePeriodSeconds: 30
      containers:
        - name: api
          image: ghcr.io/org/orders-api@sha256:4f8a2b1c...
          ports:
            - containerPort: 8080`,
        },
        {
          type: "callout",
          tone: "rule",
          title: "Rolling updates require a real readinessProbe",
          text: "`maxUnavailable: 0` only protects users if the Deployment waits for the new Pod to pass its `readinessProbe`. Without a readiness probe, Kubernetes marks the new Pod Ready the millisecond its container starts—before your server finishes opening its DB pool.",
        },
      ],
    },
    {
      id: "services-routing",
      title: "Services & HTTP Routing (ClusterIP & Gateway API)",
      summary: "Internal service discovery via ClusterIP and modern north-south HTTP routing via Gateway API vs. legacy Ingress.",
      blocks: [
        {
          type: "p",
          text: "Pod IPs change on every restart and scale-out. A **`Service`** of type **`ClusterIP`** gives a Deployment a stable virtual IP and an automatic CoreDNS hostname (`orders-api.prod.svc.cluster.local`) for internal service-to-service calls. Only Pods whose `readinessProbe` is passing appear in the Service's `Endpoints` list.",
        },
        {
          type: "p",
          text: "For external HTTP traffic entering the cluster, teams historically used the `Ingress` resource backed by Ingress NGINX. **However, legacy Ingress NGINX was retired in March 2026**, making **Gateway API** (`GatewayClass`, `Gateway`, `HTTPRoute`) the safer modern mental model to learn while still knowing how to read existing `Ingress` manifests.",
        },
        {
          type: "table",
          caption: "Gateway API vs. Legacy Ingress Mental Model",
          headers: ["Concept", "Gateway API (Modern Standard)", "Legacy Ingress (Still Seen in Older Clusters)"],
          rows: [
            ["Controller / Infra owner", "`GatewayClass` + `Gateway` (ports, TLS certs, LB)", "`IngressClass` + controller annotations (`nginx.ingress...`)"],
            ["App team routing rules", "`HTTPRoute` / `GRPCRoute` attached via `parentRefs`", "`Ingress` `rules[].http.paths[]`"],
            ["Canary traffic splitting", "First-class `weight:` on `backendRefs`", "Controller-specific annotations (not portable)"],
            ["Cross-namespace routing", "Explicit `ReferenceGrant` security boundary", "Mostly restricted to same namespace"],
          ],
        },
        {
          type: "code",
          lang: "yaml",
          label: "YAML · ClusterIP Service + Gateway API HTTPRoute",
          caption: "Internal `ClusterIP` service paired with a Gateway API `HTTPRoute` routing `/v1/orders`.",
          code: `apiVersion: v1
kind: Service
metadata:
  name: orders-api
  namespace: prod
spec:
  type: ClusterIP
  selector:
    app: orders-api
  ports:
    - name: http
      port: 80
      targetPort: 8080
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: orders-route
  namespace: prod
spec:
  parentRefs:
    - name: public-gateway
      namespace: ingress-gw
  hostnames: ["api.example.com"]
  rules:
    - matches:
        - path:
            type: PathPrefix
            value: /v1/orders
      backendRefs:
        - name: orders-api
          port: 80
          weight: 100`,
        },
      ],
    },
    {
      id: "config-secrets",
      title: "ConfigMaps vs. Secrets & External Secret Stores",
      summary: "Why native Kubernetes Secrets are not encrypted by default, and how teams pair KMS encryption with External Secrets Operator.",
      blocks: [
        {
          type: "p",
          text: "Keep non-sensitive runtime configuration (`LOG_LEVEL`, timeouts, feature flags, downstream service URLs) in **`ConfigMap`s**. Put credentials, API tokens, and database DSNs in **`Secret`s**—with one critical caveat every backend engineer must know:",
        },
        {
          type: "callout",
          tone: "trap",
          title: "Native Kubernetes Secrets are only base64-encoded by default",
          text: "Out of the box, Kubernetes stores `Secret` payloads in etcd as plain **base64**—which anyone with etcd read access or `kubectl get secret -o yaml` can decode trivially. Never commit `kind: Secret` manifests containing credentials into Git.",
        },
        {
          type: "p",
          text: "In production, teams solve this with two layers: (1) enable **KMS envelope encryption at rest** for etcd (e.g., AWS KMS on EKS), and (2) keep the source of truth in an external vault such as **AWS Secrets Manager**, syncing credentials into cluster `Secret` objects via **External Secrets Operator (ESO)**.",
        },
        {
          type: "code",
          lang: "yaml",
          label: "YAML · ExternalSecret (AWS Secrets Manager -> K8s Secret)",
          caption: "ESO pulls the database DSN from AWS Secrets Manager and materializes `orders-db-secret` in the namespace.",
          code: `apiVersion: external-secrets.io/v1beta1
kind: ExternalSecret
metadata:
  name: orders-db-secret
  namespace: prod
spec:
  refreshInterval: 1h
  secretStoreRef:
    name: aws-secretsmanager
    kind: ClusterSecretStore
  target:
    name: orders-db-secret
    creationPolicy: Owner
  data:
    - secretKey: dsn
      remoteRef:
        key: prod/orders-api/db
        property: connection_string`,
        },
      ],
    },
    {
      id: "probes",
      title: "Probes: Startup, Readiness & Liveness",
      summary: "The reliability lifesavers—understanding how each probe behaves and why checking the database inside liveness causes cascading restarts.",
      blocks: [
        {
          type: "p",
          text: "Kubernetes relies on three distinct HTTP/TCP/exec probes to manage a container's lifecycle. Confusing what each probe means is one of the fastest ways to turn a minor database hiccup into a full production outage.",
        },
        {
          type: "table",
          caption: "How the three Kubernetes probes work together",
          headers: ["Probe", "When It Runs", "Effect of Failure", "What It Should Check"],
          rows: [
            ["**Startup** (`startupProbe`)", "At boot, until it passes once", "Blocks readiness & liveness; kills Pod if `failureThreshold * periodSeconds` expires", "Slow initialization (warm caches, JVM/ML model load) without premature liveness kills"],
            ["**Readiness** (`readinessProbe`)", "Continuously after startup", "Removes Pod IP from Service `Endpoints` (**stops traffic**, does NOT restart)", "Dependencies needed to serve requests (DB pool connected, Redis reachable, not draining)"],
            ["**Liveness** (`livenessProbe`)", "Continuously after startup", "**Kills and restarts** the container", "Lightweight local health only (`/healthz`): process event loop alive, not deadlocked"],
          ],
        },
        {
          type: "callout",
          tone: "trap",
          title: "Never check external dependencies inside livenessProbe",
          text: "If `/healthz` runs `SELECT 1` against Postgres and Postgres experiences a 12-second primary failover, every Pod's `livenessProbe` fails at the same time. Kubernetes restarts your entire fleet simultaneously—turning a brief DB blip into a thundering-herd restart storm when Postgres comes back.",
        },
        {
          type: "code",
          lang: "yaml",
          label: "YAML · Probe + preStop Graceful Drain",
          caption: "Pair `startupProbe` (up to 60s boot), `readinessProbe` (`/readyz` checks DB), `livenessProbe` (`/healthz` stays local), and a `preStop` sleep so kube-proxy removes the Pod IP before `SIGTERM` closes the listener.",
          code: `startupProbe:
  httpGet: { path: /healthz, port: 8080 }
  periodSeconds: 2
  failureThreshold: 30     # 60s max startup budget
readinessProbe:
  httpGet: { path: /readyz, port: 8080 }
  periodSeconds: 5
  failureThreshold: 2      # Stop routing traffic after 2 failed checks
livenessProbe:
  httpGet: { path: /healthz, port: 8080 }
  periodSeconds: 15
  failureThreshold: 3      # Restart only if process itself stops responding
lifecycle:
  preStop:
    exec:
      command: ["sh", "-c", "sleep 5"]`,
        },
      ],
    },
    {
      id: "hpa-resources",
      title: "HPA & Resource Requests",
      summary: "Setting realistic CPU/memory requests for scheduling, avoiding blind limits, and testing HorizontalPodAutoscaler under load.",
      blocks: [
        {
          type: "p",
          text: "Understanding **`requests` vs. `limits`** prevents both scheduling failures and mysterious p99 latency spikes:",
        },
        {
          type: "ul",
          items: [
            "**`requests` (Scheduling contract)**: The kube-scheduler uses `requests.cpu` and `requests.memory` to decide which node has room for the Pod. If you omit `requests`, Pods can stack onto busy nodes and starve.",
            "**`limits.memory` (Hard OOM boundary)**: If a container exceeds `limits.memory`, the Linux kernel triggers an **`OOMKill` (Exit 137)**. Measure real p95/p99 RSS under load before setting memory limits—and for Go services, set `GOMEMLIMIT` to ~80% of `limits.memory` so GC runs proactively before an OOMKill.",
            "**`limits.cpu` (Careful with blind limits!)**: Exceeding `limits.cpu` does **not** kill the Pod—Linux **throttles** CPU via CFS quotas every 100ms, stalling goroutines or Python event loops and causing unexplained tail-latency spikes. Measure p95 CPU usage first rather than copying arbitrary `limits.cpu` numbers.",
          ],
        },
        {
          type: "p",
          text: "**HorizontalPodAutoscaler (HPA)** computes desired replicas using `currentCPU / requests.cpu`. If `requests.cpu` is missing or artificially inflated (e.g., requesting `2000m` when the app uses `100m`), HPA will never trigger scale-out!",
        },
        {
          type: "code",
          lang: "yaml",
          label: "YAML · HorizontalPodAutoscaler (autoscaling/v2)",
          caption: "Scale between 2 and 10 replicas targeting 70% average CPU utilization against `requests.cpu`, with a 3-minute scale-down stabilization window to prevent flapping.",
          code: `apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: orders-api-hpa
  namespace: prod
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: orders-api
  minReplicas: 2
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
  behavior:
    scaleDown:
      stabilizationWindowSeconds: 180`,
        },
      ],
    },
    {
      id: "debugging-and-scope",
      title: "App/Pod Incident Debugging Loop & kind Checkpoint",
      summary: "The 3 commands interviewers expect you to run first during a Pod incident, exit codes, and a local kind/k3d broken-DB drain exercise.",
      blocks: [
        {
          type: "p",
          text: "In backend interviews and on-call rotations, nobody expects you to bootstrap etcd from scratch—they want to see if you can systematically isolate why a service is down in three commands:",
        },
        {
          type: "ol",
          items: [
            "**`kubectl get pods,svc,events --sort-by='.lastTimestamp'`**: Spots the symptom immediately—`CrashLoopBackOff` (app keeps exiting), `ImagePullBackOff` (bad tag or missing registry auth), `Pending` (scheduler cannot fit requests or PVC unbound), or `0/1 Ready`.",
            "**`kubectl describe pod <name>`**: Reveals **why** at the cluster/kubelet layer—read `Last State` (for `Reason: OOMKilled` and exit code `137`), `Conditions`, `Events` (`FailedScheduling`), and `Readiness/Liveness probe failed` messages.",
            "**`kubectl logs <pod> --previous`**: Fetches stdout/stderr from the **crashed container instance before the restart**, where the actual stack trace, missing env var error, or DB connection refusal lives.",
          ],
        },
        {
          type: "code",
          lang: "bash",
          label: "BASH · 3-Step Incident Debugging Loop",
          caption: "Run these in order before guessing at YAML fixes. Check `kubectl get endpointslices -l kubernetes.io/service-name=orders-api` if Pods are Running but traffic returns 503.",
          code: `kubectl get pods,svc,events --sort-by='.lastTimestamp'
kubectl describe pod orders-api-7d9f8c6b4-x2k9p
kubectl logs orders-api-7d9f8c6b4-x2k9p --previous --tail=100
kubectl get endpointslices -l kubernetes.io/service-name=orders-api`,
        },
        {
          type: "callout",
          tone: "tip",
          title: "What to skip during Stage 1 (Deployment focus)",
          text: "Finish mastering Pods, Probes, Services, and Triage above before jumping into deep cluster operations:",
          items: [
            "Building multi-node clusters by hand (`kubeadm` deep dives, PKI certificate rotation, or CKA trivia).",
            "Tuning heavy service meshes (Istio/Linkerd mTLS/EnvoyFilter internals) before you can comfortably debug CoreDNS, probes, and HPA.",
          ],
        },
        {
          type: "callout",
          tone: "checkpoint",
          title: "Practice Checkpoint: Local kind/k3d + Broken DB Drain Test",
          text: "Verify probe separation and rolling update safety in a real local cluster:",
          items: [
            "Spin up a local cluster (`kind create cluster` or `k3d cluster create`) and load your container image.",
            "Deploy your app with `maxUnavailable: 0`, `startupProbe`, `readinessProbe` (`/readyz` checking DB), `livenessProbe` (`/healthz` local only), and an `HPA`.",
            "Intentionally break the database connection string during a rollout or on a Pod, then watch `kubectl get pods,endpointslices -w`: confirm the broken Pod fails readiness, receives **zero** traffic, healthy Pods stay up without restarting, and traffic drains cleanly.",
          ],
        },
      ],
    },
    {
      id: "cluster-networking-scheduling",
      title: "Admin Internals: Cluster Networking (CNI/CoreDNS) & Scheduling",
      summary: "Once app deployments feel natural, master packet flow (`kube-proxy`/eBPF), CoreDNS resolution (`ndots:5`), Taints/Tolerations, and Pod Anti-Affinity.",
      blocks: [
        {
          type: "h",
          text: "1. End-to-End Packet Flow & CoreDNS Resolution",
        },
        {
          type: "ol",
          items: [
            "**Pod-to-Pod CIDR & CNI (`Cilium` / `Calico`)**: Every Pod receives a cluster-unique IP from its Node's Pod CIDR. Unlike basic plugins (`flannel`), **Cilium (eBPF)** and **Calico** also enforce `NetworkPolicy` filtering and replace noisy `iptables` chains at scale.",
            "**Service Virtual IP (`ClusterIP` -> `EndpointSlice`)**: `ClusterIP` is a virtual IP backed by no NIC. `kube-proxy` (or Cilium eBPF) watches `EndpointSlice` objects and DNATs traffic to a **Ready** backend Pod IP.",
            "**CoreDNS & the `ndots:5` Gotcha**: Inside a Pod, `/etc/resolv.conf` defaults to `options ndots:5`. Searching `api.stripe.com` (only 2 dots) tries 4 cluster search domains (`api.stripe.com.prod.svc.cluster.local`, etc.) **before** resolving externally! Suffixing FQDN external domains with a trailing dot or lowering `ndots` cuts DNS latency drastically.",
          ],
        },
        {
          type: "h",
          text: "2. Node Placement: Taints/Tolerations vs. Affinity & Anti-Affinity",
        },
        {
          type: "table",
          caption: "Kubernetes Scheduling & Placement Primitives",
          headers: ["Mechanism", "Rule Direction", "Production Use Case"],
          rows: [
            ["**Taints & Tolerations**", "Node **repels** Pods unless Pod explicitly **tolerates** it", "Reserve GPU/high-memory nodes or control-plane nodes (`NoSchedule`, `NoExecute` evicts running Pods)"],
            ["**`nodeAffinity`**", "Pod **attracts** itself to nodes with matching labels", "Pin workloads to specific AZs or ARM64/AMD64 node pools (`requiredDuring...` vs `preferredDuring...`)"],
            ["**`podAntiAffinity`**", "Pod **avoids** nodes already running matching Pods", "Spread `sentinel-gw` replicas across distinct nodes/AZs (`topologyKey: kubernetes.io/hostname`) so one node crash doesn't kill all replicas"],
          ],
        },
        {
          type: "code",
          lang: "yaml",
          label: "YAML · Spread Replicas Across Nodes (PodAntiAffinity) + DNS Check",
          caption: "Guarantee high availability across nodes during upgrades or failures.",
          code: `affinity:
  podAntiAffinity:
    requiredDuringSchedulingIgnoredDuringExecution:
      - labelSelector:
          matchLabels: { app: sentinel-gw }
        topologyKey: kubernetes.io/hostname
# Debug CoreDNS inside cluster from a throwaway debug pod:
# kubectl run netdebug --rm -it --image=nicolaka/netshoot -- dig orders-api.prod.svc.cluster.local`,
        },
      ],
    },
    {
      id: "control-plane-controllers",
      title: "Control Plane, StatefulSets, PDBs & Controllers",
      summary: "What happens step-by-step after `kubectl apply`, StatefulSets vs DaemonSets, QoS eviction, PodDisruptionBudgets, and `controller-runtime` reconciliation.",
      blocks: [
        {
          type: "h",
          text: "1. Control Plane vs. Worker Nodes & `kubectl apply` Lifecycle",
        },
        {
          type: "table",
          caption: "Kubernetes Cluster Components (Who Does What)",
          headers: ["Component", "Plane", "Exact Responsibility"],
          rows: [
            ["**`kube-apiserver`**", "Control Plane", "Single front door: AuthN, AuthZ (RBAC), Mutating/Validating Admission Webhooks, writes validated objects to `etcd`"],
            ["**`etcd`**", "Control Plane", "Raft-consistent distributed key-value store holding all desired & current cluster state"],
            ["**`kube-scheduler`**", "Control Plane", "Watches Pods with empty `spec.nodeName`, filters/scores nodes (`requests`, taints, affinity), binds Pod -> Node"],
            ["**`kube-controller-manager`**", "Control Plane", "Runs core reconciliation loops (`Deployment -> ReplicaSet -> Pod`, Endpoints, Node health)"],
            ["**`kubelet`**", "Worker Node", "Watches Pods bound to its node, calls CRI (`containerd`) to pull images & start containers, runs probes, reports status"],
            ["**`kube-proxy`**", "Worker Node", "Watches `Service`/`EndpointSlice` and programs node `iptables`/IPVS rules for `ClusterIP` routing"],
          ],
        },
        {
          type: "ol",
          items: [
            "**`kubectl apply` -> `kube-apiserver`**: Authenticates user, runs RBAC, Mutating Webhooks (e.g. inject defaults), Validating Webhooks (OPA/Kyverno/custom Go webhook), then persists `Deployment` in **`etcd`**.",
            "**Controller reconciliation**: `Deployment` controller sees desired vs actual -> creates `ReplicaSet` -> `ReplicaSet` controller creates `Pod` objects (`nodeName: \"\"`).",
            "**Scheduling**: `kube-scheduler` binds each unscheduled `Pod` to a fitting node (`spec.nodeName = \"worker-2\"`).",
            "**Node execution**: `kubelet` on `worker-2` pulls image via **`containerd`**, mounts Secrets/ConfigMaps, starts container, executes `startup`/`readiness` probes.",
            "**Traffic shift**: Once `readinessProbe` passes, `EndpointSlice` controller adds Pod IP, and `kube-proxy` + Gateway API begin routing live requests.",
          ],
        },
        {
          type: "h",
          text: "2. Deployments vs. StatefulSets vs. DaemonSets + QoS & PDBs",
        },
        {
          type: "table",
          caption: "Workload Controllers & Reliability Guardrails",
          headers: ["Object", "When to Use", "Key Mechanics"],
          rows: [
            ["**`Deployment`**", "Stateless APIs & workers", "Interchangeable Pods, random suffixes, rolling updates via ReplicaSets"],
            ["**`StatefulSet`**", "Postgres, Kafka, etcd, Redis clusters", "Stable ordinal names (`db-0`, `db-1`), Headless Service DNS, per-Pod `volumeClaimTemplates`"],
            ["**`DaemonSet`**", "Log shippers (FluentBit), CNI (Cilium), metrics node-exporter", "Runs exactly 1 Pod per worker node automatically"],
            ["**`PodDisruptionBudget` (`PDB`)**", "Zero-downtime node drains & cluster upgrades", "Sets `minAvailable` or `maxUnavailable` during voluntary `kubectl drain` (never set `minAvailable: 100%`!)"],
            ["**QoS Eviction Order**", "Node memory pressure", "`BestEffort` evicted 1st -> `Burstable` 2nd -> `Guaranteed` (`requests == limits`) evicted last"],
          ],
        },
        {
          type: "code",
          lang: "yaml",
          label: "YAML · PodDisruptionBudget + Multi-Node kind Cluster Lab",
          caption: "Protect availability during zero-downtime cluster node upgrades and practice breaking/draining a multi-node `kind` cluster.",
          code: `apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: orders-api-pdb
spec:
  minAvailable: 2        # With replicas: 3, allows 1 Pod eviction at a time during drain
  selector:
    matchLabels:
      app: orders-api
---
# kind-3node.yaml — Multi-node local break-fix cluster:
# kind: Cluster
# apiVersion: kind.x-k8s.io/v1alpha4
# nodes:
#   - role: control-plane
#   - role: worker
#   - role: worker`,
        },
        {
          type: "callout",
          tone: "rule",
          title: "Go `controller-runtime` Reconciliation Loop (Level-Triggered)",
          text: "Kubernetes controllers are **level-triggered, not edge-triggered**: `Reconcile(ctx, req)` receives only `(namespace, name)`, fetches current state from informer cache, compares `Desired` (`Spec`) vs `Actual` (`Status`/child objects), makes idempotent updates, and returns `ctrl.Result{RequeueAfter: ...}` on transient errors.",
        },
      ],
    },
    {
      id: "security-isolation",
      title: "Security & Isolation Basics (Stage 3)",
      summary: "Non-root containers, read-only root filesystems, RBAC least privilege, and NetworkPolicies to stop lateral movement.",
      blocks: [
        {
          type: "p",
          text: "Once Deployments and Cluster Internals feel comfortable, lock down Pods and lateral movement. If an attacker compromises a single HTTP endpoint in a Pod, default Kubernetes settings often let them write malware to `/tmp` or `/app`, read the auto-mounted Kubernetes API ServiceAccount token, and scan every other database or internal service in the cluster. Four lightweight controls close those doors:",
        },
        {
          type: "ol",
          items: [
            "**Non-root execution (`runAsNonRoot: true`, `runAsUser: 10001`)**: Ensures the container cannot mutate system binaries or bind privileged host paths.",
            "**Read-only root filesystem (`readOnlyRootFilesystem: true`)**: Blocks writing scripts/binaries at runtime. Mount a bounded `emptyDir` (`sizeLimit: 64Mi`) at `/tmp` if the app needs scratch space, and set `allowPrivilegeEscalation: false` + `capabilities: { drop: [\"ALL\"] }`.",
            "**RBAC least privilege**: Set `automountServiceAccountToken: false` on normal web APIs that never talk to the Kubernetes API. When an app genuinely needs cluster access, bind a `Role` scoped to specific `resources` and `resourceNames`.",
            "**`NetworkPolicy`**: By default, all Pods in Kubernetes can talk to all other Pods across namespaces. A `NetworkPolicy` restricts ingress (only from the gateway namespace) and egress (only to Postgres port 5432 and `kube-dns` UDP/TCP 53) to limit lateral movement.",
          ],
        },
        {
          type: "code",
          lang: "yaml",
          label: "YAML · Hardened SecurityContext & NetworkPolicy",
          caption: "Pod-level isolation plus an ingress/egress `NetworkPolicy` (always allow DNS port 53 when restricting egress!).",
          code: `# Inside Pod spec:
automountServiceAccountToken: false
securityContext:
  runAsNonRoot: true
  runAsUser: 10001
  seccompProfile:
    type: RuntimeDefault
containers:
  - name: api
    securityContext:
      allowPrivilegeEscalation: false
      readOnlyRootFilesystem: true
      capabilities: { drop: ["ALL"] }
    volumeMounts:
      - { name: tmp, mountPath: /tmp }
volumes:
  - name: tmp
    emptyDir: { sizeLimit: 64Mi }
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: orders-api-netpol
  namespace: prod
spec:
  podSelector:
    matchLabels: { app: orders-api }
  policyTypes: [Ingress, Egress]
  ingress:
    - from:
        - namespaceSelector:
            matchLabels: { kubernetes.io/metadata.name: ingress-gw }
      ports: [{ protocol: TCP, port: 8080 }]
  egress:
    - to:
        - podSelector: { matchLabels: { app: postgres } }
      ports: [{ protocol: TCP, port: 5432 }]
    - to:
        - namespaceSelector: {}
          podSelector: { matchLabels: { k8s-app: kube-dns } }
      ports: [{ protocol: UDP, port: 53 }]`,
        },
      ],
    },
  ],
};
