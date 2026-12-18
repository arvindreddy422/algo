"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import type { Concept } from "@/lib/db-interview/types";
import { cn } from "@/lib/utils";
import { ConceptCard } from "./ConceptCard";

export function TopicStudyView({
  concepts,
  sqlHtmlByKey,
}: {
  concepts: Concept[];
  sqlHtmlByKey: Record<string, string>;
}) {
  const [hideSolutions, setHideSolutions] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  function toggleQuizMode() {
    setHideSolutions((v) => !v);
    setRevealedIds({});
  }

  function toggleConceptReveal(id: string) {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-xl border border-zinc-200/90 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
            Problems on this page ({concepts.length})
          </p>
          <button
            type="button"
            aria-pressed={hideSolutions}
            onClick={toggleQuizMode}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60",
              hideSolutions
                ? "border-emerald-600 bg-emerald-600 text-white"
                : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            )}
          >
            {hideSolutions ? (
              <>
                <Eye className="h-3.5 w-3.5" aria-hidden />
                Quiz mode on
              </>
            ) : (
              <>
                <EyeOff className="h-3.5 w-3.5" aria-hidden />
                Hide solutions
              </>
            )}
          </button>
        </div>

        <nav aria-label="Jump to problem">
          <ol className="grid gap-1 sm:grid-cols-2">
            {concepts.map((concept, index) => (
              <li key={concept.id}>
                <a
                  href={`#${concept.id}`}
                  className="flex items-baseline gap-2 rounded-lg px-2.5 py-1.5 text-[14px] leading-5 text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800/80 dark:hover:text-white"
                >
                  <span className="font-mono text-xs tabular-nums text-zinc-400">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="truncate">{concept.title}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>

      <div className="space-y-4">
        {concepts.map((concept, index) => (
          <ConceptCard
            key={concept.id}
            concept={concept}
            index={index + 1}
            sqlHtmlByKey={sqlHtmlByKey}
            headingLevel="h2"
            hideSolutions={hideSolutions}
            revealed={!!revealedIds[concept.id]}
            onToggleReveal={() => toggleConceptReveal(concept.id)}
          />
        ))}
      </div>
    </div>
  );
}
