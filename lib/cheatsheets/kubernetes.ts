import type { CheatSheet } from "@/lib/cheatsheets/types";

export const kubernetesSheet: CheatSheet = {
  slug: "kubernetes",
  title: "Kubernetes (Practical Backend Basics)",
  subtitle:
    "Treat Kubernetes as a runtime target you can operate and debug—not a cluster-administration exam: Deployments, Gateway API, Secrets/ESO, probes, HPA, Pod security, and the interview incident loop.",
  guideFile: "kubernetes-guide.md",
  sections: [
    {
      id: "deployments-rollouts",
      title: "01 · Deployments, ReplicaSets & Rolling Updates",
      intro:
        "Never run **naked Pods** in production: if a node drains or dies, a naked Pod stays dead forever. **`Deployment`** manages versioned **`ReplicaSet`s** to give you self-healing, zero-downtime rolling updates, and instant rollbacks.",
      quick: [
        ["Watch rolling update progress", "kubectl rollout status deploy/orders-api -n prod"],
        ["View revision history for a Deployment", "kubectl rollout history deploy/orders-api -n prod"],
        ["Instant rollback to previous healthy ReplicaSet", "kubectl rollout undo deploy/orders-api -n prod"],
        ["Scale replicas manually in an incident", "kubectl scale deploy/orders-api --replicas=6 -n prod"],
      ],
      groups: [
        {
          title: "Deployment Spec & Rollout Controls",
          snippets: [
            {
              title: "Zero-downtime RollingUpdate Deployment",
              lang: "yaml",
              tag: "Core",
              desc: "Set `maxUnavailable: 0` and `maxSurge: 1` so Kubernetes boots and passes `readinessProbe` on a new Pod before terminating an old Pod.",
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
      maxUnavailable: 0    # Never drop below 3 ready Pods during rollout
      maxSurge: 1          # Spin up 1 extra Pod at a time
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
              note: "Always pair `maxUnavailable: 0` with a working `readinessProbe`—otherwise Kubernetes considers the new Pod ready the instant the process starts and routes traffic to an unbooted server.",
            },
          ],
          tables: [
            {
              title: "Core Workload Hierarchy",
              columns: ["Object", "Responsibility", "Production Rule"],
              rows: [
                ["**Pod**", "Smallest schedulable unit (1+ containers sharing network namespace & IP)", "Ephemeral—never create standalone Pods in prod"],
                ["**ReplicaSet**", "Maintains N identical Pod replicas matching a label selector", "Owned by `Deployment`; keeps old ReplicaSets (0 pods) for fast rollback"],
                ["**Deployment**", "Declarative rollout controller managing ReplicaSets", "Tune `maxUnavailable: 0, maxSurge: 1` + `minReadySeconds` for safe rollouts"],
              ],
            },
          ],
        },
      ],
    },
    {
      id: "services-gateway",
      title: "02 · Services, DNS & Gateway API (vs Legacy Ingress)",
      intro:
        "Use **`ClusterIP`** for internal east-west traffic (`http://orders-api.prod.svc.cluster.local`) and **Gateway API** for north-south HTTP routing. **Note:** Legacy Ingress NGINX was retired in March 2026, making **Gateway API** (`Gateway` + `HTTPRoute`) the safer modern mental model alongside existing `Ingress` manifests.",
      groups: [
        {
          title: "Internal Services & Gateway API Routing",
          snippets: [
            {
              title: "ClusterIP Service + Gateway API HTTPRoute",
              lang: "yaml",
              tag: "Gateway API",
              desc: "ClusterIP gives a stable virtual IP and CoreDNS name inside the cluster. Gateway API separates infrastructure (`Gateway`) from app-team routing (`HTTPRoute`).",
              code: `apiVersion: v1
kind: Service
metadata:
  name: orders-api
  namespace: prod
spec:
  type: ClusterIP          # Default internal service; only reachable inside cluster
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
              note: "Gateway API natively supports weighted traffic splitting (`weight: 95` / `weight: 5` for canaries), header matching, and cross-namespace `ReferenceGrant` without vendor-specific annotations.",
            },
            {
              title: "Legacy Ingress YAML (for reading existing clusters)",
              lang: "yaml",
              desc: "You will still encounter `networking.k8s.io/v1` `Ingress` resources in older clusters—understand the mapping to Gateway API (`IngressClass` -> `GatewayClass`, `Ingress` -> `Gateway` + `HTTPRoute`).",
              code: `apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: orders-ingress
spec:
  ingressClassName: nginx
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
                  number: 80`,
              warn: "Ingress NGINX reached retirement in March 2026; avoid relying on `nginx.ingress.kubernetes.io/*` annotations for new greenfield architectures—prefer **Gateway API**.",
            },
          ],
          tables: [
            {
              title: "Service Types & Routing Concepts",
              columns: ["Type / Resource", "Traffic Path", "Use Case"],
              rows: [
                ["`ClusterIP`", "Pod/Service -> Virtual IP -> Ready Endpoints", "Internal microservice-to-microservice calls (`http://svc.ns.svc.cluster.local`)"],
                ["`Headless` (`clusterIP: None`)", "DNS returns individual Pod IPs directly", "StatefulSets (Postgres replicas, Kafka brokers) needing direct peer discovery"],
                ["`Gateway` + `HTTPRoute`", "External LB -> Gateway controller -> Service", "Modern standard HTTP/gRPC routing, TLS termination, canary weights"],
                ["`LoadBalancer`", "Cloud NLB/ALB -> NodePort/Pod IP", "Exposing a Gateway controller or non-HTTP TCP service"],
              ],
            },
          ],
        },
      ],
    },
    {
      id: "config-secrets",
      title: "03 · ConfigMaps vs Secrets & External Secrets",
      intro:
        "Store non-sensitive config in **`ConfigMap`s**. Remember native Kubernetes **`Secret`s are only base64-encoded by default** in etcd—production clusters pair them with **KMS encryption at rest** and external secret stores (**AWS Secrets Manager + External Secrets Operator**).",
      groups: [
        {
          title: "Config Injection & External Secrets Operator (ESO)",
          snippets: [
            {
              title: "ConfigMap + Secret injection in a Pod",
              lang: "yaml",
              desc: "Keep `LOG_LEVEL`, timeouts, and feature flags in a `ConfigMap`. Inject credentials from a `Secret` via `secretKeyRef` or a read-only file mount.",
              code: `apiVersion: v1
kind: ConfigMap
metadata:
  name: orders-config
data:
  LOG_LEVEL: "info"
  HTTP_TIMEOUT: "5s"
---
# In Deployment container spec:
envFrom:
  - configMapRef:
      name: orders-config
env:
  - name: DB_DSN
    valueFrom:
      secretKeyRef:
        name: orders-db-secret
        key: dsn`,
              warn: "Never commit raw `kind: Secret` YAML with `data:` or `stringData:` into Git! Base64 is encoding, not encryption (`echo c2VjcmV0 | base64 -d`).",
            },
            {
              title: "ExternalSecret syncing from AWS Secrets Manager",
              lang: "yaml",
              tag: "ESO + KMS",
              desc: "External Secrets Operator (ESO) fetches secrets from AWS Secrets Manager (authenticated via IRSA/Pod Identity) and materializes a KMS-encrypted K8s `Secret` in the namespace.",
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
      ],
    },
    {
      id: "probes",
      title: "04 · Probes: Startup, Readiness & Liveness",
      intro:
        "Probes are reliability lifesavers—and the #1 source of self-inflicted outages when misconfigured. **Startup** protects slow boots, **Readiness** gates Service traffic, and **Liveness** restarts genuinely deadlocked processes.",
      groups: [
        {
          title: "Probe Configuration & Graceful Drain",
          snippets: [
            {
              title: "Startup, Readiness & Liveness probes + preStop drain",
              lang: "yaml",
              tag: "Reliability",
              desc: "Give slow-booting apps headroom with `startupProbe`. Check DB/cache pool readiness in `/readyz`. Keep `/healthz` strictly local (no DB/Redis calls!) and add a `preStop` sleep so kube-proxy updates endpoints before `SIGTERM`.",
              code: `containers:
  - name: api
    image: ghcr.io/org/orders-api@sha256:4f8a2b1c...
    ports:
      - containerPort: 8080
    startupProbe:
      httpGet: { path: /healthz, port: 8080 }
      failureThreshold: 30      # 30 * 2s = up to 60s boot window before liveness runs
      periodSeconds: 2
    readinessProbe:
      httpGet: { path: /readyz, port: 8080 }
      periodSeconds: 5
      failureThreshold: 2       # Pull Pod from Service endpoints after 2 failures
    livenessProbe:
      httpGet: { path: /healthz, port: 8080 }
      periodSeconds: 15
      failureThreshold: 3       # Restart Pod only if process itself stops responding
    lifecycle:
      preStop:
        exec:
          command: ["sh", "-c", "sleep 5"]`,
              warn: "**Restart storm trap**: If `livenessProbe` queries PostgreSQL and Postgres has a 10-second failover blip, Kubernetes kills and restarts **every API Pod simultaneously**!",
            },
            {
              title: "Go /readyz vs /healthz handler separation",
              lang: "go",
              desc: "Keep `/healthz` trivial (`200 OK` if process & event loop are responsive); test critical dependencies with a short context timeout in `/readyz`.",
              code: `mux.HandleFunc("/healthz", func(w http.ResponseWriter, r *http.Request) {
    // Process alive & not deadlocked — NEVER touch external DB/Redis here
    w.WriteHeader(http.StatusOK)
    _, _ = w.Write([]byte("ok"))
})

mux.HandleFunc("/readyz", func(w http.ResponseWriter, r *http.Request) {
    ctx, cancel := context.WithTimeout(r.Context(), 1*time.Second)
    defer cancel()
    if err := db.PingContext(ctx); err != nil {
        http.Error(w, "db not ready", http.StatusServiceUnavailable)
        return
    }
    w.WriteHeader(http.StatusOK)
    _, _ = w.Write([]byte("ready"))
})`,
            },
          ],
          tables: [
            {
              title: "Probe Comparison Matrix",
              columns: ["Probe", "Action on Failure", "What to Check", "Common Mistake"],
              rows: [
                ["**Startup**", "Delays readiness & liveness until it succeeds once", "Warmup / migrations / model load complete", "Using huge `initialDelaySeconds` on liveness instead of `startupProbe`"],
                ["**Readiness**", "Removes Pod IP from Service `Endpoints` (0 new traffic)", "DB pool ping, cache warmup, graceful shutdown flag", "Missing `readinessProbe` -> traffic hits booting or shutting-down Pods (502s)"],
                ["**Liveness**", "Kills & restarts container (`CrashLoopBackOff` if repeated)", "Process HTTP loop alive / deadlock detector", "Checking downstream DB/Kafka in `/healthz` -> cascading restart storm"],
              ],
            },
          ],
        },
      ],
    },
    {
      id: "hpa-resources",
      title: "05 · HPA, Resource Requests & Sizing",
      intro:
        "Kubernetes schedules Pods using **`requests`**, not `limits`. Set realistic CPU/memory requests from measured load, test **HorizontalPodAutoscaler (HPA)** behavior under traffic, and avoid blind CPU/memory limits without measuring p95 usage.",
      groups: [
        {
          title: "Resource Sizing & HorizontalPodAutoscaler",
          snippets: [
            {
              title: "Requests, memory limits & HorizontalPodAutoscaler (autoscaling/v2)",
              lang: "yaml",
              tag: "Scaling",
              desc: "HPA calculates target utilization as `currentUsage / requests.cpu`. Always set `requests.cpu` accurately—if `requests.cpu` is missing, HPA refuses to scale!",
              code: `# In Deployment container spec:
resources:
  requests:
    cpu: "250m"
    memory: "256Mi"
  limits:
    memory: "512Mi"          # Measure p95/p99 RSS first; avoid blind low CPU limits (CFS throttling!)
---
apiVersion: autoscaling/v2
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
      stabilizationWindowSeconds: 180   # Prevent scale-down flapping after traffic spikes`,
              note: "For Go services, set `GOMEMLIMIT` to ~80% of `limits.memory` (e.g. `400MiB` for `512Mi`) so GC sweeps proactively before Linux triggers an `OOMKill` (Exit 137).",
            },
            {
              title: "Test HPA scaling under synthetic load",
              lang: "bash",
              desc: "Verify HPA reacts to real CPU load and scales back cleanly once traffic subsides.",
              code: `# Watch HPA & Pods in one terminal:
kubectl get hpa,pods -w

# Drive concurrent HTTP load from a temporary Pod or local port-forward:
kubectl run loadgen --rm -it --image=williamyeh/hey -- -z 90s -c 30 http://orders-api/work

# Inspect live CPU/memory against requests (requires metrics-server):
kubectl top pods`,
            },
          ],
        },
      ],
    },
    {
      id: "security-isolation",
      title: "06 · Security, RBAC & NetworkPolicies",
      intro:
        "Harden runtime workloads with **non-root execution**, **read-only root filesystems**, **least-privilege RBAC**, and **`NetworkPolicy`** rules that block lateral movement across namespaces.",
      groups: [
        {
          title: "Pod Security Context, RBAC & NetworkPolicy",
          snippets: [
            {
              title: "Hardened Pod/Container securityContext (non-root + read-only rootfs)",
              lang: "yaml",
              tag: "Hardening",
              desc: "Drop all Linux capabilities, forbid privilege escalation, run as a non-root UID, and mount an `emptyDir` for `/tmp` scratch files.",
              code: `spec:
  serviceAccountName: orders-api-sa
  automountServiceAccountToken: false   # Disable K8s API token mount unless app calls K8s API
  securityContext:
    runAsNonRoot: true
    runAsUser: 10001
    runAsGroup: 10001
    seccompProfile:
      type: RuntimeDefault
  containers:
    - name: api
      securityContext:
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        capabilities:
          drop: ["ALL"]
      volumeMounts:
        - name: tmp
          mountPath: /tmp
  volumes:
    - name: tmp
      emptyDir:
        sizeLimit: 64Mi`,
            },
            {
              title: "Least-privilege RBAC + NetworkPolicy (limit lateral movement)",
              lang: "yaml",
              desc: "Grant Pods only the exact API verbs they need (if any), and restrict ingress/egress traffic using `NetworkPolicy`.",
              code: `apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: orders-config-reader
  namespace: prod
rules:
  - apiGroups: [""]
    resources: ["configmaps"]
    resourceNames: ["orders-config"]     # Scope to named object, never "*"
    verbs: ["get", "watch"]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: orders-api-netpol
  namespace: prod
spec:
  podSelector:
    matchLabels:
      app: orders-api
  policyTypes: [Ingress, Egress]
  ingress:
    - from:
        - namespaceSelector:
            matchLabels: { kubernetes.io/metadata.name: ingress-gw }
      ports:
        - protocol: TCP
          port: 8080
  egress:
    - to:
        - podSelector:
            matchLabels: { app: postgres }
      ports:
        - protocol: TCP
          port: 5432
    - to:                                # Always remember DNS egress (UDP/TCP 53)!
        - namespaceSelector: {}
          podSelector:
            matchLabels: { k8s-app: kube-dns }
      ports:
        - protocol: UDP
          port: 53`,
              warn: "Writing an `egress` `NetworkPolicy` without allowing UDP/TCP port `53` to `kube-dns` breaks all service DNS resolution inside those Pods.",
            },
          ],
        },
      ],
    },
    {
      id: "debugging-checkpoint",
      title: "07 · Incident Debugging Loop, What to Skip & Checkpoint",
      intro:
        "Interviews test whether you can triage a broken deployment in 60 seconds. **Skip for now:** hand-building multi-node clusters with `kubeadm`, CKA exam trivia, and tuning Istio/Linkerd service meshes before you can debug DNS, probes, and HPA.",
      quick: [
        ["1. Spot CrashLoopBackOff, ImagePullBackOff, or Pending", "kubectl get pods,svc,events --sort-by='.lastTimestamp'"],
        ["2. Read last termination reason, OOMKilled & probe failures", "kubectl describe pod <pod-name>"],
        ["3. Inspect logs from the crashed container before restart", "kubectl logs <pod-name> --previous --tail=100"],
        ["Check Service endpoints (empty = readiness/selector bug)", "kubectl get endpoints orders-api"],
      ],
      groups: [
        {
          title: "Incident Triage & Local Practice Checkpoint (kind / k3d)",
          snippets: [
            {
              title: "3-step incident debugging loop in action",
              lang: "bash",
              tag: "Interview Loop",
              desc: "Run these three commands in order whenever a rollout stalls or pods flap.",
              code: `# Step 1: High-level state & recent cluster events
kubectl get pods,svc,events --sort-by='.lastTimestamp'

# Step 2: Inspect pod events, Last State (Exit Code 137 = OOMKilled), & probe errors
kubectl describe pod orders-api-7d9f8c6b4-x2k9p

# Step 3: Read stdout/stderr from BEFORE the container restarted
kubectl logs orders-api-7d9f8c6b4-x2k9p --previous

# Bonus: Verify Service actually selects ready Pod IPs (0 endpoints = broken selector or failing readinessProbe)
kubectl get endpoints orders-api -o wide`,
            },
            {
              title: "Practice Checkpoint: kind/k3d + broken DB drain verification",
              lang: "bash",
              tag: "Checkpoint",
              desc: "Run a local cluster (`kind` or `k3d`), deploy your service with startup/readiness/liveness probes + HPA, then intentionally break the DB connection string and verify traffic drains cleanly before a Pod restarts.",
              code: `# 1. Create local cluster & load locally built image (no registry push needed)
kind create cluster --name dev-lab
kind load docker-image orders-api:local --name dev-lab

# 2. Apply Deployment (with startup/readiness/liveness probes) + Service + HPA
kubectl apply -f k8s/

# 3. Verify endpoints are populated and requests succeed
kubectl get endpoints orders-api
kubectl port-forward svc/orders-api 8080:80 &
curl -i http://localhost:8080/readyz   # -> 200 OK

# 4. Intentionally break DB_DSN on one Pod/ConfigMap or pause DB
kubectl set env deploy/orders-api DB_DSN="postgres://bad:bad@127.0.0.1:5432/nope"

# 5. Observe clean traffic drain:
#    - New Pod fails readinessProbe -> NEVER added to Endpoints (maxUnavailable: 0 keeps old Pods serving!)
#    - Existing healthy Pods keep serving traffic cleanly; livenessProbe (/healthz) does NOT restart storm!
kubectl get pods,endpoints -w
kubectl describe pod -l app=orders-api | grep -A5 "Conditions\\|Events"`,
            },
          ],
          tables: [
            {
              title: "Common Pod Failure States",
              columns: ["Status / Reason", "Meaning", "First Diagnostic Check"],
              rows: [
                ["`ImagePullBackOff`", "Wrong image tag/digest, private registry secret missing, or rate limit", "`kubectl describe pod` -> check Events for registry 401/404"],
                ["`Pending`", "Scheduler cannot place Pod (insufficient CPU/RAM, node taint, PVC unbound)", "`kubectl describe pod` -> look for `FailedScheduling` event"],
                ["`CrashLoopBackOff`", "Container starts and crashes repeatedly (backoff 10s..5m)", "`kubectl logs <pod> --previous` -> read app panic/missing env var"],
                ["`OOMKilled` (Exit 137)", "Container exceeded `limits.memory` -> kernel killed process", "`kubectl describe pod` -> Last State: Terminated, Reason: OOMKilled"],
                ["Ready `0/1` (Running)", "Container alive, but `readinessProbe` is failing", "`kubectl describe pod` -> `Readiness probe failed` + `kubectl get endpoints`"],
              ],
            },
          ],
        },
      ],
    },
  ],
};
