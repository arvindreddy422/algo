## Guide

High-level design rounds ask for a scalable architecture, clear bottlenecks, and failure modes — not a catalog of buzzwords. This sheet follows the **System Design Roadmap 2026** three-month plan.

### Month map

| Month | Focus |
| --- | --- |
| 1 Foundations (optional) | Data structures, networking, OS, databases 101 |
| 2 Core system design | Load balancing & scaling, caching, databases deep dive, queues & messaging |
| 3 Practice & real systems | Design thinking, reliability patterns, classic prompts, review |

### Interview clock (45–60 min)

1. **Clarify** — functional + non-functional; write QPS, storage, latency.
2. **API** — a few endpoints; success path in one sentence.
3. **Sketch** — client → LB → app → cache/DB/queue/storage.
4. **Deep dive** — the hard part (uniqueness, fan-out, consistency, media).
5. **Scale & fail** — next bottleneck, replicas, retries, degradation.

### Core levers (Month 2)

| Lever | Say when |
| --- | --- |
| Horizontal scale + LB | Stateless app tier under growing QPS |
| Cache | Hot reads crushing the DB |
| Replicas | Read-heavy; accept lag or pin read-your-writes |
| Sharding | Single primary or disk ceiling |
| Queue / pub-sub | Spikes, fan-out, slow work off the request path |

### Practice prompts (Week 11)

URL shortener · Instagram Reels · YouTube · Twitter feed · E-commerce · Ride sharing (Uber)

For each: numbers → APIs → path → hard part → failure.

### Source

Roadmap structure from [System Design Roadmap (Granular Breakdown)](https://whimsical.com/system-design-roadmap-granular-breakdown-4z8iCN8hX9u1xpXDQPrAu1).
