"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  Clock,
  FolderTree,
  GitCommitHorizontal,
  GitPullRequest,
  Layers,
  Map as MapIcon,
  Sparkles,
} from "lucide-react";
import { InternalsCode } from "@/components/internals/CodeBlock";
import { cn } from "@/lib/utils";
import {
  FAKE_CLOCK_TEST_SNIPPET,
  type CodeReviewDrill,
  type CoveringArchetypeRow,
  type LadderTier,
  type LadderTierId,
  type MachineCodingProblem,
} from "@/lib/learn/machine-coding-types";

function Rich({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
          return (
            <code
              key={index}
              className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[0.88em] text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
          return (
            <strong key={index} className="font-semibold text-zinc-950 dark:text-white">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <span key={index}>{part}</span>;
      })}
    </>
  );
}

const kindBadge: Record<string, string> = {
  "Class / Model": "bg-sky-100 text-sky-800 dark:bg-sky-950/70 dark:text-sky-300",
  "Protocol / ABC": "bg-violet-100 text-violet-800 dark:bg-violet-950/70 dark:text-violet-300",
  "Method / Signature": "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300",
  "Error / Rule": "bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300",
};

const severityBadge: Record<CodeReviewDrill["severity"], string> = {
  "Critical · Race / Money": "bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300",
  "High · Security / Auth": "bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300",
  "High · Reliability / Deadlock": "bg-orange-100 text-orange-800 dark:bg-orange-950/70 dark:text-orange-300",
  "Medium · Design / Performance": "bg-sky-100 text-sky-800 dark:bg-sky-950/70 dark:text-sky-300",
};

export function MachineCodingLadder({
  tiers,
  problems,
  coveringArchetypes,
  codeReviewDrills,
  htmlById,
}: {
  tiers: LadderTier[];
  problems: MachineCodingProblem[];
  coveringArchetypes: CoveringArchetypeRow[];
  codeReviewDrills: CodeReviewDrill[];
  htmlById: Record<string, string>;
}) {
  const [view, setView] = useState<"ladder" | "covering" | "reviews">("ladder");
  const [selectedTier, setSelectedTier] = useState<"all" | LadderTierId>("all");

  const visibleTiers = useMemo(
    () => (selectedTier === "all" ? tiers : tiers.filter((t) => t.id === selectedTier)),
    [tiers, selectedTier]
  );

  function jumpToProblem(problemId: string) {
    setView("ladder");
    setSelectedTier("all");
    setTimeout(() => {
      document.getElementById(problemId)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 40);
  }

  return (
    <div className="mx-auto min-w-0 max-w-4xl space-y-8 pb-16">
      <header className="space-y-4 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-700 dark:text-amber-300">
            Machine Coding · Minimal 15-Problem Covering Set
          </p>
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
            {problems.length} Archetypes Cover 45+ Prompts · {codeReviewDrills.length} PR Reviews
          </span>
        </div>

        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
          From Warm-Up Classes to Production-Grade Machine Coding
        </h1>
        <p className="max-w-[70ch] text-[15.5px] leading-7 text-zinc-600 dark:text-zinc-300">
          Synthesized across <strong>Hello Interview</strong>, <strong>Educative Grokking</strong>,{" "}
          <strong>PracHub</strong> (Foundations, Practice &amp; Code Review), and{" "}
          <strong>LowLevelDesignMastery</strong>. Instead of grinding 45+ repetitive clones, master these{" "}
          <strong>{problems.length} compounding archetypes</strong> + <strong>{codeReviewDrills.length} PR code-review drills</strong>{" "}
          that unlock almost every SDE-1/2, SWE-1/2, Big Tech, and top-startup round.
        </p>

        <div className="grid gap-3 rounded-xl border border-amber-200/80 bg-amber-50/50 p-4 dark:border-amber-900/60 dark:bg-amber-950/20 sm:grid-cols-2">
          <div className="space-y-1.5">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-amber-800 dark:text-amber-300">
              <FolderTree className="h-3.5 w-3.5" aria-hidden />
              Standard Multi-File Layout (Any Round)
            </p>
            <pre className="overflow-x-auto font-mono text-[12px] leading-5 text-zinc-800 dark:text-zinc-200">{`service_name/
├── errors.py        # Domain exceptions
├── models.py        # Entities & frozen DTOs
├── ports.py         # Protocols / Strategy ABCs
├── strategies.py    # Swappable implementations
├── service.py       # Locks + orchestration
└── test_service.py  # FakeClock + race tests`}</pre>
          </div>
          <div className="space-y-1.5 text-[13.5px] leading-6 text-zinc-700 dark:text-zinc-300">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-amber-800 dark:text-amber-300">
              <Layers className="h-3.5 w-3.5" aria-hidden />
              How Skills Compound Up the Ladder
            </p>
            <ul className="list-disc space-y-1 pl-4 text-[13px] leading-5">
              <li><strong>Tier 1–2:</strong> Money in cents, overlay stacks, 2D grids, <code className="font-mono">Protocol</code>s &amp; sink pipelines.</li>
              <li><strong>Tier 3–4:</strong> Monotonic <code className="font-mono">clock()</code> tests, <code className="font-mono">RLock</code> stripes, sorted locks &amp; trees.</li>
              <li><strong>Tier 5–6:</strong> <code className="font-mono">Condition</code> queues, DLQs, min-heaps, LOOK sweeps &amp; hexagonal dispatch.</li>
            </ul>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/lld"
                className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 hover:underline dark:text-amber-300"
              >
                LLD Study Book <ArrowRight className="h-3 w-3" aria-hidden />
              </Link>
              <Link
                href="/lld-guide"
                className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 hover:underline dark:text-amber-300"
              >
                Python LLD Guide <ArrowRight className="h-3 w-3" aria-hidden />
              </Link>
            </div>
          </div>
        </div>

        <details className="group rounded-xl border border-emerald-200/80 bg-emerald-50/50 dark:border-emerald-900/60 dark:bg-emerald-950/20">
          <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-emerald-900 dark:text-emerald-200 [&::-webkit-details-marker]:hidden">
            <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" aria-hidden />
            <span>5 Senior Python LLD Habits (Why Python Beats Java Boilerplate) + FakeClock Test Template</span>
          </summary>
          <div className="space-y-3 border-t border-emerald-200/70 p-4 dark:border-emerald-900/50">
            <ol className="list-decimal space-y-1.5 pl-5 text-[13.5px] leading-6 text-zinc-800 dark:text-zinc-200">
              <li>
                <strong>Type hints on every method signature</strong> (<code className="font-mono">def transfer(...) -&gt; str</code>) — makes contracts as explicit as Java.
              </li>
              <li>
                <strong><code className="font-mono">Protocol</code> (or <code className="font-mono">ABC</code>) for interfaces</strong> — swap strategies/gateways cleanly without brittle inheritance.
              </li>
              <li>
                <strong><code className="font-mono">@dataclass(frozen=True, slots=True)</code> &amp; <code className="font-mono">Enum</code>/<code className="font-mono">IntEnum</code></strong> — immutable DTOs &amp; states in 3 lines.
              </li>
              <li>
                <strong>Explicit domain exceptions &amp; <code className="font-mono">_private</code> state</strong> — invariants live inside entity methods, never mutated externally.
              </li>
              <li>
                <strong>Real concurrency &amp; deterministic tests</strong> — <code className="font-mono">threading.RLock()</code>/<code className="font-mono">Condition</code> + injected <code className="font-mono">clock=time.monotonic</code> + fast <code className="font-mono">FakeClock</code> unit tests:
              </li>
            </ol>
            {htmlById["header:test-pattern"] && (
              <InternalsCode code={FAKE_CLOCK_TEST_SNIPPET} html={htmlById["header:test-pattern"]} label="PYTHON · TEST TEMPLATE" />
            )}
          </div>
        </details>

        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => setView("ladder")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors",
              view === "ladder"
                ? "border-amber-600 bg-amber-600 text-white"
                : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
            )}
          >
            <Layers className="h-3.5 w-3.5" aria-hidden />
            Compounding Ladder ({problems.length})
          </button>
          <button
            type="button"
            onClick={() => setView("covering")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors",
              view === "covering"
                ? "border-amber-600 bg-amber-600 text-white"
                : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
            )}
          >
            <MapIcon className="h-3.5 w-3.5" aria-hidden />
            45+ Prompts Covering Map (Don&apos;t Grind Clones)
          </button>
          <button
            type="button"
            onClick={() => setView("reviews")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors",
              view === "reviews"
                ? "border-amber-600 bg-amber-600 text-white"
                : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
            )}
          >
            <GitPullRequest className="h-3.5 w-3.5" aria-hidden />
            Code Review PR Drills ({codeReviewDrills.length})
          </button>
        </div>

        {view === "ladder" && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            <button
              type="button"
              onClick={() => setSelectedTier("all")}
              className={cn(
                "rounded-lg border px-3 py-1 text-xs font-semibold transition-colors",
                selectedTier === "all"
                  ? "border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-900"
                  : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
              )}
            >
              All Tiers ({problems.length})
            </button>
            {tiers.map((tier) => (
              <button
                key={tier.id}
                type="button"
                onClick={() => setSelectedTier(tier.id)}
                className={cn(
                  "rounded-lg border px-3 py-1 text-xs font-semibold transition-colors",
                  selectedTier === tier.id
                    ? "border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-white dark:text-zinc-900"
                    : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                )}
              >
                {tier.badge}
              </button>
            ))}
          </div>
        )}
      </header>

      {view === "covering" && (
        <section className="space-y-4">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/25">
            <p className="text-sm font-semibold text-zinc-950 dark:text-white">
              Why 15 Archetypes Replace 45+ Repetitive Site Problems
            </p>
            <p className="mt-1 text-[14px] leading-6 text-zinc-700 dark:text-zinc-300">
              Hello Interview, Educative Grokking, PracHub, and LowLevelDesignMastery list 40–50 prompts, but most are
              skin changes over the exact same 15 underlying designs (e.g., <em>Amazon Locker</em>, <em>Car Rental</em>,
              and <em>Train Platform</em> all reuse <strong>Spatial Sizing + Slot Pools</strong>). Click any row&apos;s
              problem link to jump straight to its ladder blueprint.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/50">
            <table className="w-full border-collapse text-left text-[13.5px] leading-6">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50/80 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                  <th className="px-4 py-2.5 font-semibold">Core Archetype</th>
                  <th className="px-4 py-2.5 font-semibold">Master This 1 Problem</th>
                  <th className="px-4 py-2.5 font-semibold">Replaces All These Clones</th>
                  <th className="px-4 py-2.5 font-semibold">Skill Unlocked</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                {coveringArchetypes.map((row) => (
                  <tr key={row.archetype} className="align-top">
                    <td className="px-4 py-2.5 font-medium text-zinc-950 dark:text-zinc-100">
                      {row.archetype}
                      <span className="mt-0.5 block text-[11px] font-normal text-zinc-500">{row.sources}</span>
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => jumpToProblem(row.ladderProblemId)}
                        className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900 hover:bg-amber-200 dark:bg-amber-950/80 dark:text-amber-200 dark:hover:bg-amber-900/70"
                      >
                        {row.ladderTitle}
                      </button>
                    </td>
                    <td className="px-4 py-2.5 text-zinc-700 dark:text-zinc-300">{row.clonesCovered}</td>
                    <td className="px-4 py-2.5 text-zinc-600 dark:text-zinc-400">
                      <Rich text={row.coreSkillUnlocked} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {view === "reviews" && (
        <section className="space-y-6">
          <div className="rounded-xl border border-violet-200 bg-violet-50/70 p-4 dark:border-violet-900/60 dark:bg-violet-950/25">
            <p className="text-sm font-semibold text-zinc-950 dark:text-white">
              PracHub-Style Code Review Practice (Spot the Production Bug First)
            </p>
            <p className="mt-1 text-[14px] leading-6 text-zinc-700 dark:text-zinc-300">
              Companies increasingly run a <strong>PR Code Review round</strong> alongside machine coding. Read each
              short PR snippet, list every race condition, security flaw, money bug, or resource leak out loud, then
              expand the review findings and production fix.
            </p>
          </div>

          {codeReviewDrills.map((drill) => (
            <article
              key={drill.id}
              className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/50 sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{drill.domain}</p>
                  <h2 className="mt-0.5 text-lg font-semibold text-zinc-950 dark:text-white">{drill.title}</h2>
                </div>
                <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-semibold", severityBadge[drill.severity])}>
                  {drill.severity}
                </span>
              </div>

              <p className="text-[14.5px] leading-6 text-zinc-700 dark:text-zinc-300">
                <Rich text={drill.prContext} />{" "}
                <strong className="text-zinc-950 dark:text-white">{drill.reviewPrompt}</strong>
              </p>

              {htmlById[`cr:${drill.id}:buggy`] && (
                <InternalsCode
                  code={drill.buggyCode.trim()}
                  html={htmlById[`cr:${drill.id}:buggy`]}
                  label={`PR DIFF · ${drill.lang.toUpperCase()}`}
                />
              )}

              <details className="group rounded-xl border border-zinc-200 bg-zinc-50/70 dark:border-zinc-800 dark:bg-zinc-950/50">
                <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] text-violet-800 hover:text-violet-950 dark:text-violet-300 [&::-webkit-details-marker]:hidden">
                  <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" aria-hidden />
                  <span>Reveal Review Comments &amp; Production Fix</span>
                </summary>
                <div className="space-y-4 border-t border-zinc-200 p-4 dark:border-zinc-800">
                  <ul className="space-y-2 text-[14px] leading-6 text-zinc-800 dark:text-zinc-200">
                    {drill.bugs.map((b, bi) => (
                      <li key={bi} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden />
                        <span>
                          <Rich text={b} />
                        </span>
                      </li>
                    ))}
                  </ul>
                  {htmlById[`cr:${drill.id}:fixed`] && (
                    <InternalsCode
                      code={drill.fixedCode.trim()}
                      html={htmlById[`cr:${drill.id}:fixed`]}
                      label={`FIXED · ${drill.lang.toUpperCase()}`}
                    />
                  )}
                </div>
              </details>
            </article>
          ))}
        </section>
      )}

      {view === "ladder" && (
        <div className="space-y-12">
          {visibleTiers.map((tier) => {
            const tierProblems = problems.filter((p) => p.tier === tier.id);
            return (
              <section key={tier.id} id={tier.id} className="scroll-mt-24 space-y-5">
                <div className="border-b border-zinc-200 pb-3 dark:border-zinc-800">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.14em] text-amber-700 dark:text-amber-300">
                      {tier.badge}
                    </span>
                    <span className="font-mono text-xs text-zinc-500">{tier.targetRoles}</span>
                  </div>
                  <h2 className="mt-1 text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                    {tier.title}
                  </h2>
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    <Rich text={tier.subtitle} />
                  </p>
                </div>

                <div className="space-y-6">
                  {tierProblems.map((prob) => (
                    <article
                      key={prob.id}
                      id={prob.id}
                      className="scroll-mt-24 space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/50 sm:p-6"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex items-start gap-3">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 font-mono text-xs font-bold text-amber-900 dark:bg-amber-950/80 dark:text-amber-200">
                            {String(prob.n).padStart(2, "0")}
                          </span>
                          <div>
                            <h3 className="text-lg font-semibold tracking-tight text-zinc-950 dark:text-white">
                              {prob.title}
                            </h3>
                            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                              <span className="inline-flex items-center gap-1 font-medium text-zinc-700 dark:text-zinc-300">
                                <Briefcase className="h-3.5 w-3.5" aria-hidden />
                                {prob.askedAt}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3.5 w-3.5" aria-hidden />
                                {prob.timebox}
                              </span>
                            </div>
                          </div>
                        </div>
                        <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                          {prob.levelTag}
                        </span>
                      </div>

                      <p className="text-[15px] leading-7 text-zinc-800 dark:text-zinc-200">
                        <Rich text={prob.prompt} />
                      </p>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {prob.skills.map((skill) => (
                          <span
                            key={skill}
                            className="rounded-md border border-amber-200 bg-amber-50/70 px-2 py-0.5 text-[11.5px] font-medium text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>

                      <p className="text-xs leading-5 text-zinc-500 dark:text-zinc-400">
                        <strong className="font-semibold text-zinc-700 dark:text-zinc-300">Also covers clones: </strong>
                        {prob.replacesClones.join(" · ")}
                      </p>

                      <div className="grid gap-2.5 rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3.5 text-[13px] leading-5 dark:border-zinc-800 dark:bg-zinc-950/50 sm:grid-cols-2">
                        <div>
                          <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                            <GitCommitHorizontal className="h-3.5 w-3.5" aria-hidden />
                            Compounds On → Unlocks
                          </p>
                          <p className="mt-1 text-zinc-700 dark:text-zinc-300">
                            <strong>From:</strong> {prob.compoundsFrom}.{" "}
                            <strong>Next:</strong> <Rich text={prob.unlocksNext} />
                          </p>
                        </div>
                        <div>
                          <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                            <Sparkles className="h-3.5 w-3.5" aria-hidden />
                            Daily Backend &amp; System Design Link
                          </p>
                          <p className="mt-1 text-zinc-700 dark:text-zinc-300">
                            <Rich text={prob.dailyWorkLink} />
                          </p>
                        </div>
                      </div>

                      <details className="group rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950/40" open={prob.n === 1}>
                        <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] text-zinc-800 hover:text-amber-700 dark:text-zinc-200 dark:hover:text-amber-300 [&::-webkit-details-marker]:hidden">
                          <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" aria-hidden />
                          <span>1. File Structure, Terms, Classes &amp; Method Signatures</span>
                        </summary>
                        <div className="space-y-4 border-t border-zinc-200 p-4 dark:border-zinc-800">
                          <div className="grid gap-4 md:grid-cols-2">
                            <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-900/60">
                              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                                Recommended Multi-File Layout
                              </p>
                              <pre className="overflow-x-auto font-mono text-[12px] leading-5 text-zinc-800 dark:text-zinc-200">
                                {prob.fileTree}
                              </pre>
                            </div>
                            <ul className="space-y-2 text-[13px] leading-5 text-zinc-700 dark:text-zinc-300">
                              {prob.fileRoles.map((r) => (
                                <li key={r.file} className="rounded-lg border border-zinc-100 bg-zinc-50/50 px-3 py-2 dark:border-zinc-800/80 dark:bg-zinc-900/40">
                                  <code className="font-mono text-xs font-semibold text-zinc-950 dark:text-white">{r.file}</code>
                                  <span className="mt-0.5 block">
                                    <Rich text={r.responsibility} />
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
                            <table className="w-full border-collapse text-left text-[13px] leading-5">
                              <thead>
                                <tr className="border-b border-zinc-200 bg-zinc-50/70 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900">
                                  <th className="px-3 py-2 font-semibold">Term / Signature</th>
                                  <th className="px-3 py-2 font-semibold">Type</th>
                                  <th className="px-3 py-2 font-semibold">Role</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                                {prob.termsAndMethods.map((tm) => (
                                  <tr key={tm.term} className="align-top">
                                    <td className="px-3 py-2 font-mono text-xs font-semibold text-zinc-950 dark:text-zinc-100">
                                      {tm.term}
                                    </td>
                                    <td className="px-3 py-2 whitespace-nowrap">
                                      <span className={cn("rounded-full px-2 py-0.5 text-[10.5px] font-semibold", kindBadge[tm.kind])}>
                                        {tm.kind}
                                      </span>
                                    </td>
                                    <td className="px-3 py-2 text-zinc-700 dark:text-zinc-300">
                                      <Rich text={tm.purpose} />
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </details>

                      <details className="group rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950/40" open={prob.n === 1}>
                        <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] text-zinc-800 hover:text-amber-700 dark:text-zinc-200 dark:hover:text-amber-300 [&::-webkit-details-marker]:hidden">
                          <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" aria-hidden />
                          <span>2. Core Implementation Blueprint (Python)</span>
                        </summary>
                        <div className="border-t border-zinc-200 p-4 dark:border-zinc-800">
                          <p className="mb-2 text-[13.5px] leading-6 text-zinc-600 dark:text-zinc-400">
                            <Rich text={prob.codeCaption} />
                          </p>
                          {htmlById[prob.id] ? (
                            <InternalsCode code={prob.code.trim()} html={htmlById[prob.id]} label="PYTHON" />
                          ) : (
                            <pre className="overflow-x-auto rounded-lg bg-zinc-950 p-3 font-mono text-xs text-zinc-100">
                              {prob.code.trim()}
                            </pre>
                          )}
                        </div>
                      </details>

                      <details className="group rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950/40">
                        <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] text-zinc-800 hover:text-amber-700 dark:text-zinc-200 dark:hover:text-amber-300 [&::-webkit-details-marker]:hidden">
                          <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" aria-hidden />
                          <span>3. Unit Tests to Write &amp; SDE-2 / Big Tech Follow-Ups</span>
                        </summary>
                        <div className="grid gap-4 border-t border-zinc-200 p-4 dark:border-zinc-800 md:grid-cols-2">
                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                              Must-Have Unit Tests
                            </p>
                            <ul className="mt-1.5 list-disc space-y-1.5 pl-4 text-[13.5px] leading-6 text-zinc-700 dark:text-zinc-300">
                              {prob.testIdeas.map((t, ti) => (
                                <li key={ti}>
                                  <Rich text={t} />
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-violet-700 dark:text-violet-400">
                              Extension &amp; Scale Follow-Ups
                            </p>
                            <ul className="mt-1.5 list-disc space-y-1.5 pl-4 text-[13.5px] leading-6 text-zinc-700 dark:text-zinc-300">
                              {prob.interviewFollowUps.map((f, fi) => (
                                <li key={fi}>
                                  <Rich text={f} />
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </details>
                    </article>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
