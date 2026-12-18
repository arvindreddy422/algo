import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { goLevels } from "@/lib/golang/catalog";

export const metadata = {
  title: "Go | DSA Coach",
  description: "Learn Go from the language through the interview, one level at a time.",
};

export default function GoPathPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-16">
      <header className="space-y-3 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-700 dark:text-sky-400">
            Go Path
          </span>
          <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500">
            {goLevels.length} levels
          </span>
        </div>

        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
            Learn Go, level by level
          </h1>
          <p className="mt-1.5 max-w-[68ch] text-[15px] leading-6 text-zinc-600 dark:text-zinc-300">
            Read each level in order, run the examples, and complete the practice checklist before moving on.
          </p>
        </div>

        <div>
          <Link
            href={`/golang/${goLevels[0].slug}`}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-sky-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/60"
          >
            Start Level 1
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </header>

      <ol className="space-y-2.5">
        {goLevels.map((level) => {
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
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 text-[15.5px] font-semibold text-zinc-950 dark:text-white">
                    <Icon className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" aria-hidden />
                    {level.title}
                  </span>
                  <span className="mt-1 block text-[14px] leading-6 text-zinc-600 dark:text-zinc-300">
                    {level.blurb}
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
    </div>
  );
}
