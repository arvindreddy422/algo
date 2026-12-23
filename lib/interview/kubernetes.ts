import type { InterviewTrack } from "./types";

export const kubernetesInterview: InterviewTrack = {
  slug: "kubernetes",
  title: "Kubernetes Interview Question Bank",
  blurb:
    "60 practical, tricky backend-focused Kubernetes interview questions—covering Deployments & rolling updates, Gateway API vs. retired Ingress NGINX, ConfigMaps/Secrets/ESO, probes & graceful drain, HPA & CFS throttling, Pod security, and incident debugging.",
  guideHref: "/kubernetes",
  guideLabel: "Kubernetes Learning Guide",
  levels: [
    {
      id: "workloads-routing",
      title: "1. Deployments, Services & Gateway API",
      subtitle: "Core Runtime Objects · Traffic Routing",
      focus: "Pods vs ReplicaSets vs Deployments, rolling update math, ClusterIP, DNS, and Gateway API vs Ingress.",
      topics: [
        {
          id: "workloads-routing-qa",
          title: "Deployments, Services & HTTP Routing",
          questions: [
            {
              q: "Why are naked Pods avoided in production even for single-instance services?",
              hint: "Node drain, eviction, or hardware crash kills a naked Pod permanently.",
              a: "A standalone Pod is not rescheduled if its node dies, drains for upgrades, or runs out of disk. Wrapping even 1 replica in a **Deployment** (which manages a **ReplicaSet**) gives you automatic rescheduling, rolling updates, and `kubectl rollout undo`.",
            },
            {
              q: "How do `Deployment`, `ReplicaSet`, and `Pod` relate during a rolling update and a rollback?",
              hint: "Deployment manages two ReplicaSets (old and new) during rollout.",
              a: "When you update a Pod template image, the Deployment creates a **new ReplicaSet** and scales it up while scaling the **old ReplicaSet** down. Old ReplicaSets stay at `0` replicas (up to `revisionHistoryLimit`) so `kubectl rollout undo` simply scales the previous ReplicaSet back up.",
            },
            {
              q: "With `replicas: 4`, `maxUnavailable: 0`, and `maxSurge: 1`, how many Pods run during the rollout and what guarantees zero downtime?",
              hint: "Up to 5 total Pods; 4 always Ready.",
              a: "Kubernetes spins up 1 extra Pod (total 5), waits for its `readinessProbe` to succeed, and only then terminates 1 old Pod—repeating until all 4 are on the new version. At least 4 Ready Pods serve traffic throughout.",
            },
            {
              q: "What happens if `maxUnavailable: 0` AND `maxSurge: 0` are both set on a Deployment?",
              hint: "Validation error.",
              a: "Kubernetes rejects the manifest (`may not be 0 when maxUnavailable is 0`), because it can neither add a new Pod nor remove an old one to make progress.",
            },
            {
              q: "Why does `kubectl rollout pause` / `resume` exist, and when does `minReadySeconds` save you from bad deploys?",
              hint: "Canary-like inspection + catching crash-on-boot-after-5s bugs.",
              a: "`minReadySeconds: 15` forces a newly Ready Pod to stay healthy for 15 seconds before the rollout advances—catching apps that pass `/readyz` and then crash 3 seconds later. `rollout pause` lets you inspect the first updated Pod before continuing.",
            },
            {
              q: "How does a `ClusterIP` Service route traffic to Pods, and what does CoreDNS resolve?",
              hint: "Virtual IP -> kube-proxy iptables/IPVS -> Ready Endpoints.",
              a: "A `ClusterIP` Service allocates a stable virtual IP and DNS name (`svc.namespace.svc.cluster.local`). `kube-proxy` watches `EndpointSlice`s and programs node rules to load-balance across Ready Pod IPs matching the Service's `selector`.",
            },
            {
              q: "Why do `ClusterIP` Services load-balance poorly for long-lived gRPC/HTTP2 connections?",
              hint: "L4 TCP connection-level balancing vs. multiplexed streams.",
              a: "`kube-proxy` balances at **L4 (per TCP connection)**. A gRPC client opens one persistent HTTP/2 connection to one Pod IP and sends all RPCs over it—even after HPA scales to 10 Pods! Fix with client-side gRPC round-robin over a **Headless Service** (`clusterIP: None`) or an L7 proxy/Gateway.",
            },
            {
              q: "What is a Headless Service (`clusterIP: None`), and when do backend teams use it?",
              hint: "DNS returns A/AAAA records for all Ready Pod IPs directly.",
              a: "Setting `clusterIP: None` disables the virtual IP. CoreDNS returns individual Pod IP records (and stable `pod-0.svc...` DNS names for StatefulSets), needed for Postgres/Kafka/Redis clusters or client-side gRPC load balancing.",
            },
            {
              q: "Why should new Kubernetes HTTP routing learn **Gateway API** alongside legacy `Ingress`?",
              hint: "Legacy Ingress NGINX was retired in March 2026.",
              a: "Legacy Ingress NGINX reached retirement in March 2026, and `Ingress` required vendor-specific annotations for basic features. **Gateway API** (`GatewayClass`, `Gateway`, `HTTPRoute`) is the standard successor with role separation (infra owns `Gateway`, app teams own `HTTPRoute`), native canary traffic weights, and header matching.",
            },
            {
              q: "How do `Gateway` and `HTTPRoute` split ownership safely between platform and app teams?",
              hint: "`parentRefs` + `allowedRoutes` + `ReferenceGrant`.",
              a: "Platform engineers manage the `Gateway` (listeners, TLS certs, cloud LB) and set `allowedRoutes` namespaces. App teams attach `HTTPRoute` manifests in their own namespaces referencing the `Gateway`; cross-namespace backend references require an explicit `ReferenceGrant`.",
            },
            {
              q: "A Service exists (`kubectl get svc`), Pods are `Running 1/1`, yet requests fail with `Connection refused` or `503`. What is your first check?",
              hint: "`kubectl get endpoints <svc>`.",
              a: "Check `kubectl get endpoints <svc>` (or `endpointslices`). If it is empty (`<none>`), either the Service `selector` labels don't match the Pod template labels, `targetPort` doesn't match the container's listening port, or the Pods are failing `readinessProbe`.",
            },
            {
              q: "Why does `kubectl apply` on a Deployment with an updated `ConfigMap` NOT automatically restart Pods?",
              hint: "Deployment Pod template hash didn't change.",
              a: "Kubernetes only triggers a rolling update when `spec.template` changes. Updating a referenced `ConfigMap` leaves existing Pods running stale env vars! Trigger a reload via `kubectl rollout restart deploy/<name>` or inject a sha256 annotation of the ConfigMap into `spec.template.metadata.annotations`.",
            },
            {
              q: "What is the difference between `port`, `targetPort`, and `nodePort` in a Service spec?",
              hint: "Client port on ClusterIP vs. container listening port vs. node host port.",
              a: "`port` is the port clients connect to on the Service `ClusterIP` (e.g., `80`). `targetPort` is the port the container process listens on inside the Pod (e.g., `8080`). `nodePort` (`30000–32767`) opens a port on every cluster Node.",
            },
            {
              q: "What happens to a `Recreate` Deployment strategy vs `RollingUpdate`?",
              hint: "All old Pods killed before any new Pod starts.",
              a: "`Recreate` terminates **all** existing Pods first and waits until zero remain before starting new Pods—causing downtime, used only when two versions cannot coexist (e.g., exclusive PVC `ReadWriteOnce` lock).",
            },
            {
              q: "Why does `externalTrafficPolicy: Local` matter on `LoadBalancer` / `NodePort` Services?",
              hint: "Preserves client source IP and avoids extra cross-node hops.",
              a: "Default `Cluster` policy SNATs traffic and can bounce packets to another node (hiding real client IP). `Local` routes only to Pods on the receiving node and preserves the client IP, though health checks must skip nodes with 0 local Pods.",
            },
          ],
        },
      ],
    },
    {
      id: "config-probes-drain",
      title: "2. Config, Secrets, Probes & Graceful Drain",
      subtitle: "Reliability Lifesavers · Zero-Drop Shutdowns",
      focus: "ConfigMaps, base64 Secrets + KMS + ESO, startup/readiness/liveness probes, and preStop endpoint drain.",
      topics: [
        {
          id: "config-probes-qa",
          title: "Secrets, Probes & Shutdown Sequencing",
          questions: [
            {
              q: "Why is storing credentials in a native Kubernetes `Secret` insufficient on its own?",
              hint: "Base64 encoding in etcd, not encryption.",
              a: "Native Kubernetes `Secret` values are only **base64-encoded** by default—anyone reading etcd snapshots or running `kubectl get secret -o yaml` can decode them instantly. Teams pair Secrets with **KMS envelope encryption at rest** and external vaults like **AWS Secrets Manager + External Secrets Operator (ESO)**.",
            },
            {
              q: "Why do Secrets/ConfigMaps mounted as **volumes** update inside running Pods while `envFrom` variables do not?",
              hint: "Linux process env block is immutable after `execve`; kubelet updates symlinked volume files.",
              a: "Process environment variables are copied at container startup and never change. Mounted ConfigMap/Secret files are updated by `kubelet` (via atomic symlink swap within ~1 min), unless `subPath:` was used (which breaks auto-updates!).",
            },
            {
              q: "Explain the exact difference between `startupProbe`, `readinessProbe`, and `livenessProbe`.",
              hint: "Slow boot guard vs. traffic gate vs. deadlock restart.",
              a: "**`startupProbe`** gates the other two during slow app startup. **`readinessProbe`** controls whether the Pod IP sits in Service `Endpoints` (stops receiving traffic on failure, **no restart**). **`livenessProbe`** kills and restarts the container if it stops responding.",
            },
            {
              q: "Why is calling `db.Ping()` inside `livenessProbe` a famous production anti-pattern?",
              hint: "Cascading restart storm during a transient DB failover.",
              a: "If Postgres has a 10-second failover or network blip, every API Pod fails `livenessProbe` simultaneously and gets **restarted by kubelet**—turning a brief DB hiccup into a full fleet `CrashLoopBackOff` storm. Put DB checks in `readinessProbe` (`/readyz`), and keep `livenessProbe` (`/healthz`) strictly local!",
            },
            {
              q: "Why can a rolling update still drop requests (`502 Bad Gateway`) even when your Go/Python app handles `SIGTERM` gracefully?",
              hint: "Race condition between `kubelet` sending `SIGTERM` and `kube-proxy` removing the Pod IP from `iptables`!",
              a: "When Pod termination begins, two things happen **asynchronously in parallel**: `kubelet` sends `SIGTERM` to your container while the Endpoints controller tells `kube-proxy`/Ingress across all nodes to remove the Pod IP. If your server closes its listening socket immediately on `SIGTERM`, packets still routed by stale `iptables` fail with connection reset! Fix: add a `preStop: sleep 5` hook.",
              code: `lifecycle:
  preStop:
    exec:
      command: ["sh", "-c", "sleep 5"]   # Let EndpointSlice removal propagate first!`,
              lang: "yaml",
            },
            {
              q: "If `preStop` sleeps for 10 seconds and your app needs 15 seconds to drain, what happens with default `terminationGracePeriodSeconds: 30`? What if `preStop` sleeps 25s?",
              hint: "`terminationGracePeriodSeconds` starts ticking BEFORE `preStop` begins!",
              a: "`preStop` and `SIGTERM` share the same `terminationGracePeriodSeconds` budget (`30s` default)! If `preStop` sleeps 25s, your app only gets **5s** after `SIGTERM` before `kubelet` sends uncatchable `SIGKILL` (Exit 137). Size `terminationGracePeriodSeconds > preStop + max_request_drain`.",
            },
            {
              q: "What happens if an app takes 45s to warm up caches, `initialDelaySeconds` is 10s on `livenessProbe` (`periodSeconds: 10, failureThreshold: 3`), and there is NO `startupProbe`?",
              hint: "Liveness kills the Pod at 40s in an infinite boot-kill loop!",
              a: "Liveness fails at 10s, 20s, 30s -> `kubelet` kills the container at ~30–40s before it ever finishes booting, putting it into `CrashLoopBackOff` forever. Adding `startupProbe` (`periodSeconds: 2, failureThreshold: 30`) gives a 60s boot window cleanly while still letting fast boots go Ready in 2s.",
            },
            {
              q: "How does External Secrets Operator (ESO) authenticate to AWS Secrets Manager without static keys in the cluster?",
              hint: "IRSA / EKS Pod Identity -> `ClusterSecretStore`.",
              a: "ESO's controller ServiceAccount assumes an AWS IAM Role via **IRSA** (OIDC) or **EKS Pod Identity**, reads secrets from AWS Secrets Manager, and writes them into namespace-scoped K8s `Secret`s on `refreshInterval`.",
            },
            {
              q: "What is the `initialDelaySeconds` trap vs `startupProbe`?",
              hint: "Wasted startup time vs. fast-when-ready.",
              a: "A large `initialDelaySeconds: 60` on `readinessProbe` delays traffic even when the app boots in 1 second! A `startupProbe` with `periodSeconds: 2` exits immediately on the first `200 OK` (2s) while still allowing up to `failureThreshold * 2s` on slow nodes.",
            },
            {
              q: "During graceful shutdown, should `/readyz` start returning `503` immediately when `SIGTERM` arrives?",
              hint: "Yes—while still finishing in-flight requests.",
              a: "Returning `503` on `/readyz` immediately on shutdown signals load balancers/readiness probes to stop sending new work while your HTTP server finishes in-flight requests during the `preStop`/drain window.",
            },
            {
              q: "What is the difference between `httpGet`, `tcpSocket`, and `exec` probes, and why is `exec` expensive at high scale?",
              hint: "`exec` forks a new process inside the container namespace every few seconds.",
              a: "`httpGet` checks status `200–399` over HTTP. `tcpSocket` only verifies TCP handshake. `exec` forks a shell/CLI inside the container—running `exec` every 2s across 100 Pods spikes CPU and can hang under PID exhaustion. Prefer lightweight `httpGet`.",
            },
            {
              q: "If `readinessProbe` fails on a running Pod, what happens to active long-lived TCP connections already established?",
              hint: "Kube-proxy stops routing **new** connections; existing TCP connections stay open until closed or Pod terminates.",
              a: "Failing `readinessProbe` only removes the Pod from `Endpoints` for **new** connections; already-open HTTP/1.1 keep-alive or gRPC streams keep hitting that Pod until closed or idle-timed out.",
            },
            {
              q: "Why does mounting a `ConfigMap` via `subPath: config.yaml` prevent automatic updates?",
              hint: "Bind-mounting a single file skips kubelet's atomic directory symlink swap.",
              a: "Kubelet updates ConfigMap/Secret volumes by swapping a `..data` directory symlink. Mounting a single file with `subPath` mounts the underlying file inode directly, so updates never appear until Pod restart.",
            },
            {
              q: "What does `optional: true` on `envFrom` / `secretKeyRef` do, and when is it dangerous?",
              hint: "Allows Pod to boot with missing config instead of `CreateContainerConfigError`.",
              a: "With `optional: true`, missing Secrets don't block Pod startup—dangerous for `DB_DSN` or `JWT_SECRET` where silent empty strings cause auth bypasses or late panics! Keep `optional: false` (default) for required secrets.",
            },
            {
              q: "How do you prevent a Pod from reading another team's `Secret` in the same cluster?",
              hint: "Namespace isolation + RBAC least privilege.",
              a: "`Secret`s are namespace-scoped (Pods cannot mount Secrets from other namespaces). Pair namespace-per-team/service boundaries with RBAC `Role`s that never grant cluster-wide `get/list secrets`.",
            },
          ],
        },
      ],
    },
    {
      id: "hpa-resources-security",
      title: "3. HPA, Resource Sizing & Security Isolation",
      subtitle: "Scheduling · Throttling · Least Privilege",
      focus: "Requests vs limits, CFS CPU throttling, OOMKill 137, QoS classes, HPA math, PDBs, RBAC, and NetworkPolicies.",
      topics: [
        {
          id: "hpa-security-qa",
          title: "Sizing, Autoscaling & Hardening",
          questions: [
            {
              q: "What is the exact difference between `resources.requests` and `resources.limits`?",
              hint: "Scheduler reservation vs. kernel cgroup enforcement.",
              a: "**`requests`** tells `kube-scheduler` how much CPU/RAM to reserve on a node (and drives HPA percentage math). **`limits`** sets the hard kernel ceiling: exceeding `limits.memory` causes immediate **`OOMKill` (Exit 137)**; exceeding `limits.cpu` causes **CFS CPU throttling**.",
            },
            {
              q: "Why do many production Go/Node/Python teams avoid setting tight `limits.cpu` without measuring p95/p99 latency?",
              hint: "Linux CFS 100ms quota throttling stalls event loops and GC.",
              a: "With `limits.cpu: 500m`, Linux gives the container 50ms of CPU per 100ms period. If a bursty request or Go GC uses 50ms in the first 20ms, the kernel freezes **all threads** for the remaining 80ms—creating massive p99 latency spikes even when the host node has idle CPU!",
            },
            {
              q: "Why does setting `GOMEMLIMIT` (~80% of `limits.memory`) prevent `OOMKill` in Go containers?",
              hint: "Go GC reads host RAM by default, not cgroup memory limit.",
              a: "Go's runtime doesn't shrink heap target aggressively on its own if it thinks a 64 GB node is free, hitting the Pod's `512Mi` cgroup ceiling. Setting `GOMEMLIMIT=400MiB` forces Go's GC to collect proactively before Linux triggers `OOMKill`.",
            },
            {
              q: "Explain Kubernetes QoS classes (`Guaranteed`, `Burstable`, `BestEffort`) and eviction order under node memory pressure.",
              hint: "Which Pods get killed first when a node runs low on RAM?",
              a: "**`BestEffort`** (no requests/limits) is evicted **first**. **`Burstable`** (requests < limits) is evicted **second**. **`Guaranteed`** (`requests == limits` for both CPU and memory on every container) is evicted **last**—recommended for databases and critical stateful workloads.",
            },
            {
              q: "How does HPA compute target replicas, and why can an HPA stay stuck at `1` replica even under heavy load?",
              hint: "Missing `requests.cpu` or `metrics-server` unavailable (`<unknown>`).",
              a: "HPA calculates `ceil(currentReplicas * (currentMetric / targetUtilization))` where CPU utilization = `usage / requests.cpu`. If `requests.cpu` is missing or `metrics-server` isn't running (`TARGETS: <unknown>/70%`), HPA cannot compute scaling and stalls.",
            },
            {
              q: "Why does HPA `behavior.scaleDown.stabilizationWindowSeconds` default to 300s (5 minutes)?",
              hint: "Preventing scale-up / scale-down flapping.",
              a: "Traffic dips briefly between waves. Waiting 3–5 minutes before removing Pods prevents rapid thrashing (terminating Pods only to cold-boot them 30 seconds later).",
            },
            {
              q: "What is a `PodDisruptionBudget` (`PDB`), and how can a misconfigured `PDB` block node upgrades?",
              hint: "`minAvailable: 100%` or `minAvailable == replicas` with `maxUnavailable: 0`.",
              a: "A `PDB` guarantees minimum available replicas during **voluntary** evictions (node drains/upgrades). Setting `minAvailable: 3` on a 3-replica Deployment (`maxUnavailable: 0`) leaves zero budget to drain a node—stalling cluster autoscaler and node OS patching indefinitely!",
            },
            {
              q: "What is the difference between `taints`/`tolerations` and `nodeAffinity`?",
              hint: "Repel uninvited Pods vs. attract Pods to matching nodes.",
              a: "**Taints** on a node repel Pods unless the Pod has a matching **toleration** (e.g., GPU nodes or spot instances), but tolerations alone don't force scheduling onto that node. **`nodeAffinity`** attracts Pods onto nodes with specific labels.",
            },
            {
              q: "How do `topologySpreadConstraints` protect an API from single-AZ outages?",
              hint: "Even distribution across `topology.kubernetes.io/zone`.",
              a: "`topologySpreadConstraints` with `topologyKey: topology.kubernetes.io/zone` and `maxSkew: 1` spreads replicas evenly across availability zones so losing an entire AZ drops at most 1/3 of capacity.",
            },
            {
              q: "List the 4 essential Pod/Container `securityContext` hardening settings.",
              hint: "Non-root, read-only rootfs, drop ALL capabilities, no privilege escalation.",
              a: "1) `runAsNonRoot: true` + explicit `runAsUser: 10001`; 2) `readOnlyRootFilesystem: true` (with bounded `emptyDir` on `/tmp`); 3) `allowPrivilegeEscalation: false`; 4) `capabilities: { drop: [\"ALL\"] }` + `seccompProfile: RuntimeDefault`.",
            },
            {
              q: "Why should normal backend Pods set `automountServiceAccountToken: false`?",
              hint: "Prevents SSRF/RCE from reading `/var/run/secrets/kubernetes.io/serviceaccount/token`.",
              a: "By default, Kubernetes mounts a ServiceAccount JWT inside every Pod. If an app never calls the Kubernetes API, disabling `automountServiceAccountToken` removes that token from disk so an exploited app cannot probe the K8s API server.",
            },
            {
              q: "What is the difference between `Role` + `RoleBinding` and `ClusterRole` + `ClusterRoleBinding`?",
              hint: "Namespace-scoped vs. cluster-wide RBAC.",
              a: "`Role` + `RoleBinding` grant permissions strictly within **one namespace**. `ClusterRole` + `ClusterRoleBinding` grant permissions across **all namespaces** and cluster-scoped resources (nodes, PVs). Avoid `ClusterRoleBinding` for application workloads.",
            },
            {
              q: "By default, what network traffic is allowed between Pods in different namespaces, and how do `NetworkPolicy` rules change it?",
              hint: "Open flat network by default; first matching `NetworkPolicy` flips to allow-list.",
              a: "Without a `NetworkPolicy`, **every Pod can reach every other Pod** across namespaces (making lateral movement trivial after a breach). Once any `NetworkPolicy` selects a Pod for `Ingress` or `Egress`, all non-matching traffic in that direction is denied.",
            },
            {
              q: "Why do `egress` `NetworkPolicy` rules famously break external/internal HTTP calls right after being applied?",
              hint: "Forgot UDP/TCP port `53` to `kube-dns` / CoreDNS!",
              a: "Restricting `egress` without explicitly allowing UDP and TCP port `53` to `kube-system` / `kube-dns` blocks DNS lookups—making every service hostname fail to resolve.",
            },
            {
              q: "Why shouldn't you use `hostNetwork: true` or `privileged: true` on application Pods?",
              hint: "Breaks network isolation and shares host kernel/devices.",
              a: "`hostNetwork: true` bypasses `NetworkPolicy` and exposes node interfaces; `privileged: true` disables cgroup/device/capability isolation, effectively granting root on the worker node.",
            },
          ],
        },
      ],
    },
    {
      id: "debugging-scenarios",
      title: "4. Incident Debugging Loop & Production Scenarios",
      subtitle: "Live Triage · Tricky Failure Modes",
      focus: "3-step debug loop, CrashLoopBackOff, ImagePullBackOff, Pending, OOMKilled, CoreDNS ndots, and Terminating stuck Pods.",
      topics: [
        {
          id: "debugging-qa",
          title: "Incident Triage & Real Outage Drills",
          questions: [
            {
              q: "Walk through the 3-command incident debugging loop when a Deployment breaks.",
              hint: "`get` -> `describe` -> `logs --previous`.",
              a: "1) `kubectl get pods,svc,events --sort-by='.lastTimestamp'` to spot `CrashLoopBackOff`, `ImagePullBackOff`, `Pending`, or `0/1 Ready`. 2) `kubectl describe pod <name>` to read `Last State` (`OOMKilled`), `FailedScheduling`, or probe errors. 3) `kubectl logs <pod> --previous` to inspect crash output from **before** the restart.",
              code: `kubectl get pods,svc,events --sort-by='.lastTimestamp'
kubectl describe pod orders-api-7d9f8c6b4-x2k9p
kubectl logs orders-api-7d9f8c6b4-x2k9p --previous`,
              lang: "bash",
            },
            {
              q: "What is the exact difference between `CrashLoopBackOff`, `ImagePullBackOff`, `Pending`, and `CreateContainerConfigError`?",
              hint: "Runtime crash vs. registry pull failure vs. scheduler placement vs. missing ConfigMap/Secret.",
              a: "**`Pending`**: scheduler cannot place Pod (no CPU/RAM, taint, unbound PVC). **`ImagePullBackOff`**: kubelet cannot pull image (bad tag, private registry secret missing, rate limit). **`CreateContainerConfigError`**: container can't start because a referenced `ConfigMap`/`Secret` key is missing. **`CrashLoopBackOff`**: container starts and keeps exiting non-zero (backoff 10s -> 20s -> ... -> 5m).",
            },
            {
              q: "A Pod restarted and now shows `Running` (`RESTARTS: 4`), and `kubectl logs <pod>` is nearly empty. Why, and how do you see the crash?",
              hint: "`kubectl logs` reads the *current* container instance; add `--previous`.",
              a: "`kubectl logs <pod>` only prints logs from the newly started container instance. Pass **`--previous`** (`-p`) to read the crashed container's stdout/stderr before kubelet restarted it.",
            },
            {
              q: "How do you tell from `kubectl describe pod` whether a container died due to an app crash vs. an `OOMKill`?",
              hint: "Check `Last State: Terminated` -> `Reason` and `Exit Code`.",
              a: "Under `Last State: Terminated`, an OOMKill explicitly shows `Reason: OOMKilled` and `Exit Code: 137`. An unhandled app panic/missing env shows `Reason: Error` and `Exit Code: 1` (or `2`).",
            },
            {
              q: "A Pod is `OOMKilled` (Exit 137) even though `kubectl top pod` 1 minute earlier showed only 40% memory usage. How?",
              hint: "`metrics-server` polls every ~15–60s; short memory spikes happen between polls.",
              a: "A sudden spike (large JSON payload, unbounded SQL `SELECT *`, or burst of goroutines) can blow past `limits.memory` in 200ms and trigger kernel `OOMKill` before `metrics-server` samples it. Profile allocations (`pprof`) or check node `dmesg` (`oom-killer`).",
            },
            {
              q: "What causes a Pod to stay in `Pending` indefinitely (`FailedScheduling`)?",
              hint: "Insufficient CPU/RAM, node selectors/taints, or unbound PersistentVolumeClaim.",
              a: "Run `kubectl describe pod <name>` and read `Events`: common culprits are `Insufficient cpu`/`memory` (node too small for `requests`), `didn't match Pod's node affinity/selector`, un-tolerated taints, or a `PersistentVolumeClaim` stuck in `Pending`.",
            },
            {
              q: "Why does Kubernetes default `ndots: 5` in `/etc/resolv.conf` cause 4x extra CoreDNS queries and latency on external API calls?",
              hint: "`api.stripe.com` has 2 dots (< 5), so glibc appends 4 cluster search domains first!",
              a: "With `ndots: 5`, any hostname with fewer than 5 dots (like `api.stripe.com`) is queried against `<host>.prod.svc.cluster.local`, `<host>.svc.cluster.local`, `<host>.cluster.local`, and cloud search domains **before** trying the real external domain! Fix with `dnsConfig: { options: [{ name: ndots, value: \"2\" }] }` or trailing dot `api.stripe.com.`.",
            },
            {
              q: "Why is a Pod stuck in `Evicted` (`DiskPressure` / `ephemeral-storage`) even though its memory and CPU are fine?",
              hint: "Writing huge logs or uncleaned temp files to container writable layer / `/tmp`.",
              a: "Writing large files to container disk without `ephemeral-storage` bounds triggers `kubelet` node `DiskPressure` eviction. Write logs to `stdout` (not container files) and bound `emptyDir` with `sizeLimit`.",
            },
            {
              q: "A Pod stays stuck in `Terminating` for 20 minutes after `kubectl delete pod`. What are the two usual causes?",
              hint: "Finalizers on the resource or unresponsive node / container ignoring `SIGKILL` (uninterruptible `D`-state disk I/O).",
              a: "1) A `metadata.finalizers` entry whose controller isn't running or can't clean up; 2) The worker node is unreachable (`NodeLost`) or a process is hung in kernel `D`-state NFS/disk I/O. (Avoid `--force --grace-period=0` on StatefulSets—it risks split-brain duplicate Pods mounting the same volume!)",
            },
            {
              q: "How do you test DNS resolution and HTTP connectivity from inside a running cluster when your app image is `distroless` (no `sh` or `curl`)?",
              hint: "`kubectl debug` ephemeral containers!",
              a: "Because `distroless` has no shell, `kubectl exec` fails. Use **`kubectl debug -it <pod> --image=busybox --target=<container>`** to attach an ephemeral debug container sharing the Pod's network/process namespace without restarting or changing the production image.",
              code: `kubectl debug -it orders-api-xyz --image=nicolaka/netshoot --target=api`,
              lang: "bash",
            },
            {
              q: "Why do `CrashLoopBackOff` Pods still exist and consume no CPU while waiting, and why is deleting them (`kubectl delete pod`) usually pointless?",
              hint: "Deployment's ReplicaSet immediately recreates it with the exact same broken spec.",
              a: "Deleting a Pod owned by a Deployment just forces the ReplicaSet to create a new Pod with the same broken image/env. Fix the root cause (Deployment manifest, Secret, or ConfigMap) or `kubectl rollout undo`.",
            },
            {
              q: "During a `kind` or `k3d` local test, you intentionally break `DB_DSN` on a new Deployment revision—what exact sequence proves your probes protect production traffic?",
              hint: "`maxUnavailable: 0` + failing `/readyz` + passing `/healthz`.",
              a: "The new Pod starts, `/healthz` passes (`startupProbe`/`livenessProbe`), `/readyz` returns `503`, so the new Pod stays `0/1 Ready` and is **never added to Service `Endpoints`**. Because `maxUnavailable: 0`, all old healthy Pods remain in `Endpoints` serving 100% of traffic cleanly with zero 5xxs!",
            },
            {
              q: "How do you inspect live Pod resource usage vs. requests without opening Grafana?",
              hint: "`kubectl top pods` + `kubectl get pod -o jsonpath`.",
              a: "`kubectl top pods --containers` shows live CPU (millicores) and memory (`Mi`) from `metrics-server`, which you compare directly against `requests`/`limits` in the Pod spec.",
            },
            {
              q: "Why can `conntrack` table exhaustion on high-RPS Kubernetes nodes cause random packet drops or timeouts?",
              hint: "Every Service ClusterIP NAT / connection tracks an entry in Linux kernel `nf_conntrack`.",
              a: "Short-lived bursts of outbound connections (e.g., opening a fresh HTTP connection per request without keep-alive/pooling) fill `nf_conntrack_max` on the node, causing silent packet drops. Enable HTTP connection pooling / keep-alives and monitor `conntrack` usage.",
            },
            {
              q: "In backend interviews, which Kubernetes topics should you explicitly deprioritize until you master probes, DNS, HPA, and triage?",
              hint: "Manual `kubeadm` cluster bootstrap and deep service mesh tuning.",
              a: "Skip hand-building multi-node clusters (`kubeadm`, etcd PKI internals) and heavy Istio/Linkerd service-mesh tuning until you can fluently operate Deployments, Gateway API, Probes, HPA, RBAC/NetworkPolicies, and the 3-step `get`/`describe`/`logs --previous` debugging loop.",
            },
          ],
        },
      ],
    },
  ],
};
