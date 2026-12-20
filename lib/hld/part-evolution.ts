import type { HldPage } from "./types";

export const evolutionPages: HldPage[] = [
  {
    n: 5,
    slug: "scale-1-to-100k",
    part: "evolution",
    title: "Anchor Evolution (1 to 100k Users): Single Box to Cache & CDN",
    kicker: "Alex Xu Vol 1 Ch. 1 method: keep ONE system (**ScaleApp**) and add components ONLY when the current tier breaks.",
    sourceRef: "Alex Xu Vol 1 · Ch. 1 (Scale From Zero to Millions)",
    blocks: [
      {
        type: "img",
        src: "/images/hld/scale-zero-to-10m.jpg",
        alt: "Scale From 1 User to 10M Users architecture diagram",
        caption: "Reference blueprint: how one backend evolves step-by-step from a single box to a resilient distributed system.",
      },
      {
        type: "h",
        text: "Stage 1 (Users: 1 → 1,000): Single Server Box",
      },
      {
        type: "p",
        text: "Everything—DNS, TLS, our Go/FastAPI web server, background threads, static images, and PostgreSQL—runs on **one single machine** (`10.0.0.1`). Deploy takes seconds, latency is sub-millisecond locally, and ops cost is nearly zero.",
      },
      {
        type: "callout",
        tone: "trap",
        title: "What breaks first at ~1,000–5,000 active users?",
        text: "1) **CPU/RAM contention**: app code and Postgres buffer cache fight for the same memory. 2) **Single Point of Failure (SPOF)**: a reboot or disk glitch takes down the whole product. 3) **No scaling independence**: web CPU spikes stall database queries.",
      },
      {
        type: "h",
        text: "Stage 2 (Users: 5k → 50k): Separate DB + Read Replica + PgBouncer",
      },
      {
        type: "p",
        text: "Move **PostgreSQL onto its own dedicated server**. Soon, `80–90%` of requests are reads (feeds, product lookups, profiles) while writes stay low (`10:1` read-to-write). Add **1–2 Streaming Read Replicas** so reads scale horizontally while writes hit the Primary, and put **PgBouncer** in transaction mode in front so scaling web pods doesn't exhaust `max_connections`.",
      },
      {
        type: "h",
        text: "Stage 3 (Users: 50k → 100k+): L7 Load Balancer + Stateless Web + Redis Cache + CDN",
      },
      {
        type: "ul",
        items: [
          "**Stateless App Tier behind L7 Load Balancer**: Move user login sessions OUT of local server RAM/disk into **Redis**, so any app instance can serve any request. Now the app tier auto-scales `2 → 20` pods cleanly, and a dead instance drops zero sessions.",
          "**Redis Cache-Aside**: Cache hot DB reads (profiles, feed pages, catalog items) in Redis so `0.5 ms` RAM hits shield Postgres completely.",
          "**S3 + CDN**: Move images, avatars, JS bundles, and downloadable PDFs off your web servers to S3 backed by a global **CDN**—freeing app bandwidth and serving users in <20 ms worldwide.",
        ],
      },
    ],
  },
  {
    n: 6,
    slug: "scale-100k-to-1m",
    part: "evolution",
    title: "Anchor Evolution (100k to 1M Users): Queues, Outbox & Rate Limits",
    kicker: "Stop blocking HTTP responses on emails, thumbnails, or analytics—and protect every edge against bursts.",
    sourceRef: "Alex Xu Vol 1 Ch. 1 + Hello Interview",
    blocks: [
      {
        type: "p",
        text: "At **100k → 1M users**, your stateless app tier, CDN, and Redis handle steady traffic—until a flash sale or viral post hits. Two new bottlenecks appear: **slow synchronous work** inside HTTP handlers and **cascading downstream overload**.",
      },
      {
        type: "figure",
        id: "scale-evolution",
        caption: "Full Stage 3–4 evolution: CDN edge, L7 Load Balancer + Rate Limiter, Stateless APIs, Redis, Postgres Replicas, and Kafka + Outbox Workers.",
      },
      {
        type: "h",
        text: "Stage 4: Asynchronous Decoupling (Kafka + Outbox + Workers)",
      },
      {
        type: "ul",
        items: [
          "**Move slow side effects off the HTTP critical path**: Sending emails/SMS, resizing thumbnails, updating search indexes, and fan-out pushes move into **Kafka topics** consumed by an elastic **Worker fleet**.",
          "**Prevent dual-write bugs**: Commit the business row + `outbox_events` row in one **PostgreSQL ACID transaction**, then stream to Kafka at-least-once with **idempotent workers**.",
          "**Traffic spike absorption**: During a 10x flash burst, API requests enqueue in milliseconds; workers drain Kafka at a steady, Postgres-safe concurrency rate without melting the database (**load leveling**).",
        ],
      },
      {
        type: "h",
        text: "Stage 5: Edge Rate Limiting & Resilience Guards",
      },
      {
        type: "ul",
        items: [
          "**Gateway Rate Limiting**: Run atomic Redis Lua Token-Bucket / Sliding-Window rate limits at the L7 Gateway (`429 Too Many Requests + Retry-After`) so noisy scrapers never reach your app or Postgres.",
          "**Cache & Retry Hygiene**: Guard Redis misses with **`singleflight`**, jittered TTLs, **Circuit Breakers** on flaky external APIs (e.g., Stripe/Twilio), and bounded **Exponential Backoff + Full Jitter**.",
        ],
      },
    ],
  },
  {
    n: 7,
    slug: "scale-1m-to-10m",
    part: "evolution",
    title: "Anchor Evolution (1M to 10M+ Users): Partitioning, Multi-AZ & Telemetry",
    kicker: "Survive single-primary write/storage ceilings, regional AZ failures, and 3 AM production slowdowns.",
    sourceRef: "Alex Xu Vol 1 Ch. 1 + Production Ops",
    blocks: [
      {
        type: "h",
        text: "Stage 6: Breaking Storage & Write Ceilings (Partitioning → Sharding → Search/OLAP)",
      },
      {
        type: "ul",
        items: [
          "**Functional Domain Split**: Move high-churn telemetry, notifications, or logs onto their own PostgreSQL cluster so heavy bloat or migrations never block checkout.",
          "**Declarative Partitioning (`PARTITION BY RANGE (created_at)`)**: Keep hot B-tree indexes inside RAM and drop 90-day-old partitions instantly without `VACUUM` storms.",
          "**Horizontal Sharding (Last Resort!)**: Only when one primary's write IOPS truly saturate, shard by `tenant_id` / `user_id` using consistent hashing. Accept that cross-shard joins and FKs disappear—colocate transactions by shard key.",
          "**Derived Read Stores**: Offload fuzzy search to a dedicated search index and heavy analytical dashboards to a column-store warehouse fed via CDC/Kafka—never run 60-second BI scans against OLTP checkout.",
        ],
      },
      {
        type: "h",
        text: "Stage 7: High Availability, Observability & Geo-Scale",
      },
      {
        type: "ul",
        items: [
          "**Multi-AZ Redundancy**: Run stateless pods across 3 Availability Zones, PostgreSQL Primary + **Synchronous Standby** in another AZ (zero committed data loss on AZ failure via Patroni automatic failover), and Redis Cluster across AZs.",
          "**Observability Triad**: Emit **RED metrics** (Rate, Errors, p95/p99 Duration), structured JSON logs with **`trace_id`**, and **OpenTelemetry traces** across HTTP -> Redis -> Postgres -> Kafka so bottlenecks are isolated in minutes instead of hours.",
          "**Multi-Region Edge**: Serve global static media & read caches from edge CDN PoPs; keep writes anchored to regional primaries partitioned by user geography (`US` vs `EU` for GDPR + <50 ms latency).",
        ],
      },
      {
        type: "callout",
        tone: "rule",
        title: "Notice the lesson of Part 2",
        text: "Every single box in a famous \"10M Users\" architecture diagram exists for ONE specific broken constraint. In interviews, never draw Kafka, Sharding, or Multi-Region on minute 1 unless your requirements math actually demands it.",
      },
    ],
  },
];
