"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, Circle, Flame, Terminal, TriangleAlert } from "lucide-react";
import { GO_PREREQUISITES } from "@/lib/practice/go-prerequisites";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "go-practice-prereqs-v1";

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
            <strong key={i} className="font-semibold text-zinc-950 dark:text-white">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return part;
      })}
    </>
  );
}

export default function GoPrerequisitesPage() {
  const [doneMap, setDoneMap] = useState<Record<string, boolean>>({});
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setDoneMap(JSON.parse(raw) as Record<string, boolean>);
    } catch {
      // ignore storage errors
    }
    setMounted(true);
  }, []);

  const toggle = (id: string) => {
    setDoneMap((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const completedCount = GO_PREREQUISITES.filter((d) => doneMap[d.id]).length;
  const pct = Math.round((completedCount / GO_PREREQUISITES.length) * 100);

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-16">
      <header className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/60">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/go-practice"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Go Coding Arena</span>
          </Link>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-sky-700 dark:text-sky-400">
            <Flame className="h-3.5 w-3.5" />
            Tier 0 · Pre-Problem Muscle Memory
          </span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
          Go Fundamentals &amp; Muscle-Memory Warmups
        </h1>
        <p className="text-sm leading-6 text-zinc-600 dark:text-zinc-300">
          Master these 5 crispy drills <strong>before</strong> grinding full machine-coding problems. Type each
          snippet from scratch, run the verify command, and lock in the interview theory behind it.
        </p>

        <div className="space-y-2 pt-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-zinc-600 dark:text-zinc-400">Warmup Mastery</span>
            <span className="font-mono font-bold text-sky-700 dark:text-sky-400">
              {mounted ? `${completedCount}/${GO_PREREQUISITES.length} (${pct}%)` : "—"}
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-zinc-100 dark:bg-zinc-800">
            <div
              className="h-2 rounded-full bg-sky-600 transition-all duration-300"
              style={{ width: mounted ? `${pct}%` : "0%" }}
            />
          </div>
        </div>
      </header>

      <div className="space-y-4">
        {GO_PREREQUISITES.map((item) => {
          const isDone = !!doneMap[item.id];
          return (
            <section
              key={item.id}
              className={cn(
                "space-y-3 rounded-2xl border p-5 transition",
                isDone
                  ? "border-emerald-200 bg-emerald-50/30 dark:border-emerald-900/50 dark:bg-emerald-950/15"
                  : "border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/60"
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <button
                  type="button"
                  onClick={() => toggle(item.id)}
                  className="flex items-start gap-3 text-left"
                >
                  {isDone ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Circle className="mt-0.5 h-5 w-5 shrink-0 text-zinc-400" />
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-sky-700 dark:text-sky-400">
                        0{item.number}
                      </span>
                      <h2 className="text-base font-semibold text-zinc-950 dark:text-white">{item.title}</h2>
                      <span className="rounded bg-zinc-100 px-2 py-0.5 font-mono text-[11px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                        {item.timebox}
                      </span>
                    </div>
                  </div>
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3 text-[13px] leading-5 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950/50 dark:text-zinc-300">
                  <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    Core Rule
                  </p>
                  <Rich text={item.coreRule} />
                </div>
                <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-3 text-[13px] leading-5 text-zinc-700 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-zinc-300">
                  <p className="mb-1 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                    <TriangleAlert className="h-3.5 w-3.5" />
                    Interview Trap
                  </p>
                  <Rich text={item.trap} />
                </div>
              </div>

              <div className="rounded-xl border border-sky-200/70 bg-sky-50/40 p-3 text-[13px] leading-5 text-zinc-800 dark:border-sky-900/50 dark:bg-sky-950/20 dark:text-zinc-200">
                <span className="font-semibold text-sky-800 dark:text-sky-300">15-Min Muscle-Memory Drill: </span>
                <Rich text={item.drillPrompt} />
              </div>

              <pre className="overflow-x-auto rounded-xl border border-zinc-200 bg-zinc-950 p-3.5 font-mono text-[12px] leading-5 text-zinc-100 dark:border-zinc-800">
                <code>{item.code}</code>
              </pre>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-mono text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
                  <Terminal className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>{item.verifyCmd}</span>
                </div>
              </div>

              <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/60 p-3 text-[12.5px] leading-5 dark:border-zinc-800 dark:bg-zinc-950/40">
                <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                  Theory Check: <Rich text={item.theoryQ} />
                </p>
                <p className="mt-1 text-zinc-600 dark:text-zinc-300">
                  <Rich text={item.theoryA} />
                </p>
              </div>
            </section>
          );
        })}
      </div>

      <div className="flex justify-end">
        <Link
          href="/go-practice"
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
        >
          <span>Start Problem #01 in Go Coding Arena</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
