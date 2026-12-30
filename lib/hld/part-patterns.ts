import type { HldPage } from "./types";

export const patternPages: HldPage[] = [
  {
    n: 6,
    slug: "five-reusable-patterns",
    part: "patterns",
    title: "The 5 Reusable System Design Patterns",
    kicker: "Hello Interview Core Patterns: 90% of system design problems collapse into these 5 repeatable templates.",
    sourceRef: "Hello Interview · Patterns",
    blocks: [
      {
        type: "img",
        src: "/images/hld/hld-core-patterns.jpg",
        alt: "5 Reusable System Design Patterns diagram",
        caption: "Five reusable templates: Scaling Reads, Scaling Writes, Real-Time Updates, Contention/Locks, and Async Jobs & Outbox.",
      },
      {
        type: "table",
        caption: "When & How to Apply Each Pattern",
        headers: ["Pattern", "Trigger Signal", "Standard Architecture"],
        rows: [
          ["**1. Scaling Reads**", "Read:Write >= 10:1 (`URL shortener`, `Catalog`, `Feed`)", "Edge **CDN** + **Redis** Cache-Aside (`singleflight` + TTL jitter) + **Read Replicas** (route immediate post-write reads to Primary for LSN lag)"],
          ["**2. Scaling Writes**", "Bursty writes or high write IOPS (`Logs`, `Metrics`, `Likes`)", "Buffer in **Kafka** partitions -> batch-write in workers -> **Shard** by `tenant_id`/`key` or use append-only **LSM/TSDB** stores"],
          ["**3. Real-Time Push**", "Server must push updates (`Chat`, `Live Scores`, `LLM`)", "Choose by direction & latency (see protocol diagram below): Short Poll -> Long Poll -> **SSE** (server->client) -> **WebSockets** (bidirectional)"],
          ["**4. Contention & Locks**", "Multiple users race for 1 seat/dollar (`Ticketmaster`, `Ledger`)", "**Optimistic** (`WHERE version=$2`), **Pessimistic** (`SELECT FOR UPDATE` / `SKIP LOCKED`), or **2-Layer** (Redis TTL Hold + Postgres Durable TX)"],
          ["**5. Async Long Jobs**", "Work takes >200 ms (`Video transcode`, `Webhooks`, `Email`)", "Return `202 Accepted` + `job_id` -> **Transactional Outbox** -> Kafka/Workers -> exponential backoff + **DLQ**"],
        ],
      },
      {
        type: "img",
        src: "/images/hld/hld-realtime-streaming.jpg",
        alt: "Real-Time Push and Streaming Protocols comparison",
        caption: "Real-Time Updates spectrum: Short Polling vs Long Polling vs SSE vs Bidirectional WebSockets.",
      },
      {
        type: "callout",
        tone: "say",
        title: "Hello Interview Real-Time Rule",
        text: "Don't jump straight to WebSockets if the client only *receives* updates (e.g., live dashboard, LLM token streaming, notifications). **SSE** works over plain HTTP/2, auto-reconnects natively with `Last-Event-ID`, and avoids sticky L4 WebSocket proxy headaches.",
      },
    ],
  },
  {
    n: 7,
    slug: "distributed-systems-and-algos",
    part: "patterns",
    title: "Distributed Systems: CAP, Replication, Partitioning, Saga & Algorithms",
    kicker: "sys0 Part 2 & Part 3: Quorums, Raft/Split-Brain, Sharding, Saga vs 2PC, and Classic Algorithms in Action.",
    sourceRef: "sys0.in/path · Part 2 & Part 3",
    blocks: [
      {
        type: "img",
        src: "/images/hld/hld-distributed-systems.jpg",
        alt: "Distributed Systems Under the Hood diagram",
        caption: "Replication & Quorums, Consistent Hashing Ring, CAP/PACELC tradeoff, and Distributed Saga / Outbox.",
      },
      {
        type: "h",
        text: "1. Replication, Quorums & CAP / PACELC",
      },
      {
        type: "ul",
        items: [
          "**CAP & PACELC:** Network partitions (`P`) always happen—choose **`CP`** (reject/fail if quorum unreachable, e.g. payments/inventory) or **`AP`** (serve possibly stale data, e.g. social likes/DNS). Even with *no* partition (**E**lse), choose **Latency (`L`)** vs **Consistency (`C`)**.",
          "**Leader-Follower vs Leaderless Quorums:** Single-leader replication avoids write conflicts (sync standby = zero data loss, +1–2 ms; async = fast, risk of lag/loss on failover). Dynamo-style leaderless quorums require **`W + R > N`** (e.g., `N=3, W=2, R=2`) for strong overlap.",
          "**Consensus & Split-Brain:** Raft/etcd elect one leader per monotonic **term/epoch**; always pass a **fencing token** (`epoch`) to storage so a GC-paused old leader cannot overwrite newer writes.",
        ],
      },
      {
        type: "h",
        text: "2. Partitioning (Consistent Hashing) & Cross-Service Transactions",
      },
      {
        type: "figure",
        id: "consistent-ring",
        caption: "Consistent hashing ring with virtual nodes limits key movement to K/N when nodes join or leave.",
      },
      {
        type: "ul",
        items: [
          "**Partitioning & Hot Keys:** Hash partitioning spreads writes evenly; Range partitioning supports fast time-range scans. Guard celebrity/hot keys with L1 local cache or key salting (`key#0..9`).",
          "**Transactions Across Services (Saga vs 2PC):** Avoid distributed 2-Phase Commit (`2PC`) across microservices (blocks if coordinator crashes). Use **Saga**: choreography (events via Transactional Outbox) or orchestration (state machine running local ACID txs + **compensating transactions** on failure).",
        ],
      },
      {
        type: "h",
        text: "3. sys0 Part 3: Classic Algorithms Under the Hood",
      },
      {
        type: "table",
        caption: "Algorithms That Power High-Scale Building Blocks",
        headers: ["Algorithm / Data Structure", "Memory / Speed", "Where Used in HLD"],
        rows: [
          ["**Consistent Hashing + VNodes**", "`O(log V)` lookup", "Distributed caches (Redis/Memcached), KV shards, sticky chat gateways"],
          ["**Bloom Filter**", "Bits/key (~10 bits = 1% FP)", "Stop cache penetration on missing URLs/usernames before hitting disk/DB"],
          ["**Token Bucket / Sliding Counter**", "`O(1)` 2 numbers/tenant", "API Gateway & per-tenant Redis Lua rate limiting"],
          ["**Count-Min Sketch + Min-Heap**", "Fixed `O(1)` RAM", "Approximate Top-K heavy hitters over 1B+ ad clicks/streams"],
          ["**Geohash / Quadtree / S2**", "1D prefix / spatial tree", "Proximity search (Yelp), Uber live driver radius queries"],
          ["**HyperLogLog**", "~12 KB fixed RAM", "Distinct unique visitors (`PFADD` / `PFCOUNT`) at <1% error"],
        ],
      },
    ],
  },
];
