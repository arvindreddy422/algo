import type { HldPage } from "./types";

export const vol1Pages: HldPage[] = [
  {
    n: 9,
    slug: "design-rate-limiter",
    part: "vol1-classics",
    title: "Design a Distributed Rate Limiter",
    kicker: "Protect gateways from abuse and retry storms in <2 ms using atomic Redis Lua state.",
    sourceRef: "Alex Xu Vol 1 · Ch. 4 + ByteByteGo",
    blocks: [
      {
        type: "problem",
        scale: "100M requests/day (~1.2k RPS avg, ~5k+ peak), <2 ms overhead",
        roles: "SDE-1 · SDE-2 · Startups · Go/Python Backend",
        requirements: [
          "Throttle per `user_id`, `IP`, or `API key` by configurable rules (e.g., 10 req/sec, 100 req/min).",
          "Low latency (<2 ms overhead), distributed across stateless gateway pods, and return HTTP `429` + `X-RateLimit-*` / `Retry-After` headers.",
        ],
        thinkFirst: [
          "Where does the limiter sit (client, app middleware, or API Gateway)?",
          "Compare Token Bucket, Leaking Bucket, Fixed Window, Sliding Window Log, and Sliding Window Counter.",
          "Why does a naive `GET` -> `INCR` -> `EXPIRE` fail under concurrency?",
          "Should your limiter **fail open** or **fail closed** if Redis dies?",
        ],
        math: `Traffic: 100M req/day -> ~1,200 RPS avg, ~5,000 RPS peak
State per active key: { tokens: float64, last_ts: int64 } ~= 64 bytes
10M active users/hour -> 10^7 * 64 B ~= 640 MB -> comfortably fits in 1–2 Redis shards!`,
        apiAndSchema: `HTTP 429 Too Many Requests
Headers:
  X-RateLimit-Remaining: 0
  X-RateLimit-Limit: 100
  Retry-After: 4

-- Atomic Redis Lua Token Bucket (single-threaded execution = zero race condition):
-- KEYS[1] = "rl:" .. key
-- ARGV    = [rate_per_sec, burst_cap, now_ms, requested_tokens]
-- HGETALL -> refill = min(burst, tokens + (now - last_ts) * rate)
-- if refill >= 1 -> HSET tokens=refill-1, last_ts=now; EXPIRE; return {1, remaining}
-- else return {0, retry_after_ms}`,
        deepDives: [
          {
            title: "Why Redis + Atomic Lua beats in-memory app maps & GET/SET",
            why: "In-memory rate limits fail behind round-robin load balancers unless you pin sticky sessions. Calling `GET` then `SET` from Go/Python creates a TOCTOU race where 50 simultaneous requests all read `count = 9` and slip past limit `10`. Redis executes a Lua script atomically without interleaving.",
          },
          {
            title: "Token Bucket vs Sliding Window Counter",
            why: "**Fixed Window** allows 2x bursts across boundary edges (`:59` and `:01`). **Sliding Window Log** stores every timestamp in a Redis Sorted Set (`ZSET`), blowing RAM at high QPS. **Token Bucket** or **Sliding Window Counter** keeps `O(1)` memory per user while enforcing accurate average + controlled burst limits.",
          },
          {
            title: "Fail-Open vs Fail-Closed & Rule Sync",
            why: "Cache dynamic rules in each gateway pod's local memory (reloaded via config watcher every 30s). If Redis times out (>5 ms), **fail OPEN** for regular browsing endpoints (falling back to a tiny in-process safety limiter) so a Redis hiccup never causes a total outage—while failing **CLOSED** on sensitive brute-force targets like `/login` or `/otp`.",
          },
        ],
        tradeoffs: [
          "Cross-region rate limits add ~70–150 ms WAN RTT if synchronized globally; route users geo-locally or tolerate eventual synchronization across regions.",
          "At >200k RPS on one hot key, even single-shard Redis CPU saturates—shard Redis by key hash and enforce emergency local token buckets on gateway pods.",
        ],
      },
    ],
  },
  {
    n: 10,
    slug: "design-kv-store",
    part: "vol1-classics",
    title: "Design Consistent Hashing & a Distributed Key-Value Store",
    kicker: "Partition keys across servers without reshuffling everything, and tune Quorum N/W/R consistency.",
    sourceRef: "Alex Xu Vol 1 · Ch. 5–6",
    blocks: [
      {
        type: "problem",
        scale: "100 TB total KV data, 500k ops/sec, multi-node fault-tolerant cluster",
        roles: "SDE-2 · Infrastructure · Core Systems",
        requirements: [
          "`put(key, value)` and `get(key)` with high availability and automatic horizontal scaling.",
          "Tunable tradeoff between strong read-after-write consistency and low-latency availability during partitions.",
        ],
        thinkFirst: [
          "Why does `hash(key) % N` fail when adding or dropping a node?",
          "Walk clockwise on a Consistent Hashing Ring with virtual nodes.",
          "How do `N`, `W`, and `R` (`W + R > N`) prevent stale reads, and what happens if two clients write concurrently?",
        ],
        figure: {
          id: "consistent-ring",
          caption: "Consistent hashing with 100–200 virtual nodes limits resize churn to K/N keys.",
        },
        math: `100 TB data, replication factor N = 3 -> 300 TB raw storage
At 4 TB NVMe per node -> 75+ storage nodes
Routing metadata fits cleanly in <10 MB per coordinator node via gossip protocol`,
        apiAndSchema: `put(key, context_vector_clock, value)
get(key) -> [(value_1, vector_clock_1), ...]

Quorum rule (e.g. N = 3 replicas):
  Strong consistency overlap: W = 2, R = 2  (W + R = 4 > 3)
  Fast read optimization:     W = 3, R = 1
  Fast write optimization:    W = 1, R = 3`,
        deepDives: [
          {
            title: "Data Partitioning + Coordinator Routing",
            why: "Hash each key onto `[0, 2^32 - 1)` using Murmur3/SHA-1. Replicate onto the first `N` distinct physical servers encountered walking clockwise (`preferring nodes across different racks/AZs`). Virtual nodes prevent one physical server from owning a 40% skewed arc.",
          },
          {
            title: "Handling Failures: Hinted Handoff & Anti-Entropy Merkle Trees",
            why: "During a temporary node outage, another node holds the write with a **hint** (`Hinted Handoff`) and ships it back once the node recovers. For long outages, replicas compare **Merkle Trees** of hash ranges so only differing sub-ranges stream over the network.",
          },
          {
            title: "Conflict Resolution: Vector Clocks vs LWW",
            why: "Wall-clock Last-Write-Wins (LWW) silently drops writes under NTP clock skew. **Vector Clocks** (`[(node_id, counter)]`) detect true causal ancestry vs concurrent siblings so conflicts can either merge cleanly (like shopping carts) or surface safely.",
          },
        ],
        tradeoffs: [
          "Even `W + R > N` with vector clocks does not guarantee strict linearizability if sloppy quorums write to stand-in nodes during partitions.",
          "Client/coordinator sibling reconciliation adds complexity compared to a single-leader PostgreSQL shard when you only need strong single-leader ACID.",
        ],
      },
    ],
  },
  {
    n: 11,
    slug: "design-unique-id",
    part: "vol1-classics",
    title: "Design a Distributed Unique ID Generator (Snowflake & UUIDv7)",
    kicker: "Mint 1M+ 64-bit roughly time-sorted unique IDs per second across servers without DB round-trips.",
    sourceRef: "Alex Xu Vol 1 · Ch. 7 + Hello Interview",
    blocks: [
      {
        type: "problem",
        scale: ">100k IDs/sec globally, 64-bit sortable integers, zero central bottleneck",
        roles: "SDE-1 · SDE-2 · Backend",
        requirements: [
          "Globally unique 64-bit numeric IDs (`BIGINT` in PostgreSQL).",
          "Roughly ordered by creation time (append-friendly for B-trees!) without requiring a network hop per ID.",
        ],
        thinkFirst: [
          "Why do PostgreSQL `BIGSERIAL` / DB ticket servers become bottlenecks or cross-region traps, and why does `UUIDv4` fragment B-trees?",
          "Sketch Twitter Snowflake's 64-bit layout (`sign | timestamp | datacenter | machine | sequence`).",
          "What happens if NTP jumps a server's clock backwards by 5 milliseconds?",
        ],
        math: `Twitter Snowflake 64-bit structure:
  1  bit  : sign (always 0 -> positive BIGINT)
  41 bits : milliseconds since custom epoch (~69 years: 2^41 / 86400000 / 365)
  5  bits : datacenter ID (32 regions)
  5  bits : worker/machine ID (32 workers/region = 1,024 total nodes)
  12 bits : per-ms sequence counter (4,096 IDs/ms/node = 4.096M IDs/sec/node!)`,
        apiAndSchema: `Internal Library / Sidecar:
  next_id() -> uint64

PostgreSQL storage benefit:
  id BIGINT PRIMARY KEY   -- 8 bytes, strictly time-ordered -> rightmost B-tree appends!`,
        deepDives: [
          {
            title: "Why Snowflake / UUIDv7 beats UUIDv4 in PostgreSQL",
            why: "A random `UUIDv4` (`16 bytes`) inserts into arbitrary B-tree leaf pages across the entire index, trashing `shared_buffers` cache locality and multiplying page splits. 64-bit Snowflake IDs (or 128-bit **UUIDv7**, time-ordered prefix) append sequentially at the rightmost B-tree leaf.",
          },
          {
            title: "NTP Clock Skew Protection",
            why: "If NTP steps system time backwards, a node could mint duplicate IDs! Defend by tracking `last_ts`: if `now < last_ts` within small tolerance (`<=5 ms`), sleep until `last_ts` catches up (or increment logical sequence / refuse requests and alert if drift is huge).",
          },
        ],
        tradeoffs: [
          "Snowflake IDs reveal rough creation timestamp and approximate order throughput (don't expose raw internal sequences if business metrics must stay hidden—encode/encrypt or pair with public slug).",
          "Requires managing unique `(datacenter_id, worker_id)` assignment (via Kubernetes StatefulSet ordinal, ZooKeeper/etcd lease).",
        ],
      },
    ],
  },
  {
    n: 12,
    slug: "design-url-shortener",
    part: "vol1-classics",
    title: "Design a URL Shortener (TinyURL)",
    kicker: "Read-heavy 100:1 redirection at <10 ms latency with collision-free Base62 codes.",
    sourceRef: "Alex Xu Vol 1 · Ch. 8 + Hello Interview",
    blocks: [
      {
        type: "problem",
        scale: "100M new URLs/month (~40 RPS write, ~4,000 RPS read, 100:1 read/write)",
        roles: "SDE-1 · SDE-2 · Startups",
        requirements: [
          "`POST /api/v1/urls` shortens a long URL (optional custom alias & expiration) -> returns `https://sho.rt/abc12XY`.",
          "`GET /{short_code}` redirects to the original URL with <10 ms p99.",
        ],
        thinkFirst: [
          "Choose HTTP `301 Moved Permanently` vs `302 Found` / `307` and explain why.",
          "Pick Base62 encoding length (`62^7`) and compare Hash + collision retry vs Distributed Counter / Pre-allocated ID ranges.",
          "Prevent bad bots requesting non-existent codes from bypassing Redis into Postgres.",
        ],
        math: `Writes: 100M / (30 * 86,400) ~= 40 RPS avg (~120 RPS peak)
Reads (100:1): ~4,000 RPS avg (~12,000 RPS peak)
Storage (10 years): 100M * 12 * 10 = 12B URLs * 500 B ~= 6 TB
Short code length: 62^7 = 3.52 TRILLION codes -> 7 chars covers 100+ years easily!
Hot 20% daily reads cache: ~100M * 0.2 * 500 B ~= 10 GB Redis RAM`,
        apiAndSchema: `POST /api/v1/urls { "long_url": "...", "custom_alias?": "promo", "expires_at?": "..." } -> 201 { "short_code": "3xK9aP2" }
GET  /{short_code} -> 302 Found (Location: https://...)

CREATE TABLE short_urls (
  id BIGINT PRIMARY KEY,
  short_code TEXT UNIQUE NOT NULL,
  long_url TEXT NOT NULL,
  user_id BIGINT,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);`,
        deepDives: [
          {
            title: "301 vs 302 Redirect Semantics",
            why: "`301 Moved Permanently` instructs browsers and CDNs to cache the redirect permanently—lowering origin load but breaking click analytics and link revocation. Use `302 Found` (or short `Cache-Control`) when tracking click metrics or editable targets matter.",
          },
          {
            title: "Collision-Free Short Code Minting",
            why: "Truncating MD5/SHA-256 to 7 chars risks hash collisions requiring `SELECT` checks before `INSERT`. **Pre-allocated ID blocks** (e.g., an ID coordinator leases `1,000,000..1,999,999` per app pod) or **Snowflake + Base62** generates zero-collision codes in memory in nanoseconds.",
          },
          {
            title: "Async Analytics + Penetration Guard",
            why: "Never run `UPDATE short_urls SET clicks = clicks + 1` synchronously inside `GET /{code}` (row-lock contention on viral links!). Push click events async to Kafka -> warehouse. Put a **Bloom Filter** or short-TTL negative cache sentinel in Redis for missing codes.",
          },
        ],
        tradeoffs: [
          "Sequential counter -> Base62 leaks creation order unless shuffled/Feistel-scrambled before encoding.",
          "Pre-allocated pod ID blocks drop unused tail IDs if a pod restarts—trivial waste compared to eliminating central DB lock contention.",
        ],
      },
    ],
  },
  {
    n: 13,
    slug: "design-web-crawler",
    part: "vol1-classics",
    title: "Design a Scalable Web Crawler",
    kicker: "Crawl 1B pages/month respectfully using politeness queues, async DNS cache, and URL/content dedup.",
    sourceRef: "Alex Xu Vol 1 · Ch. 9",
    blocks: [
      {
        type: "problem",
        scale: "1B pages/month (~400 pages/sec avg, ~1,500 peak), ~100 KB/page",
        roles: "SDE-2 · Search / Data / Google",
        requirements: [
          "Start from seed URLs, download HTML, parse links, avoid infinite traps, and update changed pages.",
          "**Politeness**: never hammer one host concurrently; obey `robots.txt`.",
        ],
        thinkFirst: [
          "Why does a single FIFO queue melt small websites (politeness bug) or crawl duplicate URLs forever?",
          "Separate **Front Queues** (priority by PageRank/freshness) from **Back Queues** (1 queue per hostname).",
          "How do you deduplicate 1 billion URLs and near-duplicate HTML documents in bounded RAM?",
        ],
        math: `1B pages/month / (2.5 * 10^6 sec) ~= 400 pages/sec (~1,500 peak)
Storage/month: 10^9 * 100 KB = 100 TB raw HTML/month -> compress in S3
URL dedup set: 1B URLs * 64 B ~= 64 GB -> use Bloom filter (~1.2 GB at 1% FP) + RocksDB/Postgres fallback`,
        apiAndSchema: `URL Frontier Pipeline:
  1. Front Queues (Priority 1..K: news/popular vs obscure)
  2. Router (map domain -> single Back Queue)
  3. Back Queues (1 queue per host; worker pops 1 domain & enforces delay >= crawl_delay)
  4. Local Async DNS Resolver Cache -> HTTP Fetcher -> robots.txt Cache
  5. Content Hash / SimHash Dedup -> S3 Raw Store -> HTML Link Extractor -> Filter -> Frontier`,
        deepDives: [
          {
            title: "Two-Stage URL Frontier (Priority + Politeness)",
            why: "If 50 workers pull 50 links to `example.com` off one FIFO queue, you DDoS that host. **Back Queues** group URLs strictly by `(domain)` so only one thread talks to one domain with an explicit cooldown timer (`LastCrawl + CrawlDelay`).",
          },
          {
            title: "Detecting Duplicate Content & Spider Traps",
            why: "30% of the web is duplicate mirrors (`?utm=...`). Canonicalize URLs, skip infinite calendar URLs/depth > 15, check a **Bloom Filter** before inserting into the frontier, and compute page **SimHash / MD5** to skip re-indexing identical HTML.",
          },
        ],
        tradeoffs: [
          "Bloom filters allow ~1% false positives (skipping 1% of unseen URLs) in exchange for fitting 1B-URL dedup into ~1.2 GB RAM.",
          "Distributed crawler workers need shard-by-domain partitioning so `robots.txt` and per-host politeness state stay local.",
        ],
      },
    ],
  },
  {
    n: 14,
    slug: "design-notification-system",
    part: "vol1-classics",
    title: "Design a Multi-Channel Notification System",
    kicker: "Prioritize OTPs over bulk campaigns, survive vendor outages, and guarantee zero duplicate charges/OTPs.",
    sourceRef: "Alex Xu Vol 1 · Ch. 10 + Startups",
    blocks: [
      {
        type: "problem",
        scale: "50M notifications/day across iOS APNs, Android FCM, SMS, Email",
        roles: "SDE-1 · SDE-2 · Backend · Startups",
        requirements: [
          "Support transactional alerts (OTPs, fraud, receipts) and marketing bulk sends.",
          "Pluggable templates, user opt-out/DND preferences, strict per-user rate caps, vendor failover, and delivery tracking.",
        ],
        thinkFirst: [
          "Why MUST critical OTP notifications never share one queue with 10M marketing emails?",
          "How do you prevent double-sending the same SMS when a caller retries on network timeout?",
          "What happens when Twilio starts returning 503 for 10 minutes?",
        ],
        math: `50M / 10^5 ~= 500/sec avg; flash campaign burst -> 10,000/sec
Payload metadata: ~1 KB -> 50 GB/day audit logs (partition PostgreSQL by month!)`,
        apiAndSchema: `POST /v1/notifications
Headers: Idempotency-Key: <uuid>
Body: { "user_id": 42, "priority": "critical", "channel": "sms", "template": "otp", "vars": {"code": "1234"} }

Kafka Topics (Strict Priority Isolation):
  - notif.critical       (OTPs, fraud -> dedicated fast worker pool)
  - notif.transactional  (receipts, order shipped)
  - notif.bulk           (marketing -> rate-limited consumer group)
  - notif.dlq            (poison messages after N retries)`,
        deepDives: [
          {
            title: "Priority Isolation + Idempotency + Preferences",
            why: "Separate Kafka topics per priority ensure a marketing blast never delays password-reset OTPs by 20 minutes. Before enqueueing, the API checks Redis **Idempotency-Key**, user **opt-out / DND preferences**, and frequency caps (`max 5 promos/day`).",
          },
          {
            title: "Vendor Circuit Breaker, Exponential Retry & Audit Log",
            why: "Channel workers track vendor 5xx rates with a **Circuit Breaker**—automatically shifting SMS traffic from Twilio to Vonage/SNS when Twilio degrades. Failed deliveries enter delayed retry queues with backoff before landing in **DLQ** + a partitioned PostgreSQL delivery audit log.",
          },
        ],
        tradeoffs: [
          "At-least-once Kafka delivery + dedup cache prevents drops, though rare duplicate delivery could occur if Redis TTL expires before a late vendor retry—log `notification_id` dedup rows in Postgres for strict financial alerts.",
        ],
      },
    ],
  },
  {
    n: 15,
    slug: "design-news-feed",
    part: "vol1-classics",
    title: "Design a Social News Feed (Hybrid Fan-Out)",
    kicker: "Solve the Celebrity Problem by combining Push on Write with Pull on Read in Redis timelines.",
    sourceRef: "Alex Xu Vol 1 · Ch. 11 + ByteByteGo",
    blocks: [
      {
        type: "problem",
        scale: "10M DAU, 5M posts/day, 100M feed reads/day (~3.5k read RPS peak), <200 ms feed load",
        roles: "SDE-1 · SDE-2 · Meta · Startups",
        requirements: [
          "Create posts (text + image/video media) and view a chronological/ranked home feed of followed users.",
          "Handle regular users (300 followers) AND celebrities (50M followers) smoothly.",
        ],
        thinkFirst: [
          "Calculate write fan-out latency if a celebrity with 50M followers triggers **Push-on-Write**.",
          "Calculate read latency if a user follows 2,000 normal accounts under pure **Pull-on-Read**.",
          "Explain how **Hybrid Fan-Out** solves both cleanly.",
        ],
        figure: {
          id: "hybrid-fanout",
          caption: "Normal users push post_ids to follower Redis timelines; celebrity posts merge at read time.",
        },
        math: `Writes: 5M / 10^5 = 50 posts/sec avg (~150 peak)
Reads:  100M / 10^5 = 1,000 RPS avg (~3,500 peak)
Feed cache RAM: 10M users * 500 post_ids * 8 B = 40 GB Redis RAM!`,
        apiAndSchema: `POST /v1/posts { "text": "...", "media_ids": [...] } -> 201
GET  /v1/feed?cursor=<last_post_id>&limit=20

PostgreSQL Tables:
  posts(id BIGINT PRIMARY KEY, author_id BIGINT, body TEXT, media_keys TEXT[], created_at TIMESTAMPTZ)
  follows(follower_id BIGINT, followee_id BIGINT, PRIMARY KEY (follower_id, followee_id))
Redis Structures:
  timeline:{user_id} -> ZSET of (timestamp, post_id) trimmed to latest 500 IDs`,
        deepDives: [
          {
            title: "Hybrid Fan-Out (The Celebrity Threshold)",
            why: "On post creation: persist post to Postgres + media to S3/CDN, then check author follower count. For `<10k` followers (**Fan-out on Write**), Kafka workers `ZADD` the `post_id` into each active follower's Redis `timeline:{id}` list (`O(1)` feed reads!). For `>=10k` celebrities (**Fan-out on Read**), skip fan-out queues completely; on `GET /feed`, fetch the user's Redis timeline + recent posts from followed celebrities and k-way merge.",
          },
          {
            title: "Post Hydration & Cache Efficiency",
            why: "Store ONLY lightweight `post_id`s (`8 bytes`) in follower Redis timelines, NOT full post text/likes! At read time, batch-hydrate the top 20 `post_id`s via Redis `MGET` (falling back to Postgres + CDN URLs for media) so edits and deletes reflect instantly everywhere.",
          },
        ],
        tradeoffs: [
          "Inactive users (haven't logged in for 30 days) waste Redis RAM if fanned out to—filter fan-out to recent active users and rebuild stale timelines lazily on login.",
        ],
      },
    ],
  },
  {
    n: 16,
    slug: "design-chat-system",
    part: "vol1-classics",
    title: "Design a Real-Time Chat System (WhatsApp / Slack)",
    kicker: "Route messages across stateful WebSocket gateways with Presence, Snowflake ordering & offline push.",
    sourceRef: "Alex Xu Vol 1 · Ch. 12 + ByteByteGo",
    blocks: [
      {
        type: "problem",
        scale: "50M DAU, 10B messages/day (~115k msg/sec avg, ~350k peak), small/medium group chats",
        roles: "SDE-2 · Meta · ByteDance · Startups",
        requirements: [
          "1-on-1 & group messaging (<100 ms delivery), online/offline presence, multi-device sync, and ordered persistent history.",
        ],
        thinkFirst: [
          "Why can't stateless REST polling work, and what changes when gateways hold stateful **WebSockets**?",
          "User A is connected to Gateway-1 and User B to Gateway-2—how does Gateway-1 deliver A's message to B?",
          "Why must you partition message history by `(channel_id, time_bucket)` + assign server-side Snowflake IDs?",
        ],
        figure: {
          id: "chat-gateway",
          caption: "Stateful WebSocket gateways coordinate routing via Redis Presence and async offline push.",
        },
        math: `Messages: 10B / 10^5 = 100k writes/sec avg (~350k peak)
Storage: 10^10 * 200 B = 2 TB/day -> ~730 TB/year!
Active WS connections: 50M concurrent * ~20 KB/socket ~= 1,000 gateways (50k conns/box)`,
        apiAndSchema: `WebSocket Frames:
  Client -> GW: { "type": "send_msg", "client_msg_id": "uuid", "channel_id": 99, "body": "..." }
  GW -> Client: { "type": "ack", "client_msg_id": "uuid", "seq_id": 891234567 }
  GW -> Recipient: { "type": "msg", "seq_id": 891234567, ... }

Message Store (Partitioned by channel_id + month bucket):
  PRIMARY KEY ((channel_id, month_bucket), seq_id DESC)`,
        deepDives: [
          {
            title: "Cross-Gateway Routing & Multi-Device Sync",
            why: "Each WebSocket Gateway registers `user_id -> gateway_host` in **Redis Presence** (with heartbeat TTL). When User A sends to User B, GW-1 persists the message with a server-minted **Snowflake/per-channel sequence ID** (deduped via `client_msg_id`), looks up B's connected gateways in Redis, and relays via internal gRPC / Redis PubSub to GW-2 (or sends APNs/FCM push if offline). Clients track `last_seen_seq_id` per channel to sync gaps cleanly on reconnect.",
          },
          {
            title: "Presence Heartbeat Storms",
            why: "Broadcasting \"Alice is online\" on every network blip storms friends' feeds. Use client heartbeats (`every 30s` -> extend TTL `60s`) and publish status changes only lazily when opening a chat or in throttled fan-out batches.",
          },
        ],
        tradeoffs: [
          "WebSocket gateways are stateful—during deploys, drain gracefully by stopping new handshakes, sending a reconnect frame with jitter, and letting clients rebind evenly to fresh gateways.",
        ],
      },
    ],
  },
];
