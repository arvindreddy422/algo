import fs from "fs";
import path from "path";
import type { PracticeCodeBundle } from "./types";

const SLUG_TO_DRILL_DIR: Record<string, string> = {
  "odd-even-goroutines": "p01_odd_even",
  "resilient-http-client": "p02_resilient_http",
  "graceful-http-server": "p03_graceful_http",
  "bounded-worker-pool": "p04_bounded_pool",
  "fanout-fanin-pipeline": "p05_fanout_fanin",
  "concurrent-web-crawler": "p06_web_crawler",
  "bounded-blocking-queue": "p07_blocking_queue",
  "singleflight-coalescer": "p08_singleflight",
  "ttl-cache-reaper": "p09_ttl_lru_cache",
  "concurrent-task-queue": "p10_task_queue",
  "billing-idempotency-api": "p11_billing_api",
  "sharded-rate-limiter": "p12_sharded_limiter",
  "circuit-breaker": "p13_circuit_breaker",
  "pubsub-broker-go": "p14_pubsub_broker",
  "sharded-metrics-aggregator": "p15_metrics_aggregator",
  "deadlock-free-ledger": "p16_deadlock_ledger",
  "delayed-heap-scheduler": "p17_heap_scheduler",
  "mini-api-gateway": "p18_api_gateway",
  "partitioned-consumer-group": "p19_consumer_group",
  "sse-websocket-streaming-hub": "p20_sse_hub",
  "streaming-ndjson-iopipe": "p21_iopipe_stream",
  "grpc-bidi-streaming": "p22_grpc_bidi",
  "grpc-interceptor-chain": "p23_grpc_interceptors",
  "streaming-llm-gateway": "p24_llm_gateway",
  "k8s-reconciler-workqueue": "p25_k8s_reconciler",
  "leader-election-lease": "p26_leader_election",
  "devops-cli-prober": "p27_devops_prober",
  "otel-prometheus-service": "p28_otel_prometheus",
  "zero-alloc-optimization-lab": "p29_zero_alloc_lab",
  "live-debugging-gauntlet": "p30_debug_gauntlet",
  "postgres-outbox-skiplocked": "p31_postgres_outbox",
  "redis-lua-distributed-limiter": "p32_redis_lua_limiter",
  "protobuf-dual-grpc-http-service": "p33_proto_dual_service",
  "k8s-operator-crd-envtest": "p34_k8s_operator",
};

export function getGoCodeBundle(slug: string): PracticeCodeBundle | null {
  const dirName = SLUG_TO_DRILL_DIR[slug];
  if (!dirName) return null;

  const baseDir = path.join(process.cwd(), "go-drills", dirName);
  const solPath = path.join(baseDir, "solution.go");
  const testPath = path.join(baseDir, "solution_test.go");
  if (!fs.existsSync(solPath) || !fs.existsSync(testPath)) return null;

  const solutionCode = fs.readFileSync(solPath, "utf8").trimEnd();
  const testCode = fs.readFileSync(testPath, "utf8").trimEnd();

  const prodPath = path.join(baseDir, "PROD_REFERENCE.md");
  const prodReference = fs.existsSync(prodPath)
    ? fs.readFileSync(prodPath, "utf8").trimEnd()
    : undefined;

  return {
    dirName: `go-drills/${dirName}`,
    testCmd: `cd go-drills && go test -race -v ./${dirName}`,
    solutionCode,
    testCode,
    prodReference,
  };
}
