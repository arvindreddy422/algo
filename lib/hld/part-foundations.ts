import type { HldPage } from "./types";

export const foundationPages: HldPage[] = [
  {
    n: 3,
    slug: "networking-and-protocols",
    part: "foundations",
    title: "Networking, DNS, Protocols & Load Balancers",
    kicker: "sys0 Foundations: how requests reach your backend and choosing REST, gRPC, SSE, or WebSockets.",
    sourceRef: "sys0.in + Hello Interview Core",
    blocks: [
      {
        type: "p",
        text: "A request resolves via **DNS** (browser/OS/ISP/GeoDNS), completes **TLS**, hits an edge **CDN** or **Load Balancer**, and enters stateless application servers.",
      },
      {
        type: "table",
        caption: "Protocol Selection Matrix",
        headers: ["Protocol", "Mechanics", "Best Fit in HLD"],
        rows: [
          ["**REST (HTTP/1.1 or HTTP/2 JSON)**", "Request/response over TLS; human-readable JSON", "Public APIs, browser/mobile clients, cacheable CDN `GET`s"],
          ["**gRPC (HTTP/2 + Protobuf)**", "Multiplexed binary frames + strict `.proto` contract", "Internal microservice RPC (Go ↔ Go/Python), streaming, low latency"],
          ["**SSE (Server-Sent Events)**", "Unidirectional UTF-8 push stream over HTTP", "LLM token streaming, live feeds, notifications (auto-reconnects)"],
          ["**WebSockets**", "Full-duplex bidirectional TCP tunnel", "Chat (WhatsApp/Slack), live multiplayer cursors, orderbooks"],
          ["**WebRTC / UDP**", "Low-overhead datagrams; drops stale packets", "Voice/video calls, fast gaming state sync"],
        ],
      },
      {
        type: "h",
        text: "L4 vs L7 Load Balancers & Routing Algorithms",
      },
      {
        type: "ul",
        items: [
          "**L4 LB (TCP/UDP):** Routes by `(src IP/port, dst IP/port)` at millions of pkt/s without TLS termination; preserves long-lived WebSockets. *(Watch the gRPC HTTP/2 single-TCP-connection trap—use L7/Envoy or client-side LB!)*",
          "**L7 LB / API Gateway (Envoy, NGINX, ALB):** Terminates TLS, inspects path/headers, enforces JWT/mTLS auth, rate limits, and circuit breaking.",
          "**Algorithms:** Round Robin (uniform pods), Least Connections (variable query duration / streams), Consistent Hash (sticky cache locality).",
        ],
      },
    ],
  },
  {
    n: 4,
    slug: "scale-1-to-100k",
    part: "foundations",
    title: "Start Simple -> Cache, CDN & DB Replicas (1 to 100k Users)",
    kicker: "sys0 Modules 1–5: evolve from 1 single box ONLY when CPU, RAM, or read load genuinely breaks.",
    sourceRef: "sys0.in/path · Part 1 + Alex Xu Ch. 1",
    blocks: [
      {
        type: "img",
        src: "/images/hld/scale-zero-to-10m.jpg",
        alt: "Scale From 1 User to 10M Users architecture diagram",
        caption: "Anchor evolution: start on one server, then separate DB, add read replicas, stateless web pods, Redis, and CDN.",
      },
      {
        type: "ul",
        items: [
          "**1 → 1k users (1 Box):** App + Postgres on one machine. Zero network hops, fast deploys. **Breaks on:** CPU/RAM contention and Single Point of Failure.",
          "**5k → 50k users (Separate DB + Read Replicas + PgBouncer):** Put Postgres on its own host, add streaming Read Replicas for `80–90%` read traffic, and add PgBouncer in transaction mode.",
          "**50k → 100k+ users (L7 LB + Stateless Pods + Redis + CDN):** Move sessions out of server RAM into **Redis** so app pods auto-scale cleanly; move media/static bundles to **S3 + CDN**.",
        ],
      },
      {
        type: "figure",
        id: "cache-guards",
        caption: "The 4 Redis cache failure modes (Stampede, Penetration, Avalanche, Hot Key) and their production fixes.",
      },
      {
        type: "code",
        lang: "go",
        label: "Cache-Aside + singleflight + Jitter",
        caption: "Coalesce concurrent cache misses per pod and add TTL jitter to prevent avalanche.",
        code: `val, err, _ := sf.Do("item:"+id, func() (any, error) {
    if cached, ok := rdb.Get(ctx, "item:"+id); ok {
        return cached, nil
    }
    row, err := db.GetItem(ctx, id)
    if err != nil { return nil, err }
    _ = rdb.Set(ctx, "item:"+id, row, 10*time.Minute+time.Duration(rand.IntN(120))*time.Second)
    return row, nil
})`,
      },
    ],
  },
  {
    n: 5,
    slug: "scale-100k-to-10m",
    part: "foundations",
    title: "Background Jobs, Rate Limits, Partitioning & Multi-AZ (100k to 10M+)",
    kicker: "sys0 Modules 6–10: decouple slow side-effects, absorb traffic bursts, and survive AZ failures.",
    sourceRef: "sys0.in/path · Part 1 + Alex Xu Ch. 1",
    blocks: [
      {
        type: "figure",
        id: "scale-evolution",
        caption: "Full 100k–10M+ architecture: CDN + L7 Gateway + Rate Limiter -> Stateless APIs -> Redis -> Postgres Replicas + Kafka/Outbox Workers.",
      },
      {
        type: "ul",
        items: [
          "**Background Jobs & Load Leveling (Kafka / Queue):** Move emails, image resizing, and search indexing off the HTTP path. During 10x spikes, APIs enqueue in 2 ms while workers drain at a DB-safe concurrency rate.",
          "**Transactional Outbox:** Commit business row + `outbox` row in ONE Postgres ACID transaction -> worker relays to Kafka at-least-once -> idempotent consumers deduplicate by `event_id`.",
          "**Edge Rate Limiting:** Atomic Redis Lua Token Bucket (`429 + Retry-After`) + Circuit Breakers protect downstream DBs.",
          "**Breaking Storage & Write Ceilings:** 1) Split domains onto separate DB clusters, 2) `PARTITION BY RANGE (created_at)` inside Postgres, 3) Horizontal sharding by `tenant_id`/`user_id` only when primary write IOPS saturate.",
          "**Multi-AZ + Observability:** Stateless pods across 3 AZs, Postgres Primary + Sync Standby (Patroni failover), OpenTelemetry traces + RED metrics.",
        ],
      },
      {
        type: "figure",
        id: "outbox-payment",
        caption: "Idempotent checkout flow using single-DB ACID transaction + Transactional Outbox.",
      },
    ],
  },
];
