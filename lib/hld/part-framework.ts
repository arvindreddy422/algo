import type { HldPage } from "./types";

export const frameworkPages: HldPage[] = [
  {
    n: 1,
    slug: "delivery-framework",
    part: "framework",
    title: "45-Minute Delivery Framework & FR/NFR Clarification",
    kicker: "Hello Interview Delivery Framework + Coder's Gyan 4-Step Process: never wander without structure on the whiteboard.",
    sourceRef: "Hello Interview + Coder's Gyan",
    blocks: [
      {
        type: "img",
        src: "/images/hld/hld-delivery-framework.jpg",
        alt: "45-Minute System Design Delivery Framework",
        caption: "The 4-step delivery clock: Scope & Math (0–8m) -> Entities & APIs (8–14m) -> High-Level Design (14–28m) -> Deep Dives (28–45m).",
      },
      {
        type: "table",
        caption: "Step-by-Step Interview Clock (Hello Interview + Coder's Gyan)",
        headers: ["Step", "Time", "Exact Output You Put on the Whiteboard"],
        rows: [
          ["**1. Requirements & Math**", "`00–08 min`", "3–4 **Functional Requirements** (agree what's out-of-scope!), **Non-Functional Requirements** (Consistency vs Availability, p99 latency, durability, scale), and **3-min QPS/Storage Math**."],
          ["**2. Core Entities & APIs**", "`08–14 min`", "4–6 core domain nouns (`User`, `Order`, `Outbox`), exact REST/gRPC/WebSocket endpoints + payloads, pagination & `Idempotency-Key` headers."],
          ["**3. High-Level Design**", "`14–28 min`", "Draw end-to-end boxes satisfying every FR (`Client -> LB -> Services -> Postgres/Redis/Kafka/S3`). Trace **Write Path** and **Read Path** step by step."],
          ["**4. Deep Dives & Trade-offs**", "`28–45 min`", "Attack the **2–3 hardest bottlenecks** revealed by your math (hot keys, race conditions, celebrity fan-out, sharding, cache stampede, SLOs)."],
        ],
      },
      {
        type: "h",
        text: "FR vs NFR Clarification Checklist (Ask These in Minute 1)",
      },
      {
        type: "ul",
        items: [
          "**Functional (What does it do?):** Which 3 core user flows are in MVP? What is explicitly deferred (auth, billing, admin analytics)?",
          "**Scale & Ratio:** Daily Active Users (DAU), read:write ratio (`100:1` feed vs `1:1` chat), payload sizes (text vs video)?",
          "**Latency & Consistency:** Sub-50ms p99 reads? Strong consistency (`CP` for payments/ticket holds) vs eventual consistency (`AP` for likes/views/feeds)?",
        ],
      },
      {
        type: "table",
        caption: "SDE-1 vs SDE-2 / Senior Expectations",
        headers: ["Dimension", "SDE-1 Bar", "SDE-2 / Senior Bar"],
        rows: [
          ["**APIs & Schema**", "Clean REST endpoints, normalized tables, right status codes", "`Idempotency-Key`, `UNIQUE`/`CHECK` constraints, keyset cursors, partitioning keys"],
          ["**Cache & Storage**", "Correct Postgres + Redis + S3 + CDN choices", "Working-set RAM math, `singleflight` stampede defense, Bloom filters, hot-key salting"],
          ["**Concurrency & Async**", "Offloads slow tasks to queue; spots basic races", "Transactional Outbox, `SKIP LOCKED`, optimistic/pessimistic locks, DLQs"],
        ],
      },
    ],
  },
  {
    n: 2,
    slug: "numbers-and-estimation",
    part: "framework",
    title: "Traffic, QPS, Storage & Bandwidth Math + Latency Numbers",
    kicker: "Coder's Gyan estimation method + Alex Xu Ch. 2: calculate QPS, Peak 3x, 5-year storage & bandwidth in 3 minutes.",
    sourceRef: "Coder's Gyan Ep. 04 + Alex Xu Ch. 2",
    blocks: [
      {
        type: "p",
        text: "Don't multiply blindly—every number you compute must **justify a design decision** (e.g., *'600 writes/sec fits on 1 PostgreSQL primary, while 18 TB of images goes to S3 + CDN'*).",
      },
      {
        type: "code",
        lang: "plaintext",
        label: "3-Minute Capacity Estimation Template",
        code: `1. Traffic (QPS / RPS):
   1 day = 86,400s ~= 10^5 seconds
   1M req/day   ~= 10 RPS avg  | Peak (3x) ~= 30 RPS
   100M req/day ~= 1,000 RPS   | Peak (3x) ~= 3,000 RPS

2. Storage (5 Years):
   Daily rows * row_size (e.g., 1 KB metadata, 500 KB image) * 365 * 5
   1M rows/day * 1 KB * ~2,000 days ~= 2 TB (fits 1 partitioned Postgres!)

3. Bandwidth (Ingress & Egress):
   Bandwidth = QPS * avg_payload_bytes
   3,000 read RPS * 10 KB = 30 MB/s (240 Mbps) -> easily served via CDN + 2 gateways!

4. Single-Node Practical Ceilings (Quote These!):
   - Stateless Go Pod:    ~5k–10k RPS
   - Single Postgres OLTP: ~1k–3k writes/s, ~10k–15k indexed reads/s
   - Single Redis Node:    ~100k ops/s (~25–64 GB RAM)
   - Single Kafka Partition: ~10–50 MB/s`,
      },
      {
        type: "table",
        caption: "Latency Numbers Every Engineer Must Know",
        headers: ["Operation", "Latency", "Design Implication"],
        rows: [
          ["L1 Cache / RAM", "`1 ns` / `100 ns`", "In-process rate-limit/metadata lookups are essentially free"],
          ["Redis (same AZ)", "`0.3 – 1 ms`", "5–10 Redis hops comfortably fit inside a 20 ms p99 budget"],
          ["Postgres indexed read (cached)", "`0.5 – 2 ms`", "Unindexed Seq Scans blow past SLAs immediately"],
          ["Same-region Cross-AZ RPC", "`0.5 – 2 ms`", "Synchronous Multi-AZ standby costs ~1–2 ms per commit"],
          ["Cross-continent WAN RTT", "`70 – 150 ms`", "Push static/reads to edge CDNs; never do cross-continent sync DB writes"],
        ],
      },
    ],
  },
];
