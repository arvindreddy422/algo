"use client";

import { useSqlStore } from "@/store/useSqlStore";
import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Circle, ExternalLink, Database, ArrowRight, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { PREREQUISITE_GUIDES } from "@/lib/sql/prerequisiteNotes";
import { DbDiagram } from "@/components/db/DbDiagrams";

function Rich({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
          return (
            <code
              key={i}
              className="rounded bg-zinc-100 px-1 py-0.5 font-mono text-[12px] text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
          return (
            <strong key={i} className="font-semibold text-zinc-900 dark:text-zinc-100">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return part;
      })}
    </>
  );
}

export default function PrerequisitesPage() {
  const { sqlPrerequisites, togglePrerequisiteStatus } = useSqlStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return <div className="p-8 animate-pulse">Loading...</div>;

  const completedCount = sqlPrerequisites.filter((p) => p.completed).length;
  const totalCount = sqlPrerequisites.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="py-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto space-y-6">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <Database className="w-6 h-6 text-blue-500" />
            <h1 className="text-3xl font-bold tracking-tight">SQL Prerequisites &amp; Crispy Notes</h1>
          </div>
          <Link
            href="/databases"
            className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
          >
            ← Back to DB Roadmap
          </Link>
        </div>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm leading-6">
          Each prerequisite below pairs official PostgreSQL documentation with crisp visual diagrams, interview rules,
          common traps, and copy-ready SQL snippets. Check them off in order (`1 → 7`) before grinding queries.
        </p>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/databases"
            className="text-xs font-medium px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors"
          >
            DB Study Path (8 Levels)
          </Link>
          <Link
            href="/interview/databases"
            className="text-xs font-medium px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors"
          >
            DB Interview Bank
          </Link>
          <Link
            href="/cheatsheets/sql"
            className="text-xs font-medium px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors"
          >
            SQL Cheat Sheet
          </Link>
          <Link
            href="/sql"
            className="inline-flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
          >
            Practice 145 SQL Problems <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm">
        <div className="flex justify-between items-center mb-3">
          <span className="font-semibold text-sm text-zinc-600 dark:text-zinc-400">Prerequisite Mastery</span>
          <span className="font-bold text-blue-600 dark:text-blue-400">{progressPercent}%</span>
        </div>
        <div className="w-full bg-zinc-100 dark:bg-zinc-800 rounded-full h-2.5">
          <div className="bg-blue-500 h-2.5 rounded-full transition-all duration-500" style={{ width: `${progressPercent}%` }} />
        </div>
        <div className="mt-2.5 text-xs text-zinc-500 text-right">
          {completedCount} of {totalCount} core topics mastered
        </div>
      </div>

      <div className="space-y-5">
        {sqlPrerequisites.map((prereq) => {
          const guide = PREREQUISITE_GUIDES[prereq.id];
          return (
            <div
              key={prereq.id}
              className={cn(
                "border rounded-xl p-5 transition-all space-y-4",
                prereq.completed
                  ? "bg-zinc-50 border-gray-200 dark:bg-zinc-900/50 dark:border-zinc-800 opacity-85"
                  : "bg-white border-gray-200 shadow-sm dark:bg-zinc-900 dark:border-zinc-800",
              )}
            >
              <div className="flex items-start gap-4">
                <button
                  onClick={() => togglePrerequisiteStatus(prereq.id, !prereq.completed)}
                  className="mt-1 flex-shrink-0 focus:outline-none transition-transform active:scale-95"
                  aria-label={`Mark ${prereq.topic} complete`}
                >
                  {prereq.completed ? (
                    <CheckCircle2 className="w-6 h-6 text-blue-500" />
                  ) : (
                    <Circle className="w-6 h-6 text-zinc-300 dark:text-zinc-600 hover:text-blue-400 transition-colors" />
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-1 uppercase tracking-wider">
                        {prereq.topic}
                      </div>
                      <h2 className={cn("text-lg font-semibold mb-1.5", prereq.completed && "line-through text-zinc-500")}>
                        {prereq.title}
                      </h2>
                    </div>
                    {prereq.docUrl && (
                      <a
                        href={prereq.docUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors text-zinc-700 dark:text-zinc-200 font-medium whitespace-nowrap"
                      >
                        PG Docs <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                  <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed">{prereq.description}</p>
                </div>
              </div>

              {guide && (
                <div className="pl-0 sm:pl-10 space-y-3">
                  {guide.diagram && <DbDiagram id={guide.diagram.id} caption={guide.diagram.caption} />}

                  <div className="rounded-lg border border-zinc-200/80 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/50 space-y-2">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      Crispy Notes &amp; Rules
                    </div>
                    <ul className="list-disc pl-5 space-y-1.5 text-[13.5px] leading-6 text-zinc-700 dark:text-zinc-300">
                      {guide.bullets.map((b, i) => (
                        <li key={i}>
                          <Rich text={b} />
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex items-start gap-2 rounded-lg border border-rose-200/80 bg-rose-50/70 px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200">
                    <TriangleAlert className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      <strong>Trap: </strong>
                      <Rich text={guide.trap} />
                    </span>
                  </div>

                  <pre className="overflow-x-auto rounded-lg bg-zinc-950 p-3 font-mono text-xs leading-6 text-emerald-300">
                    {guide.sql}
                  </pre>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {guide.appLinks.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        className="inline-flex items-center gap-1 rounded-md border border-zinc-200 dark:border-zinc-700 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                      >
                        {link.label}
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
