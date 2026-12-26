import Link from "next/link";
import { ArrowRight, Code2, ScrollText, Target } from "lucide-react";
import { GO_PHASES, goLevels } from "@/lib/golang/catalog";

export const metadata = {
  title: "Go | DSA Coach",
  description: "Impact-ranked Go study path for backend & SDE-1/2/3 interviews: core idioms, concurrency, HTTP/SQL, runtime, and live coding.",
};

const priorityBadge = {
  "High Impact": "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300",
  Core: "bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300",
  "Deep Dive": "bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-300",
} as const;

export default function GoPathPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-16">
      <header className="space-y-4 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-700 dark:text-sky-400">
            Golang Study Path
          </span>
          <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500">
            {goLevels.length} levels · 3 phases
          </span>
        </div>

        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
            High-impact Go for Backend &amp; SDE Interviews
          </h1>
          <p className="mt-1.5 max-w-[68ch] text-[15px] leading-6 text-zinc-600 dark:text-zinc-300">
            Organized by interview and production impact—not textbook order. Focus on the{" "}
            <strong className="font-semibold text-zinc-950 dark:text-white">High Impact</strong> levels first, use the
            cheat sheet for daily syntax, and drill the Go interview bank out loud.
          </p>
        </div>

        <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4 dark:border-sky-900/70 dark:bg-sky-950/30">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-sky-800 dark:text-sky-300">
            <Target className="h-3.5 w-3.5" aria-hidden />
            80/20 Fast-Track (Especially coming from Python / FastAPI)
          </p>
          <p className="mt-1.5 text-[13.5px] leading-6 text-zinc-700 dark:text-zinc-200">
            Skim Level 1 &amp; 4, master <strong>Level 2 (Slices/Maps)</strong> and{" "}
            <strong>Level 3 (Interfaces/Errors)</strong>, then spend 70% of your time on{" "}
            <strong>Phase 2 (Levels 5, 7, 9: Concurrency, HTTP, SQL)</strong> +{" "}
            <strong>Level 8 (Live-coding pieces)</strong>. Build 1 real Go + Postgres service with{" "}
            <code className="rounded bg-white/80 px-1 py-0.5 font-mono text-xs dark:bg-zinc-900">go test -race</code>.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href={`/golang/${goLevels[0].slug}`}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-sky-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/60"
          >
            Start Level 1
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <Link
            href="/go-guide"
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <ScrollText className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden />
            Go Study Guide
          </Link>
          <Link
            href="/go-concurrency-labs"
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            Concurrency Simulations (10)
          </Link>
          <Link
            href="/go-machine-coding"
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            Go Machine Coding (10)
          </Link>
          <Link
            href="/interview/golang"
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Code2 className="h-4 w-4 text-violet-600 dark:text-violet-400" aria-hidden />
            Go Interview Bank
          </Link>
        </div>
      </header>

      {GO_PHASES.map((phase) => {
        const levels = goLevels.filter((level) => level.phase === phase.id);
        return (
          <section key={phase.id} className="space-y-3">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
                {phase.title}
              </h2>
              <p className="mt-1 text-[13.5px] leading-6 text-zinc-600 dark:text-zinc-400">{phase.subtitle}</p>
            </div>
            <ol className="space-y-2.5">
              {levels.map((level) => {
                const Icon = level.icon;
                return (
                  <li key={level.slug}>
                    <Link
                      href={`/golang/${level.slug}`}
                      className="group flex items-start gap-4 rounded-xl border border-zinc-200/90 bg-white px-4 py-4 transition-colors hover:border-sky-400/70 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-sky-600/60 dark:hover:bg-zinc-900 sm:px-5"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-100 font-mono text-sm font-semibold text-zinc-700 transition-colors group-hover:bg-sky-600 group-hover:text-white dark:bg-zinc-800 dark:text-zinc-200 dark:group-hover:bg-sky-600">
                        {String(level.n).padStart(2, "0")}
                      </span>
                      <span className="min-w-0 flex-1 space-y-1">
                        <span className="flex flex-wrap items-center gap-2 text-[15.5px] font-semibold text-zinc-950 dark:text-white">
                          <Icon className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" aria-hidden />
                          <span>{level.title}</span>
                          <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${priorityBadge[level.priority]}`}>
                            {level.priority}
                          </span>
                        </span>
                        <span className="block text-[13.5px] leading-6 text-zinc-600 dark:text-zinc-300">
                          {level.blurb}
                        </span>
                        <span className="block text-xs leading-5 text-zinc-500 dark:text-zinc-400">
                          <strong className="font-medium text-zinc-700 dark:text-zinc-200">Focus:</strong> {level.mustKnow}
                        </span>
                      </span>
                      <ArrowRight
                        className="mt-1.5 h-4 w-4 shrink-0 text-zinc-300 transition-all group-hover:translate-x-0.5 group-hover:text-sky-600 dark:text-zinc-600 dark:group-hover:text-sky-400"
                        aria-hidden
                      />
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </div>
  );
}
