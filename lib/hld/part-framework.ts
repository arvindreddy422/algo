import type { HldPage } from "./types";

export const frameworkPages: HldPage[] = [
  {
    n: 8,
    slug: "delivery-framework",
    part: "framework",
    title: "45-Minute System Design Delivery Playbook",
    kicker: "Alex Xu Vol 1 Ch. 3 + Hello Interview Delivery Framework: how SDE-1, SDE-2 & Startup rounds are actually graded.",
    sourceRef: "Alex Xu Vol 1 · Ch. 3 + Hello Interview",
    blocks: [
      {
        type: "p",
        text: "Most candidates fail System Design not from lack of knowledge, but from **wandering without structure**: spending 20 minutes picking database logos before clarifying traffic scale, or drawing tiny components before locking core APIs and entities.",
      },
      {
        type: "table",
        caption: "The 45-Minute Interview Clock (Alex Xu + Hello Interview)",
        headers: ["Phase", "Time", "What You Must Produce on the Whiteboard"],
        rows: [
          ["**1. Understand & Scope**", "`00–06 min`", "3–4 **Functional Requirements** (MVP scope, out-of-scope agreement) + **Non-Functional Requirements** (Read vs Write latency, Consistency vs Availability, Scale targets) + **3-min Capacity Math** (`QPS`, `Peak 3x`, `Storage`, `RAM`)."],
          ["**2. Core Entities & APIs**", "`06–12 min`", "4–6 core domain nouns (`User`, `ShortLink`, `Order`, `Outbox`), clean REST/gRPC/WS endpoints with request/response shapes, plus auth & idempotency notes."],
          ["**3. High-Level Design (HLD)**", "`12–24 min`", "Draw end-to-end boxes satisfying ALL functional requirements (Client → LB → App → Postgres / Cache / S3 / Kafka). Trace both **Write Path** and **Read Path** step by step."],
          ["**4. Deep Dives & Scaling**", "`24–40 min`", "Proactively attack the **2–3 hardest bottlenecks** your math revealed (hot keys, race conditions, fan-out celebrities, sharding key, cache stampede, CDC failure recovery)."],
          ["**5. Wrap-Up & Tradeoffs**", "`40–45 min`", "Identify remaining single points of failure, telemetry/SLOs (p99, error budget), and what you would change at 10x larger scale."],
        ],
      },
      {
        type: "h",
        text: "How SDE-1 vs SDE-2 / Startup Expectations Differ",
      },
      {
        type: "table",
        headers: ["Dimension", "SDE-1 / Junior Backend Bar", "SDE-2 / Mid-to-Senior / Startup Lead Bar"],
        rows: [
          ["**API & Schema**", "Clean normalized tables, REST contracts, sensible status codes (`201`, `404`, `409`, `429`)", "Explicit constraints (`UNIQUE`, `CHECK`), `Idempotency-Key`, keyset cursors, partitioning keys"],
          ["**Storage & Cache**", "Correct choice of Postgres + Redis + S3 + CDN with cache-aside invalidation", "Quantifies working-set RAM, stops stampede (`singleflight`), penetration (Bloom), hot keys (L1/salting)"],
          ["**Concurrency & Async**", "Offloads slow jobs to queue; spots basic race condition", "Transactional Outbox + CDC, `FOR UPDATE SKIP LOCKED`, atomic conditional updates, idempotent consumers + DLQ"],
          ["**Scale & Ops**", "Understands LB + Read Replicas + stateless auto-scaling", "Drives design directly from QPS math, handles replication lag (LSN/read-your-writes), circuit breakers, monitoring"],
        ],
      },
      {
        type: "callout",
        tone: "say",
        title: "Reference Websites & Books Paired With This Section",
        text: "Use **Alex Xu Vol 1 & Vol 2** (*System Design Interview*) for structured chapter patterns, **ByteByteGo** for visual request flows, **Hello Interview** for the 4-step delivery framework & deep-dive grading bar, and **DDIA (Kleppmann)** when you want rigorous distributed-data depth on consensus, replication logs, and stream processing.",
      },
    ],
  },
];
