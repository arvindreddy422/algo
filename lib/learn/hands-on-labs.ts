import type { LearnLesson } from "./types";

export const handsOnLabsLesson: LearnLesson = {
  slug: "labs",
  eyebrow: "Hands-On Local & Cloud Execution · Copy-Paste Labs",
  title: "Live Labs: Docker Postgres/Redis, Real .proto/buf gRPC & AWS EKS + Helm + Kubebuilder",
  subtitle:
    "Step-by-step runnable labs inside `go-drills/live-labs/` so you execute real PostgreSQL (`pgxpool` + `SKIP LOCKED`), real Redis Lua scripts, real `buf generate` Protobuf gRPC services, and real AWS EKS + Helm + Kubebuilder operators—with exact commands and what to observe.",
  accent: "emerald",
  readTime: "18 min read",
  objectives: [
    "**Lab 1 (`01-postgres-redis`):** Boot live Postgres 17 + Redis 7 via Docker Compose, run `-race` `pgxpool` `SKIP LOCKED` + Redis Lua tests, and inspect `EXPLAIN (ANALYZE, BUFFERS)`.",
    "**Lab 2 (`02-proto-grpc`):** Install `buf` + `protoc-gen-go` / `protoc-gen-go-grpc`, run `buf generate`, stream orders over gRPC + `grpcurl`, and trigger `buf breaking` safely.",
    "**Lab 3 (`03-eks-helm-kubebuilder`):** Provision AWS EKS, deploy our production Go Helm chart with `--atomic` + `preStop` zero-5xx drain, and run a real Kubebuilder Operator against EKS.",
  ],
  relatedLinks: [
    { href: "/go-practice", label: "Go Coding Arena (34 Drills)" },
    { href: "/kubernetes", label: "Kubernetes Study Guide" },
    { href: "/interview/behavioral", label: "Behavioral & Leadership (6 STAR Stories)" },
  ],
  sections: [
    {
      id: "lab-01-postgres-redis",
      title: "Lab 01 · Live Docker Postgres (pgxpool + SKIP LOCKED) & Redis Lua",
      summary: "Folder: `go-drills/live-labs/01-postgres-redis/` — real `pgx/v5` transactions, partial index, and `go-redis/v9` Lua script.",
      blocks: [
        {
          type: "p",
          text: "Everything is already saved in `go-drills/live-labs/01-postgres-redis/` (`docker-compose.yml`, `init.sql`, `go.mod`, `main_test.go`). Start the containers, pull deps, and run live `-race` tests:",
        },
        {
          type: "code",
          lang: "bash",
          label: "BASH · Step-by-Step Lab 01 Commands",
          caption: "Boot Postgres + Redis, run real Go integration tests under `-race`, and verify the partial index plan.",
          code: `cd go-drills/live-labs/01-postgres-redis

# 1. Start live Postgres 17 + Redis 7 (init.sql creates orders + outbox + partial index)
docker compose up -d
docker compose ps

# 2. Download pgx/v5 & go-redis/v9 and run live -race integration tests
go mod tidy
go test -race -v ./...

# 3. Inspect real Postgres plan (verify Partial Index Scan + SKIP LOCKED)
docker compose exec postgres psql -U app -d appdb -c "
EXPLAIN (ANALYZE, BUFFERS)
SELECT id FROM outbox WHERE status = 'ready' AND run_at <= now() ORDER BY run_at, id FOR UPDATE SKIP LOCKED LIMIT 1;
"

# 4. Watch Redis EVALSHA / PEXPIRE live in another terminal
docker compose exec redis redis-cli MONITOR

# 5. Clean up
docker compose down -v`,
        },
        {
          type: "callout",
          tone: "rule",
          title: "What to Observe & Learn (Lab 01)",
          text: "1) `idx_outbox_ready` uses `WHERE status = 'ready'`, so sent rows leave the index automatically. 2) 3 concurrent goroutines lease 6 disjoint rows with zero deadlocks. 3) `redis-cli MONITOR` shows `go-redis` runs `EVALSHA` (cached) + `PEXPIRE` atomically in 1 round-trip.",
        },
      ],
    },
    {
      id: "lab-02-proto-grpc",
      title: "Lab 02 · Real .proto Codegen (buf generate) + gRPC Streaming",
      summary: "Folder: `go-drills/live-labs/02-proto-grpc/` — `buf.yaml`, `buf.gen.yaml`, `order.proto`, gRPC server + client + `grpcurl`.",
      blocks: [
        {
          type: "code",
          lang: "bash",
          label: "BASH · Step-by-Step Lab 02 Commands",
          caption: "Install codegen plugins, run `buf lint` + `buf generate`, start server/client, and test schema breaking detection.",
          code: `cd go-drills/live-labs/02-proto-grpc
export PATH="$PATH:$(go env GOPATH)/bin"

# 1. Install protoc-gen-go + protoc-gen-go-grpc (and install buf CLI + grpcurl via brew/apt)
make tools

# 2. Lint .proto & generate gen/order/v1/{order.pb.go,order_grpc.pb.go}
make lint
make gen
ls -la gen/order/v1/

# 3. Terminal 1: start gRPC server (Reflection enabled!)
make tidy
make run-server

# 4. Terminal 2: run Go streaming client + grpcurl CLI
make run-client
grpcurl -plaintext 127.0.0.1:9090 list
grpcurl -plaintext -d '{"id":"ord-202","amount_cents":4200}' 127.0.0.1:9090 order.v1.OrderService/CreateOrder

# 5. Break-It-On-Purpose: change amount_cents type from int64 -> string and run:
buf breaking --against '.git#branch=main'`,
        },
        {
          type: "callout",
          tone: "tip",
          title: "What to Observe & Learn (Lab 02)",
          text: "1) `buf generate` emits separate message (`*.pb.go`) and RPC (`*_grpc.pb.go`) stubs. 2) `WatchOrders` ties each client stream channel lifecycle to `stream.Context().Done()` so cancelled clients never leak goroutines. 3) `reserved` tags prevent wire-decoding corruption.",
        },
      ],
    },
    {
      id: "lab-03-eks-helm-kubebuilder",
      title: "Lab 03 · AWS EKS + Helm Zero-5xx Drain + Kubebuilder Operator",
      summary: "Folder: `go-drills/live-labs/03-eks-helm-kubebuilder/` — EKS cluster, ECR, production Helm chart, and live Kubebuilder Operator.",
      blocks: [
        {
          type: "h",
          text: "Step 1 · Create AWS EKS Cluster & ECR Repo",
        },
        {
          type: "code",
          lang: "bash",
          label: "BASH · AWS EKS & ECR Setup",
          caption: "Spins up a 2-node EKS cluster with OIDC enabled for IRSA.",
          code: `export AWS_REGION=ap-south-1
export CLUSTER_NAME=go-practice-eks
export AWS_ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)

eksctl create cluster \\
  --name "$CLUSTER_NAME" \\
  --region "$AWS_REGION" \\
  --nodegroup-name workers \\
  --node-type t3.medium \\
  --nodes 2 \\
  --with-oidc

aws eks update-kubeconfig --region "$AWS_REGION" --name "$CLUSTER_NAME"
kubectl get nodes -o wide

aws ecr create-repository --repository-name go-api --region "$AWS_REGION" || true
aws ecr get-login-password --region "$AWS_REGION" | \\
  docker login --username AWS --password-stdin "$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com"`,
        },
        {
          type: "h",
          text: "Step 2 · Helm Chart Lint, Atomic Deploy, Rolling Drain & Rollback",
        },
        {
          type: "code",
          lang: "bash",
          label: "BASH · Helm Lifecycle + Live Endpoint Drain Observation",
          caption: "Chart is ready at `go-drills/live-labs/03-eks-helm-kubebuilder/helm/api-chart/`.",
          code: `cd go-drills/live-labs/03-eks-helm-kubebuilder

# Render & validate templates locally before touching EKS
helm lint ./helm/api-chart
helm template demo ./helm/api-chart

# Deploy to EKS with --atomic (auto-rollback if /readyz never passes!)
helm upgrade --install demo ./helm/api-chart \\
  --namespace dev --create-namespace \\
  --set image.repository="$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/go-api" \\
  --set image.tag="v1.0.0" \\
  --atomic --timeout 3m

# Terminal 1: watch Pod readiness + Service Endpoints live
kubectl get pods,endpoints -n dev -w

# Terminal 2: trigger upgrade / test rollback
helm upgrade demo ./helm/api-chart -n dev --set image.tag="v1.0.1"
helm history demo -n dev
helm rollback demo 1 -n dev`,
        },
        {
          type: "h",
          text: "Step 3 · Real Kubebuilder Operator Against AWS EKS",
        },
        {
          type: "code",
          lang: "bash",
          label: "BASH · Scaffold, envtest & Run Operator on EKS",
          caption: "Scaffold a real `controller-runtime` operator, test with `envtest`, and watch reconciles live against EKS.",
          code: `mkdir -p /tmp/webapp-operator && cd /tmp/webapp-operator

kubebuilder init --domain example.com --repo example.com/webapp-operator
kubebuilder create api --group apps --version v1alpha1 --kind WebApp --resource --controller

# Add GenerationChangedPredicate, Finalizer cleanup, and r.Status().Update(...)
make manifests generate
make test      # runs real local kube-apiserver + etcd via envtest!

# Install CRDs into EKS and run your Go controller locally against EKS
make install
make run`,
        },
        {
          type: "callout",
          tone: "checkpoint",
          title: "What to Observe & Learn on AWS EKS",
          text: "1) Watch `kubectl get endpoints -n dev -w` during `helm upgrade`: `maxUnavailable: 0` waits for new Pod `/readyz` BEFORE terminating old Pods, and `preStop: sleep 5` lets AWS/kube-proxy drain connections with zero 502s. 2) Push a broken tag (`v9.9.9`) with `--atomic` to watch automatic Helm rollback. 3) Watch `kubectl delete webapp` pause in `Terminating` until your Kubebuilder Finalizer finishes cleanup. 4) **Cleanup when done:** `helm uninstall demo -n dev && eksctl delete cluster --name $CLUSTER_NAME --region $AWS_REGION`.",
        },
      ],
    },
  ],
};
