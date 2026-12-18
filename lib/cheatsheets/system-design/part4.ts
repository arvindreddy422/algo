import type { CheatSection } from "@/lib/cheatsheets/types";

export const systemDesignSectionsPart4: CheatSection[] = [
  {
    id: "capacity-math",
    title: "14 · Back-of-the-Envelope Numbers & Capacity Math",
    added: true,
    intro:
      "Memorize 6 latency/storage anchors so capacity math takes **under 3 minutes** in an interview and drives real design choices (e.g., whether data fits in single-node RAM or needs sharding).",
    quick: [
      ["Seconds per day", "86,400 (~10^5 -> 1M req/day ~= 12 QPS avg, ~35 QPS peak)"],
      ["Single PostgreSQL node (typical OLTP)", "~5k–15k reads/s, ~1k–3k writes/s before pooling/sharding"],
      ["Single Redis node (in-memory)", "~100k+ ops/s, sub-millisecond latency"],
      ["Kafka single partition throughput", "~10–50 MB/s (partition count = max consumer parallelism)"],
    ],
    groups: [
      {
        title: "Latency Numbers & Worked 10M DAU Estimation",
        snippets: [
          {
            title: "Worked capacity math: 10M DAU URL shortener / social feed",
            lang: "plaintext",
            added: true,
            desc: "Walk every number out loud: state assumptions, round cleanly to powers of 10, and translate into storage + RAM + instance counts.",
            code: `Assumptions:
  DAU              = 10,000,000 (10^7)
  Writes / user    = 2 / day     -> 2 * 10^7 writes/day
  Reads  / user    = 20 / day    -> 2 * 10^8 reads/day (10:1 read/write)
  Seconds / day    = 86,400 ~= 10^5

QPS:
  Write avg QPS    = 2*10^7 / 10^5 = 200 RPS     (Peak 3x = ~600 RPS)
  Read  avg QPS    = 2*10^8 / 10^5 = 2,000 RPS   (Peak 3x = ~6,000 RPS)

Storage (assume 500 bytes / record, 5 years):
  Daily growth     = 2*10^7 * 500 B = 10 GB/day
  5-year total     = 10 GB * 365 * 5 ~= 18.2 TB (single primary + replica works with partitioning)

Hot Cache (20% of daily reads cached = 80/20 rule):
  Hot working set  = 0.2 * 2*10^8 * 500 B ~= 20 GB RAM -> 1-2 Redis shards easily hold it`,
            note: "Peak QPS = **2x–3x average** (more for live sports/flash sales). Bandwidth = `Peak QPS * payload bytes`.",
          },
          {
            title: "Consistent hashing with virtual nodes (minimizing key movement)",
            lang: "plaintext",
            added: true,
            desc: "Naive `hash(key) % N` remaps almost every key when adding/removing a shard; consistent hashing moves only `K / N` keys.",
            code: `Hash Ring (0 .. 2^32 - 1):
  Each physical cache/shard node gets ~100-200 virtual nodes (vnodes) on the ring.
  vnode_hash = hash("node-A#0"), hash("node-A#1"), ...

Lookup(key):
  pos = hash(key)
  Walk clockwise (binary search sorted vnode positions) to first vnode >= pos.

Why vnodes matter:
  1. Prevents uneven shards when N is small (smooths variance from ~30% to <5%).
  2. Weighted vnodes let beefier instances take proportionally more keys.
  3. Rebalancing only affects keys between failed node's vnodes and predecessors.`,
          },
        ],
        tables: [
          {
            title: "Reference latency & availability tiers",
            added: true,
            columns: ["Operation / SLA", "Typical value", "Architecture takeaway"],
            rows: [
              ["L1 / L2 CPU cache / RAM", "~1 ns / ~100 ns", "Compute in-process first; avoid serialization on hot loops"],
              ["Redis (same AZ)", "0.3 – 1 ms", "Great for hot sessions, counters, rate limits, negative cache"],
              ["SSD random 4KB read / DB index", "100 us – 2 ms", "B-Tree index lookups fit well inside a 20 ms SLA budget"],
              ["Same-region Cross-AZ RPC", "0.5 – 2 ms", "Sync Raft/Paxos quorum writes stay fast within one region"],
              ["Cross-continent WAN RTT", "70 – 150 ms", "Never do sync DB writes across regions; push CDN & async geo-replication"],
              ["99.9% / 99.99% uptime", "8.76 h / 52.6 min/yr", "99.99% requires multi-AZ auto-failover + zero-downtime deploys"],
            ],
          },
        ],
      },
    ],
  },
  {
    id: "cache-failure-modes",
    title: "15 · Caching Failure Modes & Resiliency Patterns",
    added: true,
    intro:
      "Adding Redis solves steady-state read load—then creates four predictable production outages (**stampede**, **penetration**, **avalanche**, **hot keys**). Interviewers probe these specifically.",
    groups: [
      {
        title: "Cache Failure Modes & Protective Guards",
        snippets: [
          {
            title: "Cache stampede protection via singleflight + jittered TTL",
            lang: "go",
            added: true,
            desc: "When one viral key expires, 5,000 concurrent misses hammer Postgres simultaneously. Coalesce in-flight misses per process and add TTL jitter.",
            code: `// singleflight ensures only 1 goroutine hits Postgres per key per node on cache miss
val, err, _ := sfGroup.Do("feed:"+userID, func() (any, error) {
    if cached, ok := rdb.Get(ctx, "feed:"+userID); ok {
        return cached, nil
    }
    row, err := db.LoadFeed(ctx, userID)
    if err != nil {
        return nil, err
    }
    // Jitter (+-20%) avoids synchronized thundering-herd expiry across keys
    jitter := time.Duration(rand.IntN(120)) * time.Second
    _ = rdb.Set(ctx, "feed:"+userID, row, 10*time.Minute+jitter)
    return row, nil
})`,
            warn: "Never deploy uniform fixed TTLs across 1M keys loaded during a batch job—they will all expire at the exact same second (**cache avalanche**).",
          },
          {
            title: "Rate limiting & circuit breaking at the edge",
            lang: "plaintext",
            added: true,
            desc: "Protect downstream databases from retry storms and slow dependencies using **load shedding**, **exponential backoff + full jitter**, and **circuit breakers**.",
            code: `1. Token Bucket / Sliding Window (Redis Lua):
   Reject excess traffic with HTTP 429 + Retry-After before touching DB.

2. Circuit Breaker (Closed -> Open -> Half-Open):
   - Closed: normal calls; track rolling error/timeout window.
   - Open: downstream unhealthy (>50% errors) -> fail fast for 30s without queuing threads!
   - Half-Open: allow 1-5 probe requests; close on success, re-open on failure.

3. Retry Rules (don't cause a retry storm!):
   - Only retry idempotent calls (GET or POST with Idempotency-Key).
   - Cap total retries (e.g., max 2) with Full Jitter: sleep = rand(0, base * 2^attempt).
   - Never retry at every microservice layer (exponential amplification: 3^4 = 81x load!).`,
          },
        ],
        tables: [
          {
            title: "The 4 Redis failure modes and how to fix each",
            added: true,
            columns: ["Failure Mode", "Root Cause", "Mitigation"],
            rows: [
              ["**Cache Stampede** (Dogpile)", "One hot key expires and thousands of concurrent misses query DB simultaneously", "`singleflight` request coalescing, distributed mutex, or probabilistic early refresh"],
              ["**Cache Penetration**", "Queries for non-existent IDs bypass cache every time (attack or buggy client)", "Cache explicit `NULL` sentinel with short TTL (60s) or front with a **Bloom Filter**"],
              ["**Cache Avalanche**", "Massive key batch expires together or cache node restarts cold", "Add random **TTL jitter**, warm critical keys on startup, serve stale-while-revalidate"],
              ["**Hot Key**", "Single celebrity/viral key saturates one Redis shard CPU/NIC", "In-process **L1 cache** (short 2s TTL) or split key across `N` shards (`key#0..N-1`)"],
            ],
          },
        ],
      },
    ],
  },
  {
    id: "outbox-saga-messaging",
    title: "16 · Distributed Transactions, Outbox & Messaging",
    added: true,
    intro:
      "You cannot make an atomic transaction spanning PostgreSQL and Kafka directly. Learn **Transactional Outbox**, **Idempotent Consumers**, and **Saga** vs **2PC**.",
    groups: [
      {
        title: "Outbox Pattern & Kafka Ordering / Dedup",
        snippets: [
          {
            title: "Transactional Outbox + Idempotent Consumer in SQL",
            lang: "sql",
            added: true,
            desc: "Commit business state and the outbound event in **one local ACID transaction**, then tail `outbox_events` with CDC (Debezium) or a poller.",
            code: `BEGIN;
  UPDATE accounts SET balance = balance - 500 WHERE id = 42 AND balance >= 500;
  INSERT INTO outbox_events (id, aggregate_type, aggregate_id, event_type, payload)
  VALUES (gen_random_uuid(), 'account', '42', 'DebitSucceeded', '{"amount":500}');
COMMIT;

-- Consumer side (At-Least-Once delivery -> Effectively-Once side effects):
BEGIN;
  INSERT INTO processed_events (event_id) VALUES ($1) ON CONFLICT DO NOTHING;
  -- Only apply business mutation if ROW_COUNT = 1!
COMMIT;`,
            note: "Why not just publish to Kafka inside `BEGIN...COMMIT`? If Kafka succeeds and DB rolls back -> **phantom event**; if DB commits and Kafka publish crashes -> **lost event**.",
          },
          {
            title: "Kafka partitioning, ordering & consumer group traps",
            lang: "plaintext",
            added: true,
            desc: "Kafka guarantees strict FIFO order **within a single partition**, never across partitions of the same topic.",
            code: `Ordering Key:
  Partition = hash(key) % num_partitions
  - Payments/Orders: key = order_id or account_id -> all lifecycle events land in 1 partition.
  - Hot key skew: if 1 merchant gets 80% of traffic, salt key or split priority topic.

Delivery & Rebalancing:
  1. Consumer commits offset AFTER processing + DB commit (at-least-once).
  2. Never block the consumer poll loop with slow external HTTP calls -> triggers rebalance!
  3. Dead Letter Queue (DLQ): poison-pill malformed payloads go to DLQ after N retries
     so they don't stall the partition forever.`,
          },
        ],
        tables: [
          {
            title: "Saga vs Two-Phase Commit (2PC)",
            added: true,
            columns: ["Dimension", "2PC (Distributed Lock)", "Saga (Compensating Actions)"],
            rows: [
              ["Consistency", "Strong / atomic across participants", "Eventual consistency; intermediate states visible (semantic lock / status=`PENDING`)"],
              ["Availability / Latency", "Blocks holding locks if coordinator crashes", "High availability; non-blocking local transactions per service"],
              ["Failure Recovery", "Coordinator aborts all participants", "Run backward compensating transactions (`Refund`, `ReleaseInventory`)"],
              ["Best Fit", "Tightly coupled shards inside one DB cluster", "Microservices spanning payments, inventory, shipping, third-party APIs"],
            ],
          },
        ],
      },
    ],
  },
  {
    id: "architecture-walkthroughs",
    title: "17 · End-to-End Architecture Walkthroughs",
    added: true,
    intro:
      "Seven high-frequency interview prompts broken down into **API contract**, **storage & data model**, **scaling move**, and **critical failure edge cases**.",
    groups: [
      {
        title: "Core Classic Designs",
        snippets: [
          {
            title: "1. URL Shortener (TinyURL) — Base62 + Cache-Aside",
            lang: "plaintext",
            added: true,
            desc: "Tests ID generation, collision avoidance, read-heavy caching (~100:1), and 301 vs 302 semantics.",
            code: `API:
  POST /v1/urls { long_url, custom_alias?, expires_at? } -> 201 { short_url }
  GET  /{code} -> 302 Found (Location: long_url)   [302 hits server for analytics; 301 cached aggressively by browser]

ID Generation (avoid distributed lock on hot row):
  Option A: Pre-allocated ID ranges per app node from Zookeeper/DB (e.g., node1: 1M..2M) -> Base62(id) (7 chars = 62^7 = 3.5T URLs).
  Option B: Snowflake 64-bit ID -> Base62.

Storage & Scale (100M writes/mo, 10B reads/mo):
  Primary: Postgres / DynamoDB PK=short_code -> long_url, user_id, expires_at.
  Cache:   Redis short_code -> long_url (99% cache hit rate); Bloom filter prevents bad-code DB scans.
  Analytics: Push click events async to Kafka -> ClickHouse/S3; never write analytics synchronously on GET /{code}!`,
          },
          {
            title: "2. Distributed Rate Limiter — Redis + Atomic Lua Sliding/Token Bucket",
            lang: "plaintext",
            added: true,
            desc: "Tests atomicity (eliminating GET+SET race conditions), latency budget (<2ms), and fail-open vs fail-closed tradeoffs.",
            code: `Placement: API Gateway / Envoy sidecar (rate limit BEFORE auth/heavy app logic).

Why Lua in Redis (instead of GET then INCR/EXPIRE):
  Redis executes Lua scripts single-threadedly and atomically -> zero TOCTOU race!
  Keep state in Redis Hashes per key: rl:{user_id}:{route} -> { tokens, last_ts }.

Algorithms:
  - Fixed Window: cheap counter, allows 2x burst at boundary (:59 and :01).
  - Sliding Window Counter: weighted prev+curr minute buckets -> O(1) memory, accurate.
  - Token Bucket: supports controlled bursts + steady refill rate.

Edge Case:
  If Redis is unreachable: usually fail-OPEN for user traffic (log alert, fallback to local in-memory limiter)
  so a Redis hiccup doesn't cause a total outage (except strict anti-abuse endpoints like /login -> fail-CLOSED).`,
          },
          {
            title: "3. Social News Feed — Hybrid Fan-Out (Push + Pull)",
            lang: "plaintext",
            added: true,
            desc: "Tests the **Celebrity Problem** (Justin Bieber / 50M followers blowing up write fan-out queues).",
            code: `Write Path (Post created):
  1. Write post to Posts DB + media to S3/CDN.
  2. Look up author's follower count:
     - Normal user (<10k followers) -> **Fan-out on Write (Push)**:
       Kafka worker appends post_id to each follower's Redis timeline list (capped at latest 500 IDs).
     - Celebrity (>=10k followers) -> **Skip write fan-out**! Mark post in author's RecentPosts cache.

Read Path (GET /feed?cursor=...):
  1. Read top K post_ids from user's precomputed Redis timeline.
  2. Fetch recent posts from any celebrities the user follows (**Fan-out on Read / Pull**).
  3. Merge + rank (k-way merge by timestamp/ML score), hydrate post metadata in batch, return cursor.`,
          },
          {
            title: "4. Real-Time Chat (WhatsApp / Slack) — WebSockets + Sticky Sessions + Storage",
            lang: "plaintext",
            added: true,
            desc: "Tests stateful connections, cross-server routing, ordered message IDs, and write-heavy wide-column storage.",
            code: `Connections & Routing:
  Client -> L4/L7 LB -> Chat Gateway (holds stateful WebSocket connection).
  Redis Presence/Session Map: user_id -> { gateway_host, last_seen, status }.
  User A sends msg to User B:
    Gateway-1 persists msg -> checks Redis for B's gateway -> forwards over internal gRPC/Redis PubSub to Gateway-2 -> pushes to B.
    If B is offline -> enqueue APNs/FCM push notification!

Storage & Ordering:
  Wide-column store (Cassandra / ScyllaDB): PK=(channel_id, bucket_month), Clustering Key=message_id (Snowflake/UUIDv7 DESC).
  Partition bucketing prevents unbounded single-channel partitions after years of chat.
  Sequence guarantee: server-assigned Snowflake ID or per-chat monotonic counter; client tracks last_ack_id for gap-free sync.`,
          },
        ],
      },
      {
        title: "Backend & Production Case Studies",
        snippets: [
          {
            title: "5. Multi-Channel Notification System (Email / SMS / Push)",
            lang: "plaintext",
            added: true,
            desc: "Tests priority isolation, third-party vendor failover, user opt-outs, and strict idempotency (no double OTPs).",
            code: `Flow:
  Caller -> Notification API (checks user preferences/DND + rate cap + Idempotency-Key in Redis)
         -> Priority Kafka Topics:
              * notifications.critical (OTPs, fraud alerts -> dedicated fast workers)
              * notifications.transactional (receipts, shipping)
              * notifications.bulk (marketing -> rate-throttled)
         -> Channel Workers (SES/SendGrid, Twilio, FCM/APNs).

Resilience:
  - Vendor circuit breaker: auto-failover Twilio -> Vonage if 5xx spikes.
  - Exponential retry queue -> DLQ + webhook callback / audit log table.
  - Template rendering separated from ingestion so slow HTML renders stay off critical path.`,
          },
          {
            title: "6. E-Commerce Inventory & Flash Checkout — Preventing Overselling",
            lang: "plaintext",
            added: true,
            desc: "Tests concurrency correctness under high contention, idempotency keys on payments, and orphan reservation cleanup.",
            code: `Preventing Overselling:
  Option A (DB Row Lock / Optimistic):
    UPDATE inventory SET available = available - $qty, reserved = reserved + $qty
    WHERE sku_id = $1 AND available >= $qty;   -- atomic single SQL check+update!
  Option B (High-contention flash drop): Redis DECRBY Lua script confirms stock reservation with 10m TTL -> async DB sync.

Checkout State Machine:
  1. Reserve inventory (status = RESERVED, expires_at = now + 10 min).
  2. Client submits Payment with UUID Idempotency-Key -> Stripe charge (retry-safe!).
  3. On payment webhook/success -> transition order PAID & commit reserved inventory; on fail/expiry -> release stock via Saga/reaper job.`,
          },
          {
            title: "7. Typeahead Autocomplete — Prefix Trie + Sharded Top-K Read Cache",
            lang: "plaintext",
            added: true,
            desc: "Tests <50ms keystroke latency, client debouncing, and separating offline weight aggregation from hot reads.",
            code: `Read Path (<30 ms):
  Client debounces (150ms) -> GET /suggest?q=sys
  Normalize lowercase + strip whitespace -> lookup CDN/Redis precomputed Top-10 list for prefix "sys".
  Every node in an in-memory Trie caches top-10 weighted completions -> lookup is O(prefix_len) = O(1)!

Write / Aggregation Path (Async — never mutate live Trie on every search!):
  Search queries logged to Kafka -> Flink/Spark aggregates daily + exponential-decay frequency weights
  -> Periodic Trie builder snapshots new Trie to S3 -> Trie read servers hot-swap pointer atomically.`,
          },
        ],
      },
    ],
  },
];
