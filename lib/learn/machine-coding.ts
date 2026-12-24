import { highlightCode } from "@/lib/golang/highlight";
import { CODE_REVIEW_DRILLS, COVERING_ARCHETYPES } from "./machine-coding-extras";
import { ladderProblemsPart1 } from "./machine-coding-part1";
import { ladderProblemsPart2 } from "./machine-coding-part2";
import type { LadderTier, MachineCodingProblem } from "./machine-coding-types";
import { FAKE_CLOCK_TEST_SNIPPET } from "./machine-coding-types";

export const LADDER_TIERS: LadderTier[] = [
  {
    id: "tier-1-warmup",
    badge: "Tier 1 · Warm-Up",
    title: "Domain Models, Types, Errors & Clean Rules",
    subtitle: "Warm up with clean invariants, integer-cent math, overlay stacks, and decoupled 2D board rules.",
    targetRoles: "SDE-1 · Warm-Up & Hello Interview",
  },
  {
    id: "tier-2-structure",
    badge: "Tier 2 · Structure",
    title: "Multi-File Architecture, Protocols & Pipelines",
    subtitle: "Split `domain/`, `strategies/`, `sinks/`, and `service.py` so new rules add a class instead of rewriting core.",
    targetRoles: "SDE-1 / SDE-2 · OOD & PracHub",
  },
  {
    id: "tier-3-concurrency",
    badge: "Tier 3 · Time & Locks",
    title: "TTLs, Injected Clocks & Striped Thread Safety",
    subtitle: "Eliminate flaky `sleep()` tests with injected clocks and protect check-then-act paths with `RLock` / striped locks.",
    targetRoles: "SWE-1/2 · Big Tech & Startups",
  },
  {
    id: "tier-4-transactions",
    badge: "Tier 4 · Transactions & Trees",
    title: "Deadlock-Free Holds, Rounding & Composite Trees",
    subtitle: "Acquire multi-entity locks in sorted order, match debt graphs without penny drift, and model hierarchical paths.",
    targetRoles: "SDE-2 · Product & FinTech",
  },
  {
    id: "tier-5-workflows",
    badge: "Tier 5 · Queues & Schedulers",
    title: "Brokers, Min-Heaps, DLQs & Directional Sweep",
    subtitle: "Build event-driven brokers, zero-busy-wait task schedulers, and directional multi-unit dispatchers.",
    targetRoles: "SDE-2 / Backend Core",
  },
  {
    id: "tier-6-capstone",
    badge: "Tier 6 · Capstone",
    title: "Full Hexagonal Dispatch System",
    subtitle: "Combine every single skill from Tiers 1–5 into a clean, multi-package, testable SDE-2 capstone.",
    targetRoles: "SDE-2 / SWE-2 · Uber / Big Tech",
  },
];

export const MACHINE_CODING_PROBLEMS: MachineCodingProblem[] = [
  ...ladderProblemsPart1,
  ...ladderProblemsPart2,
];

export { CODE_REVIEW_DRILLS, COVERING_ARCHETYPES };

export async function highlightMachineCodingLadder(): Promise<Record<string, string>> {
  const jobs: Array<readonly [string, string, string]> = [
    ["header:test-pattern", FAKE_CLOCK_TEST_SNIPPET, "python"],
    ...MACHINE_CODING_PROBLEMS.map((p) => [p.id, p.code.trim(), "python"] as const),
    ...CODE_REVIEW_DRILLS.flatMap((d) => [
      [`cr:${d.id}:buggy`, d.buggyCode.trim(), d.lang] as const,
      [`cr:${d.id}:fixed`, d.fixedCode.trim(), d.lang] as const,
    ]),
  ];

  const entries = await Promise.all(
    jobs.map(async ([key, code, lang]) => [key, await highlightCode(code, lang)] as const)
  );
  return Object.fromEntries(entries);
}
