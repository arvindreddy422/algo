import type { InterviewTrack } from "./types";

export const behavioralInterview: InterviewTrack = {
  slug: "behavioral",
  title: "Behavioral & Leadership (STAR + Amazon 16 LPs)",
  blurb:
    "6 versatile, engineering-grade STAR stories mapped across all 16 Amazon Leadership Principles — built for Backend, Go, and Platform/K8s behavioral & Bar-Raiser rounds.",
  levels: [
    {
      id: "lp-matrix",
      title: "1. Amazon 16 Leadership Principles & Story Rules",
      subtitle: "Framework · How Bar Raisers Grade",
      focus: "Always say 'I' (not 'we'), quantify Results, spend 60% on Action, and cover all 16 LPs with 6 core stories.",
      topics: [
        {
          id: "lp-rules",
          title: "Rules & 16-LP Mapping",
          questions: [
            {
              q: "How do you structure every behavioral answer for Amazon & top product/platform loops?",
              hint: "STAR (10% S, 10% T, 60% A, 20% R), strict 'I' ownership, hard numbers, and 1 lesson learned.",
              a: "Use **STAR**: **Situation** (2 sentences: scale, stack, constraint) -> **Task** (what *you* owned) -> **Action** (60% of the answer: technical depth, trade-offs, influence—always **'I'**, never hiding behind 'we') -> **Result** (quantified metric like `-45% p99` or `0 Sev-1s` + what you changed structurally afterward). Never spend >3 minutes uninterrupted.",
            },
            {
              q: "How do 6 stories cover all 16 Amazon Leadership Principles?",
              hint: "Map 2–3 primary LPs to each story so any prompt maps cleanly to a pre-drilled story.",
              a: "**Story 1 (Prod Incident):** Dive Deep, Ownership, Insist on Highest Standards, Customer Obsession. **Story 2 (Tech Disagreement):** Have Backbone; Disagree and Commit, Earn Trust, Are Right A Lot. **Story 3 (Ambiguity -> MVP):** Bias for Action, Invent and Simplify, Deliver Results. **Story 4 (Zero-Downtime Migration):** Think Big, Ownership, Deliver Results, Strive to be Earth's Best Employer (team toil reduction). **Story 5 (Latency/Cost Tuning):** Frugality, Dive Deep, Invent and Simplify. **Story 6 (Mentoring / Failure / Hard Feedback):** Hire & Develop the Best, Learn & Be Curious, Earn Trust (plus Success & Scale Bring Broad Responsibility when gating security/privacy).",
            },
          ],
        },
      ],
    },
    {
      id: "six-stories",
      title: "2. The 6 Core STAR Stories (Adapt to Your Own Metrics)",
      subtitle: "Incident · Conflict · Ambiguity · Migration · Performance · Failure/Mentoring",
      focus: "Customize the bracketed metrics/services with your real project details and practice each out loud in ~2.5 minutes.",
      topics: [
        {
          id: "star-bank",
          title: "6 Versatile Engineering STAR Stories",
          questions: [
            {
              q: "Story 1 [Incident / Postmortem]: Tell me about a critical production outage you diagnosed and fixed permanently. (LPs: Dive Deep, Ownership, Highest Standards, Customer Obsession)",
              hint: "Mitigate blast radius first -> root cause (unbounded timeout/pool) -> structural guard (breaker/alert/runbook).",
              a: "**S:** Our core payment/checkout gateway spiked to 15% 502s during peak traffic, threatening checkout conversions.\n**T:** As on-call owner, I had to restore SLA immediately and eliminate the root cause permanently.\n**A:** 1) *Customer Obsession / Bias for Action:* I checked dashboards & recent deploys, rolled back/shed non-critical traffic within 10 minutes to stabilize p99. 2) *Dive Deep:* Using `pprof` goroutine dumps and `pg_stat_activity`, I found an upstream webhook call had no `http.Client` timeout—stalling workers and exhausting our DB/HTTP connection pool. 3) *Highest Standards:* Beyond adding strict `context.WithTimeout` + `ReadHeaderTimeout`, I implemented a 3-state circuit breaker, added a `-race` + fault-injection CI test, and authored a blameless postmortem adopted across sibling services.\n**R:** Restored 99.99% availability in <12 min and reduced downstream timeout incidents to 0 over the next 6 months.",
            },
            {
              q: "Story 2 [Technical Conflict / Backbone]: Tell me about a time you strongly disagreed with a senior engineer or PM on architecture. (LPs: Have Backbone; Disagree & Commit, Earn Trust, Are Right A Lot)",
              hint: "Frame their side fairly -> propose time-boxed benchmark/spike -> let data decide -> commit cleanly.",
              a: "**S:** During a service split, a senior engineer pushed to build a custom in-memory cache + cross-pod sync inside our Go monolith to avoid adding infrastructure.\n**T:** I believed custom distributed invalidation would introduce stale reads and race bugs under scale, and needed to align the team without creating friction.\n**A:** 1) *Earn Trust:* I documented both options fairly—acknowledging their valid concern about Redis ops overhead. 2) *Have Backbone:* Instead of arguing opinions, I spent 1 day building a small benchmark + failure-mode spike comparing custom pub/sub invalidation vs Redis Lua + local `singleflight` fallback. 3) *Disagree & Commit:* The benchmark proved custom sync dropped updates during rolling pod restarts. We agreed on Redis + process-local fallback, and I took ownership of the Helm/runbook setup so their ops concern was resolved.\n**R:** Zero stale-cache incidents during launch and 3x lower p99 latency during flash traffic.",
            },
            {
              q: "Story 3 [Ambiguity -> MVP]: Describe a project with vague requirements or zero docs where you had to figure out the path. (LPs: Bias for Action, Invent & Simplify, Deliver Results)",
              hint: "Interview consumers -> write crisp 1-page RFC/contract -> ship small testable slice fast.",
              a: "**S:** Product asked for a 'scalable real-time event/notification router' with no defined SLA, payload contract, or throughput estimate and a 4-week deadline.\n**T:** I owned scoping the architecture, aligning 3 consumer teams, and delivering a reliable MVP.\n**A:** 1) *Bias for Action:* Within 48 hours, I interviewed the 3 producer/consumer leads, extracted real peak RPS (~2k/s) and ordering rules, and wrote a 1-page RFC + `.proto`/JSON contract. 2) *Invent & Simplify:* Rather than over-engineering a full workflow engine, I built a partitioned worker pool + Postgres `SKIP LOCKED` outbox with dead-letter visibility. 3) *Dive Deep:* I load-tested at 3x expected peak with `k6` and `go test -race` before launch.\n**R:** Shipped 3 days ahead of schedule, handled 500k+ daily events with zero dropped messages and <15ms p95 dispatch.",
            },
            {
              q: "Story 4 [Zero-Downtime Migration / Cross-Team Ownership]: Tell me about taking ownership beyond your scope or leading a risky migration. (LPs: Ownership, Think Big, Deliver Results)",
              hint: "Dual-write / Expand-and-Contract -> feature flags -> canary validation -> zero downtime.",
              a: "**S:** Multiple services hit a shared legacy database table directly, causing `ACCESS EXCLUSIVE` migration locks and tight coupling during deploys.\n**T:** Although no single team owned the migration, I stepped up to decouple schema changes and eliminate deployment outages.\n**A:** 1) *Think Big / Ownership:* I proposed and documented a standard 4-step **Expand -> Backfill -> Enforce (`NOT VALID`) -> Contract** playbook plus `lock_timeout = '2s'` CI lint checks. 2) *Deliver Results:* I batched backfills in 5,000-row chunks during off-peak hours, dual-wrote behind a feature flag, and verified replica lag stayed <50ms throughout.\n**R:** Completed 4 major schema migrations across 30M+ rows with **zero** downtime, cutting migration-related rollbacks by 100%.",
            },
            {
              q: "Story 5 [Performance & Cost Optimization]: Tell me about a time you significantly improved performance or cut infrastructure cost. (LPs: Frugality, Dive Deep, Invent & Simplify)",
              hint: "Profile first (`pprof` / `EXPLAIN ANALYZE`) -> fix biggest bottleneck -> quote exact before/after numbers.",
              a: "**S:** Our Go ingestion API was hitting Kubernetes OOMKills (`Exit 137`) and high AWS compute bills due to heavy CPU/GC pressure at 10k RPS.\n**T:** Cut memory footprint and p99 latency without doubling pod replicas.\n**A:** 1) *Dive Deep:* I captured `/debug/pprof/allocs` and `heap` profiles plus `EXPLAIN (ANALYZE, BUFFERS)` on top queries. `mallocgc` took 35% CPU from per-request `fmt.Sprintf`/buffer allocations and a single global mutex contended across cores. 2) *Frugality / Invent & Simplify:* I introduced `sync.Pool` for reusable `bytes.Buffer`s, sharded the hot rate-limiter map across 32 buckets, added a partial Postgres index, and tuned `GOMEMLIMIT` to 85% of pod RAM.\n**R:** Cut allocations/op by **82%**, dropped p99 latency from 180ms to 38ms, and halved EKS pod count (saving ~$X/month).",
            },
            {
              q: "Story 6 [Failure / Tough Feedback / Raising the Bar]: Tell me about a mistake you made or a time you raised engineering standards on your team. (LPs: Learn & Be Curious, Hire & Develop the Best, Earn Trust)",
              hint: "Own the mistake immediately with zero excuses -> show structural fix -> show how you leveled up peers.",
              a: "**S:** Early on, I shipped a new feature whose unit tests were all green, yet it caused intermittent data corruption under concurrent production traffic—and in PR reviews across the team, concurrency tests weren't standardized.\n**T:** Own the bug transparently, fix it fast, and prevent the entire team from repeating it.\n**A:** 1) *Earn Trust:* I immediately flagged the regression in our incident channel without deflecting blame and patched the missing mutex/atomic guard. 2) *Learn & Be Curious / Develop the Best:* I realized single-goroutine tests miss data races. I added `go test -race -count=10` + `golangci-lint` (`copylocks`, `errcheck`) to our GitHub Actions template, ran a 30-minute lunch-and-learn showing 5 real Go concurrency traps, and paired with 2 junior engineers on their PRs.\n**R:** Caught 4 latent race conditions in existing services during the first week and cut concurrency-related prod bugs to zero.",
            },
          ],
        },
      ],
    },
    {
      id: "bar-raiser-probes",
      title: "3. Bar-Raiser Follow-Up Probes (Expect These!)",
      subtitle: "How Interviewers Stress-Test Your Stories",
      focus: "Prepare crisp 20-second answers to these exact pushbacks so you never get caught off guard.",
      topics: [
        {
          id: "follow-up-probes",
          title: "High-Frequency Follow-Up Questions",
          questions: [
            {
              q: "\"What did YOU specifically write or decide vs. the rest of the team?\"",
              hint: "Isolate your exact commits, design doc, benchmarks, or incident commands.",
              a: "Switch immediately to first person: *'Specifically, I authored the RFC, wrote the sharded limiter & `bufconn` test suite, and ran the `k6` + `pprof` validation—while another teammate handled the frontend integration.'*",
            },
            {
              q: "\"If you had to redo that project today, what would you change?\"",
              hint: "Pick a real technical regret (e.g., adding telemetry/load tests earlier) — never 'nothing'.",
              a: "Never say 'nothing'. Give a concrete engineering improvement: *'I would have added structured `trace_id` propagation and `EXPLAIN (ANALYZE, BUFFERS)` checks in CI on day 1 instead of waiting for our first peak-traffic spike.'*",
            },
            {
              q: "\"What if your manager or peer STILL rejected your data and overruled you?\"",
              hint: "Disagree & Commit cleanly — unless it's a security/data-loss/compliance violation.",
              a: "*'Once my concerns and benchmark risks are documented clearly and leadership still picks Option A for business speed, I commit 100% to making Option A succeed—while adding monitoring alerts on the exact risk we flagged so we catch issues early.'*",
            },
          ],
        },
      ],
    },
  ],
};
