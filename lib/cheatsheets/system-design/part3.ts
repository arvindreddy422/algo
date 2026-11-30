import type { CheatSection } from "@/lib/cheatsheets/types";

export const systemDesignSectionsPart3: CheatSection[] = [
  {
    id: "week-9-design-thinking",
    title: "10 \u00b7 Week 9: Design Thinking",
    intro: "Month 3 practice. The loop you run before drawing boxes: clarify, find the bottleneck, sketch flow, decide state, plan failure.",
    groups: [
      {
        title: "Interview loop",
        snippets: [
          {
            title: "Requirement clarification",
            code: `Functional — what the user does (post, watch, pay).
Non-functional — QPS, storage, latency SLO, consistency, regions.
Ask: read/write ratio, peak vs average, data size, mobile vs web, offline.
Write numbers on the board before architecture.`,
            lang: "plaintext",
          },
          {
            title: "Bottleneck identification",
            code: `Usual suspects: single DB primary, hot partition, chatty sync calls, large fan-out, disk for media, auth QPS.
Estimate: users × actions/day → QPS; payload × volume → storage/bandwidth.
Design for the first bottleneck you can prove with math.`,
            lang: "plaintext",
          },
          {
            title: "Data & control flow",
            code: `Data flow   — where bytes live and move (upload → object store → CDN).
Control flow — who decides (API → service → queue → worker).
Draw both; interviews fail when only boxes exist with no arrows.`,
            lang: "plaintext",
          },
          {
            title: "Stateless vs stateful",
            code: `Stateless app tier — any instance can serve; sessions in Redis/JWT/DB.
Stateful — sticky connections, leader, in-memory game rooms; harder to scale, call it out.
Prefer stateless at the edge unless the product forces state.`,
            lang: "plaintext",
          },
          {
            title: "Failure handling",
            code: `Timeouts, retries with jitter, circuit breakers, graceful degradation, backpressure.
Multi-AZ, backups, and what the user sees when a dependency dies.
Never design only the happy path.`,
            lang: "plaintext",
          },
        ],
        tables: [
          {
            title: "Back-of-envelope defaults (adjust when told)",
            columns: ["Assumption", "Ballpark"],
            rows: [
              ["Seconds / day", "≈ 10^5"],
              ["Reads heavily cached", "10–100× write QPS possible"],
              ["Avg request", "name payload; do not invent silently"],
              ["Replica lag", "ms–seconds; call out if reads must be fresh"],
            ],
          },
        ],
      },
    ],
  },
  {
    id: "week-10-patterns",
    title: "11 \u00b7 Week 10: Design Patterns",
    intro: "Recurring reliability and scale patterns. Name the problem each one solves.",
    groups: [
      {
        title: "Patterns",
        snippets: [
          {
            title: "Rate limiting (token / leaky bucket)",
            code: `Token bucket — burst up to capacity, refill at rate R.
Leaky bucket — smooth outflow; excess dropped or queued.
Where: API gateway, per-user, per-IP. Store counters in Redis with TTL.`,
            lang: "plaintext",
          },
          {
            title: "Circuit breaker & retry logic",
            code: `Retry — transient only; exponential backoff + jitter; idempotent ops.
Circuit breaker — open after error threshold; fail fast; half-open probe to recover.
Bulkhead — isolate pools so one dependency cannot exhaust all threads.`,
            lang: "plaintext",
          },
          {
            title: "Leader election",
            code: `One node coordinates (scheduler, primary writer).
ZooKeeper / etcd / Consul / DB locks / Raft.
Say split-brain risk and fencing tokens for stale leaders.`,
            lang: "plaintext",
          },
          {
            title: "Health checks & heartbeats",
            code: `Liveness — restart if dead.
Readiness — stop sending traffic if not ready.
Heartbeats — membership in clusters; missed beats → rebalance.`,
            lang: "plaintext",
          },
          {
            title: "CQRS & event sourcing",
            code: `CQRS — split write model from read model (scale and shape independently).
Event sourcing — store facts as an append-only event log; rebuild state by replay.
Pair often; not every CRUD app needs them — use when audit/replay or divergent read shapes matter.`,
            lang: "plaintext",
          },
        ],
      },
    ],
  },
  {
    id: "week-11-practice",
    title: "12 \u00b7 Week 11: Practice Questions",
    intro: "Classic prompts. For each: clarify scale, draw the path, pick storage, name the hard part.",
    groups: [
      {
        title: "Systems to design",
        snippets: [
          {
            title: "Drill card per prompt",
            code: `1. Users, QPS, storage, latency.
2. API sketch (3–6 endpoints).
3. Happy-path boxes: client → LB → app → cache/DB/queue/storage.
4. The hard part (uniqueness, feed fan-out, encoding, geo, payments).
5. Failure + scale next step.`,
            lang: "plaintext",
          },
        ],
        tables: [
          {
            title: "Practice set",
            columns: ["Prompt", "Hard part to lead with"],
            rows: [
              ["URL shortener", "Unique short IDs, redirect hotspot, analytics"],
              ["Instagram Reels", "Upload pipeline, encoding, feed ranking, CDN"],
              ["YouTube system", "Large video storage, transcoding, adaptive streaming"],
              ["Twitter feed", "Fan-out on write vs read, celebrity problem"],
              ["E-commerce backend", "Inventory consistency, cart, checkout idempotency"],
              ["Ride sharing (Uber)", "Geo matching, dispatch, live location, surge"],
            ],
          },
        ],
      },
    ],
  },
  {
    id: "week-12-review",
    title: "13 \u00b7 Week 12: Final Review & Reinforcement",
    intro: "Close the loop. Revisit concepts, bottlenecks, flashcards, and your weak spots before mocks.",
    groups: [
      {
        title: "Close-out",
        snippets: [
          {
            title: "Review all design concepts",
            code: `Walk Months 1–2 as a checklist: networking → scale → cache → data → queues.
For each: one sentence definition + one system where you used it.`,
            lang: "plaintext",
          },
          {
            title: "Summarize common bottlenecks",
            code: `Single primary DB
Hot shard / hot key in cache
Sync fan-out to many services
Uncached chatty reads
Media origin without CDN
No backpressure on queues`,
            lang: "plaintext",
          },
          {
            title: "Flashcards / notes recap",
            code: `Front: pattern or prompt. Back: when to use + one trade-off.
Keep a one-page "numbers + default stack" card for the room.`,
            lang: "plaintext",
          },
          {
            title: "Revise patterns & architectures",
            code: `Monolith vs services vs serverless — say ops cost, not fashion.
Redraw LB → app → cache → DB → queue once from memory.`,
            lang: "plaintext",
          },
          {
            title: "Deep dive on weak areas",
            code: `Pick the week you skipped (often consistency, Kafka ordering, or geo).
One focused redesign + one timed 45-minute mock on that theme.`,
            lang: "plaintext",
          },
        ],
        tables: [
          {
            title: "Weekly reinforcement",
            columns: ["Day", "Do"],
            rows: [
              ["Mon", "Retype Week 5–6 cheat lines out loud"],
              ["Tue", "Retype Week 7–8; CAP + delivery guarantees"],
              ["Wed", "One pattern from Week 10 with a sketch"],
              ["Thu", "One practice system, 45 minutes"],
              ["Fri", "Score the mock; note two weak spots"],
              ["Sat", "Deep dive those two spots"],
              ["Sun", "Flashcards + blank-board redraw of a full stack"],
            ],
          },
        ],
      },
    ],
  },
];
