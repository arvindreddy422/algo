import type { LearnLesson } from "./types";

export const kubernetesLesson: LearnLesson = {
  slug: "kubernetes",
  eyebrow: "Runtime Operations · Learning Guide",
  title: "Kubernetes (Practical Backend Basics)",
  subtitle:
    "Follow the progressive mastery order: (1) App/Deployment Side first (CKAD scope: multi-stage builds, Deployments/Jobs/PVCs, Services/Ingress/Gateway API, ConfigMaps/Secrets, Probes, graceful SIGTERM shutdown, HPA & kubectl debugging), then (2) Cluster Admin & Internals (Control Plane, CNI/CoreDNS Networking, Scheduling, PDBs & QoS), then (3) K8s Security & Isolation.",
  accent: "cyan",
  readTime: "30 min read",
  objectives: [
    "**Stage 1 (App & Deployment First · CKAD Scope)**: Master **multi-stage container readiness**, `Deployment`/`Job`/`CronJob`, `initContainers` & `PVC`s, `ClusterIP`/Headless/`Ingress` & **Gateway API**, `ConfigMap`/`Secret` + ESO, `startup`/`readiness`/`liveness` probes, **graceful `SIGTERM` drain**, `HPA`, and `kubectl` debugging.",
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
    { href: "/docker", label: "Docker & Multi-Stage Builds Guide" },
    { href: "/cloud-security", label: "Cloud Security, IAM & Terraform" },
    { href: "/projects-blueprint", label: "Project 2: K8s Security Controller" },
  ],
  sections: [
    {
      id: "container-readiness",
      title: "Multi-Stage Builds & Container Image Readiness",
      summary: "Packaging Go/Python apps for Kubernetes: small multi-stage images for fast pulls, exec-form PID 1 for SIGTERM, digest pinning, and imagePullSecrets.",
      blocks: [
        {
          type: "p",
          text: "Kubernetes reliability starts before `kubectl apply`: every time a Pod schedules onto a new node or **HPA** scales out under a traffic spike, `kubelet` has to pull your container image over the network. A bloated 900 MB single-stage image slows rollouts and autoscaling, bloats node disks, and ships compilers (`gcc`, `git`, `curl`) directly into production.",
        },
        {
          type: "p",
          text: "**Multi-stage builds** separate build tools from runtime artifacts (see the full [Docker & Multi-Stage Builds Guide](/docker) for BuildKit cache and secret mounts). For Kubernetes workloads, three image rules matter most:",
        },
        {
          type: "ul",
          items: [
            "**Compile/install in Stage 1, copy only runtime artifacts to Stage 2**: For Go, compile a static binary (`CGO_ENABLED=0`) and copy it into `gcr.io/distroless/static-debian12:nonroot` (~20 MB, zero shell/OS package CVEs). For Python, build `/app/.venv` in a builder stage and copy it into `python:3.12-slim` under a non-root `USER`.",
            "**Always use JSON exec-form `ENTRYPOINT` / `CMD` (`[\"/api\"]`)**: Shell form (`CMD /api`) runs `/bin/sh -c \"/api\"` as PID 1—and `/bin/sh` does **not** forward Kubernetes `SIGTERM` signals cleanly, causing 30-second hangs and forced `SIGKILL`s on every deploy.",
            "**Pin `@sha256` digests & configure `imagePullSecrets`**: Mutable tags like `:latest` default `imagePullPolicy` to `Always` and can silently change between node pulls (`IfNotPresent` is default for versioned tags/digests). For private registries, store credentials in a `kubernetes.io/dockerconfigjson` Secret and attach `imagePullSecrets` to avoid `ImagePullBackOff`.",
          ],
        },
        {
          type: "code",
          lang: "dockerfile",
          label: "DOCKERFILE · Kubernetes-Ready Multi-Stage Go Image",
          caption: "Produces a minimal, non-root, shell-less image where `/api` runs as PID 1 and receives `SIGTERM` directly.",
          code: `# syntax=docker/dockerfile:1
FROM golang:1.25-alpine AS builder
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -trimpath -ldflags="-s -w" -o /out/api ./cmd/api

FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=builder /out/api /api
USER nonroot:nonroot
EXPOSE 8080
ENTRYPOINT ["/api"]`,
        },
        {
          type: "code",
          lang: "bash",
          label: "BASH · Private Registry imagePullSecret",
          caption: "Create a pull secret once per namespace and reference `imagePullSecrets: [{ name: ghcr-creds }]` under `spec.template.spec`.",
          code: `kubectl create secret docker-registry ghcr-creds -n prod \\
  --docker-server=ghcr.io \\
  --docker-username=ci-bot \\
  --docker-password="$GHCR_READ_TOKEN"`,
        },
      ],
    },
    {
      id: "deployments",
      title: "Deployments, Jobs, Init Containers & App Storage",
      summary: "Rolling updates and rollbacks with Deployments, Namespaces, initContainers/sidecars, PVCs/emptyDir, and batch Jobs/CronJobs.",
      blocks: [
        {
          type: "p",
          text: "Beginners often deploy a raw `kind: Pod`. The problem is that a Pod is **ephemeral and un-managed**: if its underlying node crashes, gets cordoned for maintenance, or runs out of disk, Kubernetes does **not** recreate a naked Pod elsewhere. Your service simply disappears.",
        },
        {
          type: "p",
          text: "In production, you declare a **`Deployment`** inside an isolated **`Namespace`** (`-n prod`). A Deployment creates and owns a **`ReplicaSet`**, which continuously reconciles actual running Pods matching `selector.matchLabels` against your desired `replicas` count. When you push a new container digest, the Deployment creates a second ReplicaSet and shifts Pods incrementally using **`maxUnavailable`** and **`maxSurge`**, while retaining old ReplicaSets (at 0 replicas) so `kubectl rollout undo` can revert in seconds.",
        },
        {
          type: "code",
          lang: "yaml",
          label: "YAML · k8s/deployment.yaml",
          caption: "Setting `maxUnavailable: 0` and `maxSurge: 1` ensures capacity never dips below `replicas: 3` during a rollout. Use `minReadySeconds` to catch apps that crash shortly after passing initial readiness.",
          code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: orders-api
  namespace: prod
spec:
  replicas: 3
  minReadySeconds: 10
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
          imagePullPolicy: IfNotPresent
          ports:
            - containerPort: 8080`,
        },
        {
          type: "code",
          lang: "bash",
          label: "BASH · Essential Deployment Rollout Commands",
          caption: "Watch, inspect, pause, roll back, or force-restart a Deployment (for example after updating a ConfigMap).",
          code: `kubectl config set-context --current --namespace=prod
kubectl rollout status deploy/orders-api
kubectl rollout history deploy/orders-api
kubectl rollout undo deploy/orders-api                  # Revert to previous ReplicaSet
kubectl rollout undo deploy/orders-api --to-revision=2  # Revert to specific revision
kubectl rollout restart deploy/orders-api               # Trigger rolling restart (e.g., new ConfigMap)`,
        },
        {
          type: "callout",
          tone: "rule",
          title: "Rolling updates require a real readinessProbe (and Recreate is only for exclusive locks)",
          text: "`maxUnavailable: 0` only protects users if the Deployment waits for the new Pod to pass its `readinessProbe`. Without a readiness probe, Kubernetes marks the new Pod Ready the millisecond its container starts—before your server finishes opening its DB pool. Only use `strategy.type: Recreate` (which kills all old Pods before starting new ones, causing downtime) when two versions cannot coexist, such as an exclusive `ReadWriteOnce` PVC lock.",
        },
        {
          type: "h",
          text: "Init Containers, Sidecars & App Storage (`emptyDir` / `PVC`)",
        },
        {
          type: "ul",
          items: [
            "**`initContainers`**: Run sequentially to completion **before** the main app container starts—ideal for waiting on a dependency or running idempotent setup. (In K8s 1.28+, adding `restartPolicy: Always` inside an `initContainer` creates a **native sidecar** that starts before the main container and keeps running alongside it.)",
            "**`emptyDir`**: Ephemeral Pod-scoped volume shared between containers in the same Pod (deleted when the Pod dies). Always set `sizeLimit` so scratch files cannot exhaust node disk and trigger eviction.",
            "**`PersistentVolumeClaim` (`PVC`)**: Requests durable storage backed by a `StorageClass` (`ReadWriteOnce` mounts to one node at a time; `ReadWriteMany` supports concurrent multi-Pod access).",
          ],
        },
        {
          type: "h",
          text: "Batch & Scheduled App Workloads (`Job` & `CronJob`)",
        },
        {
          type: "p",
          text: "Not every application runs forever behind an HTTP Service. Use a **`Job`** for finite tasks that must run to completion (schema migrations, backfill scripts, report generation) and a **`CronJob`** for recurring schedules. Always set `restartPolicy: OnFailure` or `Never` (not `Always`), bound retries with `backoffLimit`, and clean up finished Pods with `ttlSecondsAfterFinished`.",
        },
        {
          type: "code",
          lang: "yaml",
          label: "YAML · CronJob + InitContainer + PVC Snippet",
          caption: "Recurring nightly reconciliation `CronJob` with `concurrencyPolicy: Forbid`, plus an app Pod mounting a `PVC` and `emptyDir`.",
          code: `apiVersion: batch/v1
kind: CronJob
metadata:
  name: nightly-reconcile
  namespace: prod
spec:
  schedule: "0 2 * * *"
  concurrencyPolicy: Forbid       # Skip new run if previous Job is still active
  successfulJobsHistoryLimit: 3
  failedJobsHistoryLimit: 3
  jobTemplate:
    spec:
      backoffLimit: 2
      ttlSecondsAfterFinished: 86400
      template:
        spec:
          restartPolicy: OnFailure
          containers:
            - name: reconcile
              image: ghcr.io/org/orders-cli@sha256:9c12...
              args: ["reconcile", "--window=24h"]
---
# App storage & initContainer inside a Pod template spec:
# initContainers:
#   - name: wait-db
#     image: busybox:1.36
#     command: ["sh", "-c", "until nc -z postgres 5432; do sleep 2; done"]
# volumeMounts:
#   - { name: tmp-cache, mountPath: /tmp }
#   - { name: uploads, mountPath: /var/lib/uploads }
# volumes:
#   - { name: tmp-cache, emptyDir: { sizeLimit: 128Mi } }
#   - { name: uploads, persistentVolumeClaim: { claimName: orders-uploads-pvc } }`,
        },
      ],
    },
    {
      id: "services-routing",
      title: "Services, Ingress & Gateway API",
      summary: "Internal service discovery via ClusterIP/Headless Services, NodePort/LoadBalancer, legacy Ingress manifests, and modern north-south HTTP routing via Gateway API.",
      blocks: [
        {
          type: "p",
          text: "Pod IPs change on every restart and scale-out. A **`Service`** gives a Deployment a stable virtual IP and an automatic CoreDNS hostname (`orders-api.prod.svc.cluster.local`, or short `orders-api` within the same namespace). Only Pods whose `readinessProbe` is passing appear in the Service's `EndpointSlice` list.",
        },
        {
          type: "table",
          caption: "Kubernetes Service Types & Port Terminology",
          headers: ["Service Type", "Exposure Scope", "Backend Use Case"],
          rows: [
            ["**`ClusterIP`** (default)", "Internal cluster IP only", "Service-to-service calls (`port: 80` on VIP -> `targetPort: 8080` on Pod)"],
            ["**`NodePort`**", "Opens port `30000–32767` on every Node IP", "Dev/local clusters or feeding an external non-cloud load balancer"],
            ["**`LoadBalancer`**", "Provisions a cloud NLB/ALB + NodePort + ClusterIP", "Exposing TCP/UDP or an Ingress/Gateway controller externally"],
            ["**Headless** (`clusterIP: None`)", "No VIP; DNS returns direct Pod IP A/AAAA records", "gRPC HTTP/2 client-side load balancing, or StatefulSet ordinal discovery (`db-0.db...`)"],
          ],
        },
        {
          type: "callout",
          tone: "trap",
          title: "gRPC / HTTP2 Load-Balancing Trap on ClusterIP",
          text: "`kube-proxy` balances `ClusterIP` traffic at **L4 (per TCP connection)**. A gRPC client opens one persistent HTTP/2 connection to a single Pod IP and multiplexes all RPCs onto it—even after HPA scales your Deployment from 2 to 10 Pods! Solve this with client-side gRPC round-robin over a **Headless Service (`clusterIP: None`)** or an L7 proxy / Gateway.",
        },
        {
          type: "p",
          text: "For external HTTP/HTTPS traffic entering the cluster, teams historically used the **`Ingress`** resource (`networking.k8s.io/v1`) backed by Ingress NGINX. **However, legacy Ingress NGINX was retired in March 2026**, making **Gateway API** (`GatewayClass`, `Gateway`, `HTTPRoute`) the modern standard—while still knowing how to read and maintain existing `Ingress` manifests.",
        },
        {
          type: "table",
          caption: "Gateway API vs. Legacy Ingress Mental Model",
          headers: ["Concept", "Gateway API (Modern Standard)", "Legacy Ingress (Still Seen in Existing Clusters)"],
          rows: [
            ["Controller / Infra owner", "`GatewayClass` + `Gateway` (ports, TLS certs, LB)", "`IngressClass` + controller annotations (`nginx.ingress...`)"],
            ["App team routing rules", "`HTTPRoute` / `GRPCRoute` attached via `parentRefs`", "`Ingress` `rules[].http.paths[]` (`pathType: Prefix` / `Exact`)"],
            ["Canary traffic splitting", "First-class `weight:` on `backendRefs`", "Controller-specific annotations (not portable)"],
            ["Cross-namespace routing", "Explicit `ReferenceGrant` security boundary", "Mostly restricted to same namespace"],
          ],
        },
        {
          type: "code",
          lang: "yaml",
          label: "YAML · ClusterIP Service + Legacy Ingress + Gateway API HTTPRoute",
          caption: "Internal `ClusterIP` service paired with both a standard `networking.k8s.io/v1` `Ingress` and a modern Gateway API `HTTPRoute`.",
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
      port: 80           # Port callers hit on ClusterIP
      targetPort: 8080   # Port container listens on
---
# Legacy Ingress (still common in existing clusters & CKAD)
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: orders-ingress
  namespace: prod
spec:
  ingressClassName: nginx
  tls:
    - hosts: ["api.example.com"]
      secretName: api-example-tls
  rules:
    - host: api.example.com
      http:
        paths:
          - path: /v1/orders
            pathType: Prefix
            backend:
              service:
                name: orders-api
                port:
                  number: 80
---
# Modern Gateway API HTTPRoute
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
      title: "ConfigMaps, Secrets & External Secret Stores",
      summary: "Injecting non-sensitive config and credentials via envFrom/valueFrom or volumeMounts, avoiding subPath/reload traps, and pairing KMS encryption with External Secrets Operator.",
      blocks: [
        {
          type: "p",
          text: "Keep non-sensitive runtime configuration (`LOG_LEVEL`, timeouts, feature flags, config files) in **`ConfigMap`s**. Put credentials, API tokens, and database DSNs in **`Secret`s**—and understand both how Pods consume them and why native Secrets alone are not encrypted.",
        },
        {
          type: "h",
          text: "Consuming ConfigMaps & Secrets: `env` vs. `volumeMounts`",
        },
        {
          type: "ul",
          items: [
            "**`envFrom` / `valueFrom`**: Injects keys as container environment variables (`configMapKeyRef` or `secretKeyRef`). Leave `optional: false` (default) for critical values like `DB_DSN` so a missing key fails fast with `CreateContainerConfigError` instead of booting with an empty string.",
            "**`volumes` + `volumeMounts`**: Projects keys as files inside the container (e.g., `/etc/config/app.yaml`). Unlike env vars—which are frozen at process startup—`kubelet` automatically updates mounted directory files within ~60s via atomic symlink swaps **unless** you mount a single file with `subPath:`, which binds the file inode directly and disables live updates.",
            "**Updates don't restart running Pods**: Updating a `ConfigMap` or `Secret` does **not** change `Deployment.spec.template`, so Pods using `env`/`envFrom` keep stale values until you run `kubectl rollout restart` or include a SHA-256 config hash annotation in `spec.template.metadata.annotations`.",
          ],
        },
        {
          type: "code",
          lang: "yaml",
          label: "YAML · ConfigMap + Secret + Pod Injection",
          caption: "Define a `ConfigMap` and `Secret`, inject env vars via `envFrom` / `valueFrom`, and mount a file cleanly without `subPath`.",
          code: `apiVersion: v1
kind: ConfigMap
metadata:
  name: orders-config
  namespace: prod
data:
  LOG_LEVEL: "info"
  HTTP_TIMEOUT: "5s"
  rules.yaml: |
    maxRetries: 3
---
apiVersion: v1
kind: Secret
metadata:
  name: orders-db-secret
  namespace: prod
type: Opaque
stringData:               # Automatically base64-encoded by Kubernetes API (never commit real secrets to Git!)
  dsn: "postgres://orders:changeme@pg.prod.svc:5432/orders?sslmode=require"
---
# Inside Deployment spec.template.spec:
containers:
  - name: api
    image: ghcr.io/org/orders-api@sha256:4f8a2b1c...
    envFrom:
      - configMapRef: { name: orders-config }
    env:
      - name: DB_DSN
        valueFrom:
          secretKeyRef:
            name: orders-db-secret
            key: dsn
    volumeMounts:
      - name: rules-vol
        mountPath: /etc/orders
        readOnly: true
volumes:
  - name: rules-vol
    configMap:
      name: orders-config
      items:
        - key: rules.yaml
          path: rules.yaml`,
        },
        {
          type: "callout",
          tone: "trap",
          title: "Native Kubernetes Secrets are only base64-encoded by default",
          text: "Out of the box, Kubernetes stores `Secret` payloads in etcd as plain **base64**—which anyone with etcd read access or `kubectl get secret -o yaml` can decode trivially. Never commit `kind: Secret` manifests containing real credentials into Git.",
        },
        {
          type: "p",
          text: "In production, teams solve this with two layers: (1) enable **KMS envelope encryption at rest** for etcd (e.g., AWS KMS on EKS), and (2) keep the source of truth in an external vault such as **AWS Secrets Manager**, syncing credentials into cluster `Secret` objects via **External Secrets Operator (ESO)** using IRSA / EKS Pod Identity.",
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
      summary: "The reliability lifesavers—understanding how each probe behaves, why checking the database inside liveness causes cascading restarts, and httpGet vs exec.",
      blocks: [
        {
          type: "p",
          text: "Kubernetes relies on three distinct HTTP (`httpGet`), TCP (`tcpSocket`), or command (`exec`) probes to manage a container's lifecycle. Confusing what each probe means is one of the fastest ways to turn a minor database hiccup into a full production outage. Prefer lightweight **`httpGet`** probes over `exec`, because `exec` forks a new process inside the container every few seconds.",
        },
        {
          type: "table",
          caption: "How the three Kubernetes probes work together",
          headers: ["Probe", "When It Runs", "Effect of Failure", "What It Should Check"],
          rows: [
            ["**Startup** (`startupProbe`)", "At boot, until it passes once", "Blocks readiness & liveness; kills Pod if `failureThreshold * periodSeconds` expires", "Slow initialization (warm caches, JVM/ML model load) without wasting time with a fixed `initialDelaySeconds`"],
            ["**Readiness** (`readinessProbe`)", "Continuously after startup", "Removes Pod IP from Service `EndpointSlice` (**stops new traffic**, does NOT restart)", "Dependencies needed to serve requests (DB pool connected, Redis reachable, not draining)"],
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
          label: "YAML · Startup, Readiness & Liveness Probes",
          caption: "Pair `startupProbe` (up to 60s boot, fast 2s pass when ready), `readinessProbe` (`/readyz` checks DB), and `livenessProbe` (`/healthz` stays strictly local).",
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
  failureThreshold: 3      # Restart only if process itself stops responding`,
        },
      ],
    },
    {
      id: "graceful-shutdown",
      title: "Graceful SIGTERM Shutdown & Endpoint Drain",
      summary: "Eliminating 502s during rolling deploys: the parallel EndpointSlice race, preStop sleep, shared terminationGracePeriodSeconds budget, and app drain handlers.",
      blocks: [
        {
          type: "p",
          text: "Even with `maxUnavailable: 0` and a Go/Python `SIGTERM` handler, rolling updates often drop live traffic with `502 Bad Gateway` or `connection reset by peer`. Why? Because **Kubernetes removes the Pod from traffic and terminates the container asynchronously in parallel**.",
        },
        {
          type: "ol",
          items: [
            "**Pod marked `Terminating`**: Happens the instant `Deployment` scales down an old Pod or you run `kubectl delete pod`.",
            "**Parallel Step A (Network drain)**: The EndpointSlice controller removes the Pod IP and notifies `kube-proxy`, Gateway/Ingress controllers, and CoreDNS across every node—this propagation takes **1–3 seconds**.",
            "**Parallel Step B (`preStop` hook)**: On the worker node, `kubelet` runs `lifecycle.preStop` *before* sending `SIGTERM`. Without a `preStop` sleep, `kubelet` sends `SIGTERM` immediately while stale `iptables` rules on other nodes are still sending new requests to your Pod!",
            "**`SIGTERM` sent to PID 1**: Once `preStop` exits, `kubelet` sends `SIGTERM` to container **PID 1**. Your app should immediately fail `/readyz` (`503`), stop accepting new connections, and finish in-flight HTTP/gRPC requests.",
            "**`SIGKILL` deadline (Exit 137)**: If the container hasn't exited when `terminationGracePeriodSeconds` expires, `kubelet` sends uncatchable `SIGKILL`.",
          ],
        },
        {
          type: "callout",
          tone: "trap",
          title: "Two Classic Graceful-Shutdown Traps",
          text: "Avoid these two mistakes when wiring `preStop` and `SIGTERM`:",
          items: [
            "**Shared budget trap**: `terminationGracePeriodSeconds` (default `30s`) starts ticking **when `preStop` begins**, NOT after `preStop` finishes! If `preStop` sleeps 25s, your app only gets **5s** to drain after `SIGTERM` before `SIGKILL`. Always size `terminationGracePeriodSeconds > preStop_sleep + max_in_flight_drain`.",
            "**Shell PID 1 trap**: Using shell-form `CMD python app.py` wraps your app in `/bin/sh -c`, which swallows `SIGTERM`. Always use JSON exec-form `ENTRYPOINT [\"/api\"]` (or `exec` in wrapper scripts).",
          ],
        },
        {
          type: "code",
          lang: "yaml",
          label: "YAML · preStop + terminationGracePeriodSeconds Budget",
          caption: "5s `preStop` lets `EndpointSlice` removal propagate across `kube-proxy`/Gateway, leaving 40s for in-flight requests within a 45s budget.",
          code: `spec:
  terminationGracePeriodSeconds: 45   # 5s preStop + up to 40s app drain
  containers:
    - name: api
      image: ghcr.io/org/orders-api@sha256:4f8a2b1c...
      lifecycle:
        preStop:
          exec:
            command: ["sh", "-c", "sleep 5"]`,
        },
        {
          type: "code",
          lang: "go",
          label: "GO · Graceful Shutdown + /readyz 503 Flip",
          caption: "Catch `SIGTERM`/`SIGINT` via `signal.NotifyContext`, flip `/readyz` to `503`, and wait for active requests with `srv.Shutdown(drainCtx)`.",
          code: `var draining atomic.Bool

mux.HandleFunc("/readyz", func(w http.ResponseWriter, r *http.Request) {
    if draining.Load() || db.PingContext(r.Context()) != nil {
        w.WriteHeader(http.StatusServiceUnavailable)
        return
    }
    w.WriteHeader(http.StatusOK)
})

ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGTERM, syscall.SIGINT)
defer stop()

go func() { _ = srv.ListenAndServe() }()
<-ctx.Done()

draining.Store(true) // Immediately signal probes while draining
drainCtx, cancel := context.WithTimeout(context.Background(), 35*time.Second)
defer cancel()
if err := srv.Shutdown(drainCtx); err != nil {
    log.Printf("forced shutdown: %v", err)
}`,
        },
      ],
    },
    {
      id: "hpa-resources",
      title: "HPA & Resource Requests/Limits",
      summary: "Setting realistic CPU/memory requests for scheduling, avoiding blind limits, metrics-server prerequisites, and testing HorizontalPodAutoscaler under load.",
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
          text: "**HorizontalPodAutoscaler (HPA)** computes desired replicas using `ceil(currentReplicas * (currentUtilization / targetUtilization))`, where CPU utilization = `currentCPU / requests.cpu`. **Two prerequisites are mandatory**: (1) `metrics-server` must be running in the cluster, and (2) every container in the Pod must define `requests.cpu` (or `requests.memory` if scaling on memory). If either is missing, `kubectl get hpa` shows `TARGETS: <unknown>/70%` and never scales!",
        },
        {
          type: "code",
          lang: "yaml",
          label: "YAML · HorizontalPodAutoscaler (autoscaling/v2)",
          caption: "Scale between 2 and 10 replicas targeting 70% average CPU (or 80% memory) against `requests`, with a 3-minute scale-down stabilization window to prevent flapping.",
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
    - type: Resource
      resource:
        name: memory
        target:
          type: Utilization
          averageUtilization: 80
  behavior:
    scaleDown:
      stabilizationWindowSeconds: 180
# Observe live scaling during a load test:
# kubectl get hpa orders-api-hpa -w
# kubectl top pods -l app=orders-api --containers`,
        },
      ],
    },
    {
      id: "debugging-and-scope",
      title: "kubectl Debugging Loop, CKAD Toolkit & kind Checkpoint",
      summary: "The 3 commands interviewers expect first, full Pod status/exit-code triage, kubectl debug for distroless images, port-forward, and a local kind/k3d drain exercise.",
      blocks: [
        {
          type: "p",
          text: "In backend interviews and on-call rotations, nobody expects you to bootstrap etcd from scratch—they want to see if you can systematically isolate why a service is down in three commands:",
        },
        {
          type: "ol",
          items: [
            "**`kubectl get pods,svc,events --sort-by='.lastTimestamp'`**: Spots the symptom immediately—`CrashLoopBackOff`, `ImagePullBackOff`, `CreateContainerConfigError`, `Pending`, or `0/1 Ready`.",
            "**`kubectl describe pod <name>`**: Reveals **why** at the cluster/kubelet layer—read `Last State` (for `Reason: OOMKilled` and exit code `137`), `Conditions`, `Events` (`FailedScheduling`), and `Readiness/Liveness probe failed` messages.",
            "**`kubectl logs <pod> --previous`**: Fetches stdout/stderr from the **crashed container instance before the restart**, where the actual stack trace, missing env var error, or DB connection refusal lives.",
          ],
        },
        {
          type: "table",
          caption: "Pod Status & Exit-Code Triage Matrix",
          headers: ["Symptom / Status", "Root Cause", "First Diagnostic Command / Fix"],
          rows: [
            ["**`Pending`**", "No node fits `requests`, un-tolerated taint, or unbound `PVC`", "`kubectl describe pod <name>` -> check `Events: FailedScheduling`"],
            ["**`ImagePullBackOff`**", "Wrong tag/digest, registry rate limit, or missing `imagePullSecrets`", "`kubectl describe pod <name>` -> verify image name & `imagePullSecrets`"],
            ["**`CreateContainerConfigError`**", "Missing `ConfigMap` or `Secret` key referenced by `env`/`envFrom`", "`kubectl describe pod <name>` -> create missing `ConfigMap`/`Secret` key"],
            ["**`CrashLoopBackOff`** (`Exit 1`)", "App starts and crashes (bad env, DB refused, panic)", "`kubectl logs <pod> --previous --tail=100`"],
            ["**`OOMKilled`** (`Exit 137`)", "Exceeded `limits.memory` (or `SIGKILL` after `terminationGracePeriodSeconds`)", "`kubectl describe pod` (`Last State: OOMKilled`) -> raise limit or set `GOMEMLIMIT`"],
            ["**`Running 0/1 Ready`** (`503`)", "`readinessProbe` failing or Service `selector`/`targetPort` mismatch", "`kubectl get endpointslices -l kubernetes.io/service-name=<svc>`"],
            ["**`Evicted`**", "Node `DiskPressure` / `MemoryPressure`", "Clean container disk writes; add `emptyDir.sizeLimit` & resource `requests`"],
          ],
        },
        {
          type: "code",
          lang: "bash",
          label: "BASH · Complete kubectl App-Debugging Toolkit",
          caption: "Use `kubectl debug` ephemeral containers when your production image is `distroless` (no `sh` or `curl` for `kubectl exec`).",
          code: `# 1. 3-Step Triage Loop
kubectl get pods,svc,events --sort-by='.lastTimestamp'
kubectl describe pod orders-api-7d9f8c6b4-x2k9p
kubectl logs orders-api-7d9f8c6b4-x2k9p --previous --tail=100
kubectl get endpointslices -l kubernetes.io/service-name=orders-api

# 2. Live logs across all Deployment replicas & resource inspection
kubectl logs -l app=orders-api --all-containers=true --since=10m -f
kubectl top pods -l app=orders-api --containers

# 3. Local testing & interactive debugging
kubectl port-forward svc/orders-api 8080:80                 # Bypass Ingress/Gateway locally
kubectl exec -it orders-api-7d9f8c6b4-x2k9p -- sh           # Standard images only
kubectl debug -it orders-api-7d9f8c6b4-x2k9p \\
  --image=nicolaka/netshoot --target=api                    # Ephemeral container for distroless Pods

# 4. Fast CKAD manifest scaffolding (never hand-type boilerplate!)
kubectl create deploy web --image=nginx:1.27 --replicas=3 --dry-run=client -o yaml > deploy.yaml`,
        },
        {
          type: "callout",
          tone: "tip",
          title: "What to skip during Stage 1 (CKAD / App Deployment focus)",
          text: "Finish mastering multi-stage images, Deployments, Services/Ingress/Gateway API, ConfigMaps/Secrets, Probes, SIGTERM drain, HPA, and `kubectl` triage above before jumping into deep cluster operations:",
          items: [
            "Building multi-node clusters by hand (`kubeadm` deep dives, etcd snapshot/restore, PKI certificate rotation, or CKA trivia).",
            "Tuning heavy service meshes (Istio/Linkerd mTLS/EnvoyFilter internals) before you can comfortably debug probes, endpoints, and HPA.",
          ],
        },
        {
          type: "callout",
          tone: "checkpoint",
          title: "Practice Checkpoint: Local kind/k3d Broken-DB & Zero-5xx SIGTERM Test",
          text: "Verify probe separation, rolling update safety, and graceful shutdown in a real local cluster:",
          items: [
            "Spin up a local cluster (`kind create cluster` or `k3d cluster create`) and load your multi-stage container image (`kind load docker-image ...`).",
            "Deploy your app with `maxUnavailable: 0`, `startupProbe`, `readinessProbe` (`/readyz` checking DB), `livenessProbe` (`/healthz` local only), `preStop: sleep 5`, `terminationGracePeriodSeconds: 45`, and an `HPA`.",
            "**Test 1 (Broken DB Drain)**: Intentionally break the database connection string during a rollout, then watch `kubectl get pods,endpointslices -w`: confirm the broken Pod fails readiness, receives **zero** traffic, healthy Pods stay up without restarting, and `kubectl rollout undo` recovers cleanly.",
            "**Test 2 (Zero-5xx Rollout)**: Run continuous load (`hey` or `k6`) against `kubectl port-forward` or Gateway while executing `kubectl rollout restart deploy/orders-api` and confirm **zero** `5xx`/connection-reset errors during `SIGTERM` drain.",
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
