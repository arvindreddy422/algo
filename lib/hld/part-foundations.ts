import type { HldPage } from "./types";

export const foundationPages: HldPage[] = [
  {
    n: 1,
    slug: "networking-and-protocols",
    part: "foundations",
    title: "Networking, DNS, Protocols & Load Balancers",
    kicker: "How bytes cross the internet to your backend—and which edge box belongs in front of your services.",
    sourceRef: "Alex Xu Vol 1 · Ch. 1 + Hello Interview Core",
    blocks: [
      {
        type: "p",
        text: "Every system design starts before your application code ever runs. A user resolves a hostname via **DNS** (cached by TTL at browser, OS, ISP, and GeoDNS), establishes **TLS**, hits an edge **CDN** or **Load Balancer**, and speaks HTTP/1.1, HTTP/2, gRPC, WebSockets, or SSE to stateless backend instances.",
      },
      {
        type: "table",
        caption: "Transport & Application Protocol Decision Table",
        headers: ["Protocol", "How It Works", "When to Pick in HLD"],
        rows: [
          ["**REST (HTTP/1.1 or HTTP/2 JSON)**", "Request/response over TCP/TLS; human-readable JSON payloads", "Public APIs, mobile/browser clients, cacheable `GET` endpoints behind CDNs"],
          ["**gRPC (HTTP/2 + Protobuf)**", "Multiplexed binary frames on one TCP connection + strict `.proto` schema", "Internal microservice-to-microservice RPC (Go ↔ Python/Java), low latency, streaming"],
          ["**WebSockets**", "Full-duplex persistent bidirectional TCP tunnel after HTTP Upgrade", "Real-time chat (WhatsApp/Slack), multiplayer collaboration, live trading books"],
          ["**SSE (Server-Sent Events)**", "Unidirectional UTF-8 push stream over plain HTTP with auto-reconnect", "Live scoreboards, notification feeds, LLM token streaming (simpler than WS when client only listens)"],
          ["**WebRTC / UDP**", "Peer-to-peer or low-overhead datagrams (drops stale frames vs TCP stall)", "Video/audio calling, live gaming state sync where latest packet beats retransmit"],
        ],
      },
      {
        type: "h",
        text: "L4 vs L7 Load Balancers & API Gateways",
      },
      {
        type: "ul",
        items: [
          "**L4 Load Balancer (TCP/UDP)**: Routes by `(src IP/port, dst IP/port)` without decrypting TLS or reading HTTP headers. Ultra-fast (`millions of packets/sec`), preserves long-lived **WebSocket** connections cleanly.",
          "**L7 Load Balancer / API Gateway (Envoy, NGINX, ALB)**: Terminates TLS, inspects path/headers/cookies, routes `/api/orders` vs `/api/feed`, enforces JWT auth, rate limits, circuit breaking, and retries.",
          "**Algorithms**: **Round Robin** (uniform stateless pods), **Least Connections** (variable query latency / long streams), **Consistent Hashing on Key** (cache-locality / stateful chat gateways).",
        ],
      },
      {
        type: "callout",
        tone: "say",
        title: "Interview habit (Hello Interview rule)",
        text: "Never say \"I put a Load Balancer here\" without naming **what algorithm it uses** and **why it isn't a single point of failure** (active-passive or active-active DNS pair across Availability Zones).",
      },
    ],
  },
  {
    n: 2,
    slug: "numbers-and-estimation",
    part: "foundations",
    title: "Back-of-the-Envelope Math & Latency Numbers",
    kicker: "Alex Xu Vol 1 Ch. 2: memorize 7 numbers so capacity math takes 3 minutes and justifies your storage choice.",
    sourceRef: "Alex Xu Vol 1 · Ch. 2",
    blocks: [
      {
        type: "p",
        text: "Back-of-the-envelope math is NOT about exact arithmetic—interviewers test whether you can round to clean powers of 10 in real time and spot whether your working set fits on **one PostgreSQL primary** (`~10 GB`), **one Redis cluster** (`~20 GB`), or requires **object storage / sharding** (`100 TB+`).",
      },
      {
        type: "table",
        caption: "Latency Numbers Every Backend Engineer Must Memorize",
        headers: ["Operation", "Approximate Latency", "System Design Takeaway"],
        rows: [
          ["L1 / L2 CPU cache / Main RAM read", "`~1 ns` / `~100 ns`", "Keep hot rate-limit counters or L1 metadata in-process when safe"],
          ["Redis in-memory get (same AZ)", "`0.3 – 1 ms`", "You can make 5–10 sequential Redis/cache hops inside a 20 ms SLA"],
          ["PostgreSQL indexed B-tree read (cached)", "`0.5 – 2 ms`", "Fits inside a 50 ms API budget; unindexed table scans do NOT"],
          ["SSD random 4 KB read vs HDD seek", "`~100 us` vs `~10 ms`", "NVMe/SSD makes random indexed reads viable; avoid spinning-disk seek myths"],
          ["Same-region Cross-AZ RPC", "`0.5 – 2 ms`", "Synchronous Raft/standby replication inside 1 region costs ~1–2 ms"],
          ["Cross-continent WAN RTT", "`70 – 150 ms`", "Never put synchronous cross-continent DB calls in checkout; push CDNs & async geo-replication"],
        ],
      },
      {
        type: "h",
        text: "Powers of 10, Seconds-Per-Day & Single-Node Ceilings",
      },
      {
        type: "code",
        lang: "plaintext",
        label: "Mental Anchors",
        code: `Time & Scale Shortcuts:
  1 day               = 86,400 sec ~= 10^5 sec
  1M req/day          ~= 12 RPS avg  (Peak 3x = ~35 RPS)
  10M req/day         ~= 100 RPS avg (Peak 3x = ~300 RPS)
  100M req/day        ~= 1,000 RPS avg (Peak 3x = ~3,000 RPS)

Storage Units:
  1 KB = 10^3 B | 1 MB = 10^6 B | 1 GB = 10^9 B | 1 TB = 10^12 B | 1 PB = 10^15 B

Single-Node Practical Ceilings (State Clearly in Interviews!):
  - Stateless Go/App Pod: ~2k–10k RPS (network/JSON bound)
  - Single PostgreSQL OLTP Primary: ~5k–15k reads/s, ~1k–3k writes/s (pooled)
  - Single Redis Node: ~100k ops/s, limited by single-core CPU & RAM (~25–64 GB)
  - Single Kafka Partition: ~10–50 MB/s ordered append`,
      },
      {
        type: "callout",
        tone: "trap",
        title: "Don't multiply blindly without using the number",
        text: "Once you calculate `Write Peak = 600 QPS` and `5-year storage = 18 TB`, explicitly say: *\"600 writes/sec fits easily on one PostgreSQL primary, and 18 TB fits comfortably with monthly range partitioning + S3 media offloading—so we don't shard yet.\"*",
      },
    ],
  },
  {
    n: 3,
    slug: "caching-and-cdn",
    part: "foundations",
    title: "CDN, Caching Policies & 4 Cache Failure Modes",
    kicker: "Read load drops 90% with Redis and CDNs—then stampede, penetration, avalanche, and hot keys show up.",
    sourceRef: "Alex Xu Vol 1 + ByteByteGo Caching",
    blocks: [
      {
        type: "p",
        text: "**CDN (Cloudflare, CloudFront)** caches static assets, images, HLS video chunks, and public cacheable GET responses at edge PoPs near users—cutting WAN RTT from ~100 ms to ~10 ms and shielding your origin. Inside your region, **Redis** accelerates hot metadata, feeds, sessions, and rate-limit counters.",
      },
      {
        type: "figure",
        id: "cache-guards",
        caption: "The four production Redis failure modes and the standard defense for each.",
      },
      {
        type: "table",
        caption: "Write & Read Caching Topologies",
        headers: ["Pattern", "Read & Write Flow", "Best Fit & Gotcha"],
        rows: [
          ["**Cache-Aside (Lazy Load)**", "App checks Redis -> on miss queries Postgres -> writes Redis. On DB write, **delete** Redis key.", "Default choice. Watch stale race if slow reader writes old DB value back after invalidation."],
          ["**Read-Through / Write-Through**", "App talks to cache layer which synchronously loads/writes DB.", "Zero stale read-after-write inside region, but adds write latency & depends on cache uptime."],
          ["**Write-Behind (Write-Back)**", "App writes Redis and returns fast; async worker flushes batches to DB.", "Only for tolerably lossy counters (like video views); crash before flush loses writes."],
        ],
      },
      {
        type: "code",
        lang: "go",
        label: "Stampede + Jitter",
        caption: "Coalesce concurrent cache misses per instance with `singleflight` and add random TTL jitter.",
        code: `val, err, _ := sf.Do("item:"+id, func() (any, error) {
    if cached, ok := rdb.Get(ctx, "item:"+id); ok {
        return cached, nil
    }
    row, err := db.GetItem(ctx, id)
    if err != nil {
        return nil, err
    }
    jitter := time.Duration(rand.IntN(120)) * time.Second
    _ = rdb.Set(ctx, "item:"+id, row, 10*time.Minute+jitter)
    return row, nil
})`,
      },
    ],
  },
  {
    n: 4,
    slug: "data-partitioning-queues",
    part: "foundations",
    title: "Consistent Hashing, Sharding, Kafka & Outbox",
    kicker: "Vol 1 Ch. 5 + Event-driven durability: splitting state safely without losing events between Postgres and Kafka.",
    sourceRef: "Alex Xu Vol 1 Ch. 5 + DDIA",
    blocks: [
      {
        type: "p",
        text: "When a cache fleet or sharded data store scales from `N` to `N+1` servers, `hash(key) % N` remaps almost every key (`~90%` cache miss storm!). **Consistent Hashing with virtual nodes** limits key movement to `K / N` keys.",
      },
      {
        type: "figure",
        id: "consistent-ring",
        caption: "Consistent hashing ring with 100–200 virtual nodes per physical server smooths variance cleanly.",
      },
      {
        type: "h",
        text: "PostgreSQL Scaling + Event Bus Reliability",
      },
      {
        type: "ul",
        items: [
          "**Read Replicas**: Asynchronous WAL streaming handles read-heavy workloads (`10:1` or `100:1`). Guard against **replication lag** (read-your-writes) by routing the user's immediate reads after a write to primary or checking replica WAL LSN.",
          "**Partitioning vs Sharding**: Partitioning (`PARTITION BY RANGE (created_at)`) splits one big table inside one Postgres instance so hot B-trees fit in RAM and old data drops cleanly. Sharding distributes writes across multiple independent primaries by `tenant_id` / `user_id`—sacrificing cross-shard joins and foreign keys.",
          "**Kafka + Transactional Outbox**: Never do a naked dual-write (`COMMIT` to Postgres then HTTP/Kafka publish). Insert business state + an `outbox_events` row in the **same Postgres ACID transaction**, relay to Kafka at-least-once, and make consumers **idempotent** via `processed_events(event_id)` deduplication.",
        ],
      },
      {
        type: "figure",
        id: "outbox-payment",
        caption: "Idempotent checkout using single-DB ACID transaction + Transactional Outbox + PSP reconciliation.",
      },
    ],
  },
];
