import type { CheatSection } from "@/lib/cheatsheets/types";

export const systemDesignSectionsPart2: CheatSection[] = [
  {
    id: "week-5-load-balancing",
    title: "06 \u00b7 Week 5: Load Balancing & Scaling",
    intro: "Month 2 core. Spread traffic, grow capacity, and survive a dead node without rewriting the product.",
    groups: [
      {
        title: "Scale & balance",
        snippets: [
          {
            title: "Vertical vs horizontal",
            code: `Vertical (scale up)   — bigger machine. Simple. Ceiling + single failure domain.
Horizontal (scale out) — more machines. Needs stateless app or shared state strategy.
Say the limit of vertical before you propose a fleet.`,
            lang: "plaintext",
          },
          {
            title: "L4 vs L7",
            code: `L4 (transport) — IP + port. Fast, dumb. TCP/UDP pass-through.
L7 (application) — HTTP path, host, headers. Content-aware routing, canary, auth edges.
Many designs: DNS or L4 at the edge, L7 for service routing.`,
            lang: "plaintext",
          },
          {
            title: "DNS-based load balancing",
            code: `Multiple A/AAAA records or geo DNS.
Pros: simple, edge-close. Cons: TTL sticky clients, coarse health, no instant drain.
Often pairs with an LB VIP that actually health-checks.`,
            lang: "plaintext",
          },
          {
            title: "Health checks & failover",
            code: `Active probe (HTTP /tcp) → remove bad backends.
Passive — error rate / latency opens circuit.
Failover: standby VIP, multi-AZ, or DNS cutover. Practice saying what users see during the cut.`,
            lang: "plaintext",
          },
          {
            title: "Consistent hashing",
            code: `Map keys to a ring of nodes. Add/remove a node → only ~1/N keys move.
Used for caches, shards, sticky sessions without a central map.
Virtual nodes smooth hot spots.`,
            lang: "plaintext",
          },
        ],
        tables: [
          {
            title: "Common LB algorithms",
            columns: ["Algorithm", "Use when"],
            rows: [
              ["Round robin", "Similar backends, short requests"],
              ["Least connections", "Long-lived or uneven work"],
              ["IP / URL hash", "Affinity without shared session store"],
              ["Weighted", "Mixed instance sizes"],
            ],
          },
        ],
      },
    ],
  },
  {
    id: "week-6-caching",
    title: "07 \u00b7 Week 6: Caching Systems",
    intro: "Cut read latency and database load. Always name where the cache sits and what happens on a miss or a stale write.",
    groups: [
      {
        title: "Cache playbook",
        snippets: [
          {
            title: "Importance of caching",
            code: `Hot keys dominate traffic. Memory is faster than disk and cheaper than another DB replica for pure reads.
Trade-off: freshness vs hit rate. State the TTL and the invalidation story in the interview.`,
            lang: "plaintext",
          },
          {
            title: "Redis & Memcached",
            code: `Memcached — simple distributed KV, multi-threaded, ephemeral.
Redis     — structures (lists, sets, sorted sets, streams), persistence options, pub/sub, single-thread command model.
Pick Redis when you need more than get/set; Memcached when you want a dumb fast slab.`,
            lang: "plaintext",
          },
          {
            title: "Eviction policies",
            code: `LRU  — kick least recently used (default intuition for hot working sets)
LFU  — kick least frequently used (stable popularity)
FIFO — kick oldest insert (simple, often worse)
Also: TTL expiry, and explicit delete on write.`,
            lang: "plaintext",
          },
          {
            title: "Write strategies",
            code: `Cache-aside   — app reads cache; miss → DB → fill cache. App owns invalidation.
Write-through — write cache and DB together; reads always see cache.
Write-back    — write cache first, flush DB later; fast writes, risk on crash.
Write-around  — write DB, skip cache; good for write-heavy rarely-reread data.`,
            lang: "plaintext",
          },
        ],
        tables: [
          {
            title: "Placement",
            columns: ["Layer", "Example"],
            rows: [
              ["Client / browser", "HTTP cache headers"],
              ["CDN", "Static & edge-cached APIs"],
              ["App / local", "Process memory, memoization"],
              ["Distributed", "Redis / Memcached cluster"],
              ["DB buffer", "Engine page cache (you do not design it, but it exists)"],
            ],
          },
        ],
      },
    ],
  },
  {
    id: "week-7-databases",
    title: "08 \u00b7 Week 7: Databases Deep Dive",
    intro: "Scale data with sharding and replicas, then say which consistency you are buying.",
    groups: [
      {
        title: "Distribution",
        snippets: [
          {
            title: "Sharding & partitioning",
            code: `Split data by key (user_id, tenant, hash).
Horizontal partition = shard. Vertical = split columns/tables by access.
Hot shard is the failure mode — pick a high-cardinality key or salt.`,
            lang: "plaintext",
          },
          {
            title: "Replication models",
            code: `Single-leader (primary + replicas) — simple writes, replica lag on reads.
Multi-leader — write in more than one region; conflict resolution required.
Leaderless (quorum) — R + W > N style; tune for latency vs consistency.`,
            lang: "plaintext",
          },
          {
            title: "Read / write replicas",
            code: `Writes → primary. Reads → replicas for scale.
Call out replication lag: "read-your-writes" may need primary or session stickiness.`,
            lang: "plaintext",
          },
          {
            title: "CAP theorem & trade-offs",
            code: `On a partition you choose Consistency or Availability (Partition tolerance is given on the network).
CP — refuse some requests to stay correct.
AP — keep serving, reconcile later.
Name the user-visible behavior, not just the letters.`,
            lang: "plaintext",
          },
        ],
        tables: [
          {
            title: "Consistency models",
            columns: ["Model", "Promise", "Typical use"],
            rows: [
              ["Strong", "Everyone sees the latest committed write", "Payments, inventory decrement"],
              ["Eventual", "Replicas converge if writes stop", "Feeds, counts, social graphs"],
            ],
          },
        ],
      },
    ],
  },
  {
    id: "week-8-queues",
    title: "09 \u00b7 Week 8: Queues & Messaging",
    intro: "Decouple producers from consumers. Absorb spikes. Make slow work async without losing the guarantee you need.",
    groups: [
      {
        title: "Messaging",
        snippets: [
          {
            title: "Message brokers (Kafka, RabbitMQ)",
            code: `RabbitMQ — classic queues, flexible routing, per-message ack.
Kafka    — durable log, partitions, consumer groups, replay; throughput + ordering per partition.
Say the access pattern: work queue vs event log.`,
            lang: "plaintext",
          },
          {
            title: "Sync vs async",
            code: `Sync  — caller waits; simpler correctness; ties latency to the slowest dependency.
Async — enqueue and return; higher throughput; need idempotency and visibility into lag.`,
            lang: "plaintext",
          },
          {
            title: "Pub/Sub model",
            code: `Publish once → many subscribers.
Fan-out notifications, event-driven microservices, CDC-style pipelines.
Contrast with point-to-point competing consumers on one queue.`,
            lang: "plaintext",
          },
          {
            title: "Delivery guarantees & ordering",
            code: `At-most-once  — may drop; simplest.
At-least-once — may duplicate; make handlers idempotent (default interview answer).
Exactly-once — end-to-end is hard; usually "effectively once" with idempotent sinks.
Ordering     — per partition / per key, not global, unless you serialize.`,
            lang: "plaintext",
          },
          {
            title: "Dead letter queues & retries",
            code: `Retry with backoff + jitter on transient errors.
After N failures → DLQ for inspection; do not block the main queue forever.
Alert on DLQ depth.`,
            lang: "plaintext",
          },
        ],
      },
    ],
  },
];
