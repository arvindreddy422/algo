import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PARTS, lldPages, lldPagesInPart } from "@/lib/lld/book";

export const metadata = {
  title: "Low-level design | DSA Coach",
  description:
    "A page-by-page Python path for low-level design: the round, OOP, SOLID, patterns, machine coding, and the systems from parking lot through ride sharing.",
};

export default function LldCoverPage() {
  const first = lldPages[0];
  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-16">
      <header className="space-y-3 border-b border-stone-200 pb-6 dark:border-zinc-800">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-800 dark:text-amber-400">
            Low-level design
          </span>
          <span className="font-mono text-xs text-stone-400 dark:text-zinc-500">{lldPages.length} pages</span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
          From a class in Python to the question in the room
        </h1>
        <p className="max-w-[68ch] text-[15px] leading-6 text-zinc-600 dark:text-zinc-300">
          One page at a time. The language is Python. The order is the one the public problem lists share: how a round
          is graded, objects and SOLID, the patterns a requirement forces, then the systems from a parking lot and a
          cache up through seats, splitwise, a rate limiter, a ride, a pub/sub broker, and a task scheduler. The last
          pages are the scorecard and a blank-file mock.
        </p>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/lld/${first.slug}`}
            className="inline-flex items-center gap-2 rounded-lg bg-amber-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-amber-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600/60"
          >
            Start page 1
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <Link
            href="/lld-guide"
            className="inline-flex items-center gap-2 rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium text-stone-800 transition-colors hover:bg-stone-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-900"
          >
            Python LLD Guide
          </Link>
          <Link
            href="/machine-coding"
            className="inline-flex items-center gap-2 rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium text-stone-800 transition-colors hover:bg-stone-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-900"
          >
            Machine Coding Ladder (15 Steps + PR Reviews)
          </Link>
        </div>
      </header>

      {PARTS.map((part) => {
        const pages = lldPagesInPart(part.id);
        return (
          <section key={part.id} id={part.id} aria-labelledby={`part-${part.id}`} className="space-y-2.5">
            <h2
              id={`part-${part.id}`}
              className="text-sm font-semibold uppercase tracking-[0.14em] text-stone-500 dark:text-zinc-400"
            >
              {part.title}
            </h2>
            <ol className="space-y-2">
              {pages.map((page) => (
                <li key={page.slug}>
                  <Link
                    href={`/lld/${page.slug}`}
                    className="group flex items-start gap-4 rounded-xl border border-stone-200 bg-white px-4 py-3.5 transition-colors hover:border-amber-400 hover:bg-amber-50/40 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-amber-700 dark:hover:bg-amber-950/20"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-stone-100 font-mono text-xs font-semibold text-stone-700 group-hover:bg-amber-700 group-hover:text-white dark:bg-zinc-800 dark:text-zinc-200 dark:group-hover:bg-amber-700">
                      {String(page.n).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-semibold text-zinc-950 dark:text-white">{page.title}</span>
                      <span className="mt-0.5 block text-[13.5px] leading-6 text-zinc-600 dark:text-zinc-300">{page.kicker}</span>
                    </span>
                    <ArrowRight
                      className="mt-1 hidden h-4 w-4 shrink-0 text-stone-300 group-hover:text-amber-700 dark:text-zinc-600 dark:group-hover:text-amber-400 sm:block"
                      aria-hidden
                    />
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        );
      })}
    </div>
  );
}
