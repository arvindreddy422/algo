"use client";

import Link from "next/link";
import { ChevronDown, ChevronUp, Hash } from "lucide-react";
import type { Concept, InterviewBar, Rung } from "@/lib/db-interview/types";
import { cn } from "@/lib/utils";
import { SqlCodeView } from "./SqlCodeView";

function LevelBadge({ level }: { level: InterviewBar }) {
  const isSde1 = level === "sde1";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
        isSde1
          ? "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/25"
          : "bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-600/20 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-400/25"
      )}
    >
      {isSde1 ? "SDE-1" : "SDE-2"}
    </span>
  );
}

function SolutionStep({
  rung,
  sqlHtml,
}: {
  rung: Rung;
  sqlHtml?: string;
}) {
  if (rung.phase === "Still costly") {
    return (
      <div className="border-l-2 border-amber-400/70 pl-3.5 dark:border-amber-500/50">
        <p className="text-[14px] font-semibold text-amber-900 dark:text-amber-200">
          Why it falls short: {rung.title}
        </p>
        <p className="mt-1 max-w-[72ch] text-[14.5px] leading-6 text-zinc-600 dark:text-zinc-300">
          {rung.body}
        </p>
        {rung.sql && sqlHtml ? <SqlCodeView code={rung.sql} html={sqlHtml} /> : null}
      </div>
    );
  }

  const isOptimal = rung.phase === "Optimal";
  const label =
    rung.phase === "Workable fix"
      ? "Initial fix"
      : rung.phase === "Better fix"
        ? "Stronger fix"
        : "Optimal solution";

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={cn(
            "text-xs font-semibold uppercase tracking-[0.12em]",
            isOptimal
              ? "text-emerald-700 dark:text-emerald-400"
              : "text-zinc-500 dark:text-zinc-400"
          )}
        >
          {label}
        </span>
        {rung.bar ? <LevelBadge level={rung.bar} /> : null}
      </div>

      <p className="text-[15.5px] font-semibold leading-snug text-zinc-950 dark:text-zinc-50">
        {rung.title}
      </p>
      <p className="max-w-[72ch] text-[15px] leading-7 text-zinc-700 dark:text-zinc-300">
        {rung.body}
      </p>

      {rung.sql && sqlHtml ? <SqlCodeView code={rung.sql} html={sqlHtml} /> : null}

      {rung.tradeoff ? (
        <div className="mt-2.5 border-l-2 border-zinc-300 pl-3.5 dark:border-zinc-700">
          <p className="max-w-[72ch] text-[14px] leading-6 text-zinc-600 dark:text-zinc-400">
            <span className="font-semibold text-zinc-800 dark:text-zinc-200">Tradeoff: </span>
            {rung.tradeoff}
          </p>
        </div>
      ) : null}
    </div>
  );
}

export function ConceptCard({
  concept,
  index,
  sqlHtmlByKey,
  topicBadge,
  headingLevel = "h2",
  hideSolutions = false,
  revealed = false,
  onToggleReveal,
}: {
  concept: Concept;
  index: number;
  sqlHtmlByKey: Record<string, string>;
  topicBadge?: { slug: string; short: string };
  headingLevel?: "h2" | "h3";
  hideSolutions?: boolean;
  revealed?: boolean;
  onToggleReveal?: () => void;
}) {
  const showSolution = !hideSolutions || revealed;
  const problemIndex = concept.rungs.findIndex((r) => r.phase === "Problem");
  const problemRung = problemIndex >= 0 ? concept.rungs[problemIndex] : concept.rungs[0];
  const solutionEntries = concept.rungs
    .map((rung, idx) => ({ rung, idx }))
    .filter(({ idx }) => idx !== (problemIndex >= 0 ? problemIndex : 0));

  const Heading = headingLevel;
  const num = String(index).padStart(2, "0");

  return (
    <article
      id={concept.id}
      className="scroll-mt-20 overflow-hidden rounded-xl border border-zinc-200/90 bg-white dark:border-zinc-800 dark:bg-zinc-900/50"
    >
      {/* Concept header */}
      <header className="flex items-start justify-between gap-3 border-b border-zinc-100 px-5 py-4 dark:border-zinc-800/80 sm:px-6">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-medium tabular-nums text-zinc-400 dark:text-zinc-500">
              {num}
            </span>
            {topicBadge ? (
              <Link
                href={`/interview/databases/${topicBadge.slug}#${concept.id}`}
                className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600 transition-colors hover:bg-zinc-200 hover:text-zinc-900 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
              >
                {topicBadge.short}
              </Link>
            ) : null}
          </div>
          <Heading className="mt-1 text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            {concept.title}
          </Heading>
          <p className="mt-1 max-w-[74ch] text-[14px] leading-6 text-zinc-500 dark:text-zinc-400">
            {concept.because}
          </p>
        </div>
        <a
          href={`#${concept.id}`}
          aria-label={`Link to ${concept.title}`}
          className="mt-0.5 shrink-0 rounded-md p-1.5 text-zinc-300 transition-colors hover:bg-zinc-100 hover:text-zinc-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 dark:text-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-300"
        >
          <Hash className="h-4 w-4" aria-hidden />
        </a>
      </header>

      <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
        {/* Problem */}
        <section aria-label="Problem" className="px-5 py-5 sm:px-6">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-rose-500" aria-hidden />
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-rose-700 dark:text-rose-400">
              Problem
            </span>
          </div>
          <p className="mt-2 text-[15.5px] font-semibold leading-snug text-zinc-950 dark:text-zinc-50">
            {problemRung.title}
          </p>
          <p className="mt-1.5 max-w-[72ch] text-[15px] leading-7 text-zinc-700 dark:text-zinc-300">
            {problemRung.body}
          </p>
          {problemRung.sql && sqlHtmlByKey[`${concept.id}-${problemIndex >= 0 ? problemIndex : 0}`] ? (
            <SqlCodeView
              code={problemRung.sql}
              html={sqlHtmlByKey[`${concept.id}-${problemIndex >= 0 ? problemIndex : 0}`]}
            />
          ) : null}
        </section>

        {/* Solution */}
        <section aria-label="Solution" className="bg-zinc-50/50 px-5 py-5 dark:bg-zinc-950/35 sm:px-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden />
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400">
                Solution
              </span>
            </div>
            {hideSolutions ? (
              <button
                type="button"
                aria-expanded={revealed}
                onClick={onToggleReveal}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-emerald-400 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-emerald-600 dark:hover:text-emerald-300"
              >
                {revealed ? (
                  <>
                    Hide solution
                    <ChevronUp className="h-3.5 w-3.5" aria-hidden />
                  </>
                ) : (
                  <>
                    Show solution
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden />
                  </>
                )}
              </button>
            ) : null}
          </div>

          {showSolution ? (
            <div className="mt-4 space-y-5">
              {solutionEntries.map(({ rung, idx }) => (
                <SolutionStep
                  key={`${concept.id}-sol-${idx}`}
                  rung={rung}
                  sqlHtml={sqlHtmlByKey[`${concept.id}-${idx}`]}
                />
              ))}

              <dl className="mt-4 grid gap-3 rounded-lg border border-zinc-200/70 bg-white px-4 py-3 text-[13.5px] leading-6 dark:border-zinc-800 dark:bg-zinc-900/70 sm:grid-cols-2">
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-emerald-700 dark:text-emerald-400">
                    SDE-1 expectation
                  </dt>
                  <dd className="mt-0.5 text-zinc-600 dark:text-zinc-300">{concept.expect.sde1}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-violet-700 dark:text-violet-400">
                    SDE-2 expectation
                  </dt>
                  <dd className="mt-0.5 text-zinc-600 dark:text-zinc-300">{concept.expect.sde2}</dd>
                </div>
              </dl>
            </div>
          ) : (
            <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
              Think through your approach, then reveal the solution to compare.
            </p>
          )}
        </section>
      </div>
    </article>
  );
}
