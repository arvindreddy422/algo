import type { HldPage } from "./types";

export const vol2Pages: HldPage[] = [
  {
    n: 16,
    slug: "design-typeahead",
    part: "vol2-scale",
    title: "Design Search Autocomplete (Typeahead)",
    kicker: "Serve Top-5 query completions in <30 ms per keystroke while rebuilding frequency Tries offline.",
    sourceRef: "Alex Xu Vol 1 · Ch. 13",
    blocks: [
      {
        type: "problem",
        scale: "10M DAU, 10 queries/user * 5 keystrokes = 500M requests/day (~6k RPS avg, ~18k peak)",
        roles: "SDE-1 · SDE-2 · Google · Meta",
        requirements: [
          "Return top 5–10 weighted completions for any prefix under **50 ms** p99.",
          "Adapt over time to trending searches cleanly without mutating live memory on every keystroke.",
        ],
        thinkFirst: [
          "Why does querying PostgreSQL `LIKE 'sys%' ORDER BY hits DESC` melt down at 18k keystrokes/sec?",
          "How do caching Top-K IDs at every **Trie node** + client **debouncing** cut lookup to `O(prefix_len)`?",
          "Why must write aggregation be completely separated from read servers?",
        ],
        math: `500M suggestions/day / 10^5 ~= 5,000 RPS avg (~15k–20k RPS peak)
Average prefix cached Trie size: 10M unique queries * 50 B -> ~500 MB – 2 GB RAM!
Entire Top-K Trie easily fits in memory on edge read nodes or Redis!`,
        apiAndSchema: `GET /v1/suggest?q=sys&limit=5 -> 200 { "suggestions": ["system design", "systemd", ...] }

Read Node Memory:
  TrieNode { children: dict, top_k: [(term, score), ...] }  // O(len(prefix)) read = <1 ms!`,
        deepDives: [
          {
            title: "Caching Top-K at Every Trie Node + Browser Optimization",
            why: "Searching subtrees at query time scans thousands of leaves. Precomputing and storing the **top 10 weighted queries right on each Trie node** makes lookups `O(prefix_len)` (`<= 50` steps = sub-millisecond). Pair with **150 ms client debouncing** + **browser `localStorage`/CDN caching** to cut RPS by 50–70%.",
          },
          {
            title: "Decoupled Offline Trie Builder + Atomic Pointer Swap",
            why: "Never mutate a live read Trie per search! Stream raw queries to Kafka -> aggregate counts with exponential time decay in Flink/Spark -> materialize an immutable Trie snapshot to S3 hourly -> Trie servers load the new snapshot in background RAM and swap pointers atomically (`atomic.Pointer` in Go).",
          },
        ],
        tradeoffs: [
          "Sharding Tries by first 1–2 characters (`aa..az`) scales beyond 1 machine's RAM if dictionary reaches hundreds of millions of queries; watch hot prefix skew (`s`, `c`) via range balance.",
        ],
      },
    ],
  },
  {
    n: 17,
    slug: "design-video-streaming",
    part: "vol2-scale",
    title: "Design Video Streaming (YouTube / VOD)",
    kicker: "Scale 100GB+ uploads and smooth playback with pre-signed S3 URLs, DAG transcoding, and HLS CDN.",
    sourceRef: "Alex Xu Vol 1 · Ch. 14 + ByteByteGo",
    blocks: [
      {
        type: "problem",
        scale: "5M DAU, 500k uploads/day, 100M views/day, 1080p/720p/360p adaptive streaming",
        roles: "SDE-2 · Google · ByteDance",
        requirements: [
          "Upload large videos reliably with resume support.",
          "Transcode asynchronously into multiple resolutions/codecs and stream smoothly on weak mobile networks via CDN.",
        ],
        thinkFirst: [
          "Why must video bytes NEVER flow through your REST API servers?",
          "Split a 1 GB upload into **GOP chunks** processed in parallel by a DAG.",
          "Explain **Adaptive Bitrate Streaming (HLS / MPEG-DASH)** and CDN cost control.",
        ],
        figure: {
          id: "video-dag",
          caption: "Direct S3 multipart upload -> GOP chunk DAG workers -> HLS segments served globally by Edge CDN.",
        },
        math: `Uploads: 500k videos/day * 300 MB avg = 150 TB raw video/day
Views:   100M views/day * 5 min avg * ~2 Mbps ~= PB/day CDN egress!
Throughput: ~35–50 Gbps CDN bandwidth -> 95%+ MUST hit edge PoPs!`,
        apiAndSchema: `1. POST /v1/videos/init   -> { video_id, presigned_multipart_urls[] }
2. PUT  <S3 presigned URL> (client uploads 5 MB parts directly to S3)
3. POST /v1/videos/complete -> triggers DAG pipeline
4. GET  https://cdn.example.com/v/{video_id}/master.m3u8 (HLS playlist)`,
        deepDives: [
          {
            title: "Pre-Signed Resumable S3 Uploads + GOP Splitting DAG",
            why: "Direct pre-signed multipart upload keeps gigabyte TCP streams completely off API pods. On completion, workers split the video at **GOP (Group of Pictures)** keyframes into independent ~4-second segments, transcode multiple bitrates in parallel GPU workers, extract thumbnails + audio, and assemble an `.m3u8` HLS manifest.",
          },
          {
            title: "Adaptive Bitrate Switching & Popularity-Based CDN Caching",
            why: "HLS players download tiny `.ts`/`.m4s` segments sequentially and smoothly step down `1080p -> 480p` if Wi-Fi drops. Only cache popular videos (`~top 20%`) on expensive edge CDN PoPs; long-tail videos fetch cleanly from regional S3/origin caches.",
          },
        ],
        tradeoffs: [
          "Aggressive pre-transcoding into 8 bitrates wastes GPU on videos with 3 views—transcode popular codecs upfront (`720p/360p`) and generate `4K/AV1` lazily once view count crosses a threshold.",
        ],
      },
    ],
  },
  {
    n: 18,
    slug: "design-proximity-uber",
    part: "vol2-scale",
    title: "Design Proximity Service & Live Ride Dispatch (Yelp / Uber)",
    kicker: "Combine Geohash/H3 spatial cells with 15s driver TTLs and atomic dispatch locks.",
    sourceRef: "Alex Xu Vol 2 · Ch. 1–2 + Hello Interview",
    blocks: [
      {
        type: "problem",
        scale: "1M active drivers sending GPS every 4s (~250k writes/sec), 10k ride matches/sec",
        roles: "SDE-2 · Uber · Startups · Google",
        requirements: [
          "Find nearby places/drivers within `R` km quickly, update live moving coordinates, and match one driver exclusively to one rider.",
        ],
        thinkFirst: [
          "Why does querying `WHERE lat BETWEEN ... AND lng BETWEEN ...` with PostgreSQL B-trees scan poorly compared to **Geohash / Quadtree / H3**?",
          "Why do you query **9 neighbor cells** (center + 8 surrounding) on spatial lookups?",
          "Compare durable Postgres PostGIS storage (businesses) vs ephemeral Redis Geo/cell indexes (moving drivers).",
        ],
        figure: {
          id: "spatial-grid",
          caption: "Query center + 8 neighbor cells in Redis Geo/H3 for moving drivers; commit matched rides in Postgres.",
        },
        math: `Location pings: 1M active drivers / 4s = 250,000 updates/sec!
1 ping = 64 bytes -> 16 MB/sec -> ephemeral in-memory Redis/Cluster (NOT Postgres UPDATEs!)
5M businesses (static) -> ~2 GB total -> easily served by PostGIS + Read Replicas + CDN`,
        apiAndSchema: `POST /v1/drivers/location { "lat": 37.77, "lng": -122.41 } (every 4s)
GET  /v1/drivers/nearby?lat=37.77&lng=-122.41&radius_km=3
POST /v1/rides/request  -> creates ride & locks matched driver`,
        deepDives: [
          {
            title: "Static Places vs Ephemeral Moving Drivers",
            why: "For static Yelp businesses (rare updates), **PostgreSQL + PostGIS** (or read-only Quadtree snapshots cached in Redis) is simple and durable. For 250k GPS pings/sec from moving drivers, **never hammer Postgres B-trees**—store active drivers in **Redis Geo (`GEOADD` / `GEOSEARCH`) or H3 cell hash buckets** with `15s` TTL expiration, persisting only trip breadcrumbs async to S3/Kafka.",
          },
          {
            title: "Boundary Edge Bug & Atomic Driver Dispatch Lock",
            why: "Two points 50 meters apart can sit on opposite sides of a grid boundary—always query the target cell **plus its 8 adjacent neighbor cells**. When offering a ride, take a short Redis distributed lock (`SET driver_offer:{id} {ride_id} NX EX 15`) so two riders never dispatch the same driver simultaneously.",
          },
        ],
        tradeoffs: [
          "Static Geohash fails in ultra-dense NYC vs rural deserts unless cell precision adapts (Quadtree / H3 resolution selection).",
        ],
      },
    ],
  },
  {
    n: 19,
    slug: "design-payment-ledger",
    part: "vol2-scale",
    title: "Design a Payment System & Double-Entry Ledger",
    kicker: "Zero lost money, zero double charges: Idempotency Keys, Outbox, Double-Entry Ledger & Reconciliation.",
    sourceRef: "Alex Xu Vol 2 · Ch. 11 + Stripe Engineering",
    blocks: [
      {
        type: "problem",
        scale: "1M transactions/day (~12 RPS avg, ~100 peak), strict financial correctness (zero tolerance for drift)",
        roles: "SDE-1 · SDE-2 · Fintech · Rippling · Stripe · Rubrik",
        requirements: [
          "Accept customer payment (`Pay-in`), route through external PSP (Stripe/Adyen), track wallet/merchant balances, and reconcile settlement reports.",
          "Retrying a timed-out request MUST NEVER double-charge a card.",
        ],
        thinkFirst: [
          "Why is an mutable `UPDATE wallets SET balance = balance + 50` insufficient as your sole financial record?",
          "Trace **Idempotency-Key** + **Single PostgreSQL ACID TX (Order + Outbox)** + **PSP Webhook**.",
          "How do you detect silently dropped/mismatched PSP transactions?",
        ],
        figure: {
          id: "outbox-payment",
          caption: "Single Postgres TX updates order + double-entry ledger + outbox; async workers invoke PSP with Idempotency-Key.",
        },
        math: `1M payments/day ~= 12 RPS avg (~100 RPS peak) -> fits comfortably on Multi-AZ Synchronous PostgreSQL!
Correctness beats raw throughput here: synchronous standby replication (zero data loss RPO = 0)
Storage: ~5M ledger rows/day (2+ debit/credit entries per tx) ~= 1 TB/year`,
        apiAndSchema: `CREATE TABLE ledger_entries (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tx_id UUID NOT NULL,
  account_id BIGINT NOT NULL,
  direction TEXT NOT NULL CHECK (direction IN ('debit', 'credit')),
  amount_cents BIGINT NOT NULL CHECK (amount_cents > 0), -- ALWAYS integers/NUMERIC, NEVER float!
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE payment_orders (
  idempotency_key UUID PRIMARY KEY,
  status TEXT NOT NULL CHECK (status IN ('created','pending','captured','failed')),
  amount_cents BIGINT NOT NULL
);`,
        deepDives: [
          {
            title: "Double-Entry Immutable Ledger + Integer Cents",
            why: "Never mutate balances silently without an audit trail—every transfer writes balanced **`debit` and `credit` ledger rows** summing to zero (`SUM(debits) == SUM(credits)`). Always store integer cents (`BIGINT`) or `NUMERIC`, never `FLOAT`.",
          },
          {
            title: "End-to-End Idempotency + Transactional Outbox + Reconciliation",
            why: "Enforce `idempotency_key` at BOTH client -> API (`UNIQUE` Postgres constraint returning cached result) AND payment worker -> PSP (`Stripe Idempotency-Key`). Never call the external PSP inside an open DB transaction (holds connections!). Transition `created -> pending -> outbox` locally, execute PSP call async, verify signed webhooks idempotently, and run nightly **settlement file reconciliation** against PSP reports to catch any mismatch automatically.",
          },
        ],
        tradeoffs: [
          "Synchronous standby replication adds ~1–2 ms cross-AZ commit latency, which is mandatory when losing a captured charge is unacceptable.",
        ],
      },
    ],
  },
  {
    n: 20,
    slug: "design-ticketmaster",
    part: "vol2-scale",
    title: "Design Ticketmaster / Flash Sale Checkout",
    kicker: "Stop 1M concurrent fans from crashing Postgres or double-booking Row 1 Seat A.",
    sourceRef: "Hello Interview Classic · Concurrency & Scale",
    blocks: [
      {
        type: "problem",
        scale: "20k seats per stadium, 1M fans hitting 'Buy' at 10:00:00 AM, zero double-sold seats",
        roles: "SDE-1 · SDE-2 · Meta · Startups",
        requirements: [
          "View live seat map, temporarily hold selected seats for 10 minutes during checkout, and finalize booking atomically on payment.",
        ],
        thinkFirst: [
          "Why does putting 1M users directly on `SELECT * FROM seats WHERE status='free' FOR UPDATE` collapse Postgres in 2 seconds?",
          "Separate **Waiting Room pacing** -> **Redis TTL Hold (`SET NX EX 600`)** -> **Durable Postgres Commit**.",
          "How do you handle a user abandoning their cart after 3 minutes vs completing checkout at minute 9:59?",
        ],
        figure: {
          id: "ticketmaster-hold",
          caption: "Virtual queue paces entry; Redis NX+TTL holds seats fast; Postgres commits finalized bookings atomically.",
        },
        math: `1M waiting fans -> Virtual Queue drips 2k users/sec into booking flow
Seat map (20k seats * 100 B = 2 MB) -> served completely from CDN + short-TTL Redis cache!
Hot Redis hold contention: 1 atomic SET NX EX per seat selection (<1 ms)`,
        apiAndSchema: `POST /v1/holds  { "event_id": 5, "seat_id": "A12" }
  -> Redis: SET hold:5:A12 <user_id> NX EX 600
POST /v1/orders { "hold_token": "...", "idempotency_key": "..." }
  -> Postgres: UPDATE tickets SET status = 'sold', user_id = $1
               WHERE event_id = $2 AND seat_id = $3 AND status = 'available'
               RETURNING id;`,
        deepDives: [
          {
            title: "Two-Layer Locking: Redis Ephemeral Hold + Postgres Durable Check",
            why: "Keeping 10-minute unpaid cart holds inside PostgreSQL transactions holds open locks or creates cleanup jobs under massive contention. Instead, Redis `SET hold:{event}:{seat} {user_id} NX EX 600` cleanly grants an exclusive 10-minute hold that auto-expires cleanly with zero DB lock overhead. Once payment confirms, PostgreSQL enforces durability via an atomic conditional `UPDATE ... WHERE status = 'available'` + `UNIQUE(event_id, seat_id)`.",
          },
          {
            title: "Virtual Queue & Cached Seat Map Reads",
            why: "Never render the stadium map by querying Postgres per user! Publish updated seat availability snapshots every 1–2 seconds into Redis/CDN so 100k viewers share one read copy while virtual waiting queues pace active checkout concurrency.",
          },
        ],
        tradeoffs: [
          "SSE/WebSocket push updates seat availability cleanly vs 2s polling; short 1–2s stale seat UI is acceptable because Redis `NX` + Postgres `UNIQUE` enforces strict truth on hold/commit.",
        ],
      },
    ],
  },
  {
    n: 21,
    slug: "design-job-scheduler",
    part: "vol2-scale",
    title: "Design a Distributed Task Scheduler & Delayed Queue",
    kicker: "Trigger millions of cron and future delayed jobs accurately without duplicate or lost runs.",
    sourceRef: "Startup / Mid-Level & Backend Favorite",
    blocks: [
      {
        type: "problem",
        scale: "10M scheduled jobs/day (~120 jobs/sec avg, ~2k/sec top-of-minute cron bursts), sub-second delay precision",
        roles: "SDE-1 · SDE-2 · Rubrik · Rippling · Startups",
        requirements: [
          "Schedule one-off delayed tasks (`run_at = NOW() + 30m`) or recurring cron tasks with retries, leases, and dead-letter handling.",
        ],
        thinkFirst: [
          "Why does one giant `SELECT * FROM jobs WHERE run_at <= NOW()` scan slow down after 100M historical jobs?",
          "Compare PostgreSQL **Time-Partitioned Jobs + `FOR UPDATE SKIP LOCKED`** vs **Timing Wheel + Kafka**.",
          "What happens if Worker A grabs a job and crashes halfway through without heartbeating?",
        ],
        figure: {
          id: "job-scheduler",
          caption: "Time-partitioned Jobs DB + SKIP LOCKED poller -> Kafka/workers with lease timeouts and DLQ.",
        },
        math: `10M jobs/day * 1 KB = 10 GB/day -> Range partition by run_at day/hour so old buckets drop in ms!
Partial index size for pending jobs: only queued slice stays indexed -> tiny (<500 MB RAM)`,
        apiAndSchema: `CREATE TABLE jobs (
  id BIGINT NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued',
  run_at TIMESTAMPTZ NOT NULL,
  lease_until TIMESTAMPTZ,
  attempts INT NOT NULL DEFAULT 0,
  payload JSONB NOT NULL,
  PRIMARY KEY (id, run_at)
) PARTITION BY RANGE (run_at);

CREATE INDEX jobs_due_partial ON jobs (run_at, id) WHERE status = 'queued';`,
        deepDives: [
          {
            title: "Two-Tier Timing: Partitioned Postgres Poll + SKIP LOCKED (up to ~5k RPS)",
            why: "For most SaaS/startup scale (`<=5k jobs/sec`), partitioned PostgreSQL + partial index `(run_at, id) WHERE status = 'queued'` + `FOR UPDATE SKIP LOCKED` claims batches cleanly across stateless pollers without ZooKeeper/etcd complexity, pushing claimed IDs onto priority worker queues.",
          },
          {
            title: "Lease Expiration Reaper & Idempotent Execution",
            why: "Instead of holding a DB transaction open while a job runs 5 minutes, commit `status = 'running', lease_until = NOW() + INTERVAL '60s'` immediately, extend `lease_until` on worker heartbeats, and have a lightweight reaper reset expired leases (`status = 'running' AND lease_until < NOW()`) up to `max_attempts` before moving to DLQ.",
          },
        ],
        tradeoffs: [
          "At `100k+ jobs/sec`, replace DB polling with time-bucketed Kafka topics (`due_minute_YYYYMMDDHHMM`) or Redis Sorted Sets sharded by `(run_at / 60s)`.",
        ],
      },
    ],
  },
  {
    n: 22,
    slug: "design-metrics-ads",
    part: "vol2-scale",
    title: "Design Metrics Monitoring (TSDB) & Ad Click Top-K Pipeline",
    kicker: "Ingest millions of time-series points & windowed aggregations using Kafka, Flink, Count-Min Sketch, and TSDB.",
    sourceRef: "Alex Xu Vol 2 · Ch. 9–10",
    blocks: [
      {
        type: "problem",
        scale: "10M metrics/sec OR 1B ad clicks/day (~12k events/sec avg, ~50k peak), real-time alerting & Top-K",
        roles: "SDE-2 · ByteDance · Google · Observability",
        requirements: [
          "Ingest high-volume time-stamped counters/events without dropping data, query 1-min/1-hour rollups fast, and handle late-arriving mobile events.",
        ],
        thinkFirst: [
          "Why does writing 50k metric samples/sec directly as `INSERT` rows into one plain PostgreSQL table melt IOPS?",
          "Contrast **Pull Scraping (Prometheus)** vs **Push Agents**, and explain **Gorilla Delta-of-Delta Compression + Downsampling**.",
          "How do **Event Time + Watermarks** in stream processing handle late offline clicks?",
        ],
        math: `10M metric points/sec * 16 B raw = 160 MB/s raw -> Gorilla compression (~1.5 B/sample) = ~15 MB/s!
Partition TSDB into 2-hour immutable chunks + downsample 1s -> 1m -> 1h after 7/30 days`,
        apiAndSchema: `Stream Pipeline (Flink / Kafka Streams):
  Kafka (key = ad_id or metric_hash)
    -> Tumbling 1-min Window (Event Time + 30s Watermark)
    -> Aggregator computes exact counts / Top-K heap
    -> Batch flush to Timescale / ClickHouse / Postgres Partitioned Rollup Table`,
        deepDives: [
          {
            title: "Time-Series Compression, Downsampling & Cardinality Guard",
            why: "Time-series workloads are append-only by `(series_id, timestamp)` and compress ~10x via **delta-of-delta timestamps + XOR float compression**. Enforce strict **cardinality limits** (never allow `user_id` or `request_id` as metric tag labels—cardinality explosion melts TSDB inverted indexes!), and downsample old chunks `10s -> 1m -> 1h` cleanly.",
          },
          {
            title: "Late Events (Watermarks) & Approximate Top-K (Count-Min Sketch)",
            why: "Users clicking ads in tunnels upload events 2 minutes late: window by **Event Time** using a bounded **Watermark** (e.g., hold window open +30s; route stragglers to late-correction increments). For exact Top-K heavy hitters over 1B events, either pre-aggregate partitioned counts in Flink or track bounded **Count-Min Sketch + Min-Heap** in `O(1)` RAM.",
          },
        ],
        tradeoffs: [
          "Longer watermarks recover late mobile events accurately at the cost of delaying real-time dashboard freshness by those extra seconds.",
        ],
      },
    ],
  },
  {
    n: 23,
    slug: "design-llm-gateway",
    part: "vol2-scale",
    title: "Design an AI / LLM Gateway & RAG Streaming Pipeline",
    kicker: "2027–28 Staple: SSE token streaming, token-budget rate limiting, pre-first-byte failover & vector RAG retrieval.",
    sourceRef: "2027–28 AI Infra + Go Gateway",
    blocks: [
      {
        type: "problem",
        scale: "5k concurrent SSE token streams, 50M prompts/day (~600 RPS avg, 2k peak), multi-provider LLM routing",
        roles: "Backend · AI Infra · Platform · Go",
        requirements: [
          "Stream SSE tokens with <30 ms gateway overhead (TTFT) and enforce per-tenant Token-Per-Minute (TPM) budgets.",
          "Fail over across upstream providers (vLLM clusters / commercial APIs) and support optional RAG vector retrieval.",
        ],
        thinkFirst: [
          "Why is Go preferred over Python for the **gateway edge** while Python/GPU engines run model inference?",
          "Why can you fail over to a secondary model provider **only BEFORE** the first SSE byte is flushed to the client?",
          "How do you reserve and reconcile token budgets when output token length is unknown until `[DONE]`?",
        ],
        math: `5,000 concurrent long-lived SSE streams * ~8 KB Go goroutine/buffer ~= 40 MB RAM (trivial on 1 Go pod!)
Avg prompt + output = 1,500 tokens -> 2k RPS * 1,500 = 3M tokens/sec aggregate quota`,
        image: {
          src: "/images/hld/hld-realtime-streaming.jpg",
          alt: "Real-Time Streaming Protocols for SSE LLM Gateways",
          caption: "SSE unidirectional HTTP/2 streaming carries LLM token chunks with native reconnect and minimal proxy overhead.",
        },
        apiAndSchema: `POST /v1/chat/completions  (Accept: text/event-stream)
  1. Auth & Strip untrusted X-Tenant-ID -> Reserve estimated TPM in Redis Lua
  2. Optional RAG: embed query -> pgvector / Qdrant Top-K chunks (bounded timeout)
  3. Dial primary upstream -> if 429/5xx BEFORE first byte, circuit-break & try fallback
  4. Flush SSE chunks immediately (FlushInterval: -1) -> reconcile actual tokens in defer`,
        deepDives: [
          {
            title: "Pre-First-Byte Failover & Reserve-Reconcile Token Budgeting",
            why: "Once HTTP `200 OK` and the first token leave the gateway, switching providers would corrupt the response stream. Check upstream status and wait for the first chunk before writing headers; reserve `prompt_tokens + max_tokens` upfront in Redis Lua and refund unused quota in `defer` when the stream ends or aborts.",
          },
          {
            title: "Semantic/Exact Caching + Request Coalescing",
            why: "Cache identical deterministic prompts (`temperature=0`) in Redis via `singleflight` and optionally check high-similarity cached answers in a vector index (`cosine >= 0.96`)—cutting expensive GPU inference costs by 20–40%.",
          },
        ],
        tradeoffs: [
          "Strict global TPM consistency requires a Redis Lua round-trip (~0.5 ms); falling back to per-pod local token buckets preserves uptime during Redis blips at the cost of `N * limit` burst.",
        ],
      },
    ],
  },
];
