import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PARTS, designPages, designPagesInPart } from "@/lib/db-design/book";

export const metadata = {
  title: "DB design | DSA Coach",
  description:
    "A page-by-page book on database design: modeling, keys, indexes, deletes, patterns, how large systems choose a database, and practice designs to compare against.",
};

export default function DbDesignCoverPage() {
  const first = designPages[0];
  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-16">
      <header className="space-y-3 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700 dark:text-emerald-400">
            DB design
          </span>
          <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500">{designPages.length} pages</span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
          From a library card to the database a large system actually runs
        </h1>
        <p className="max-w-[68ch] text-[15px] leading-6 text-zinc-600 dark:text-zinc-300">
          One page at a time. You learn to turn a system into tables: the fact that must never be true, the
          relationships, when a sequence is enough and when a time-ordered UUID is the point, which index a query
          deserves, and when a row is destroyed instead of marked. Then thirteen systems to draw yourself. Each one hides
          a reference design until you open it, so you can compare and correct the muscle, not just recognize the answer.
        </p>
        <Link
          href={`/db-design/${first.slug}`}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/60"
        >
          Start page 1
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </header>

      {PARTS.map((part) => {
        const pages = designPagesInPart(part.id);
        return (
          <section key={part.id} id={part.id} aria-labelledby={`part-${part.id}`} className="space-y-2.5">
            <h2 id={`part-${part.id}`} className="text-sm font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
              {part.title}
            </h2>
            <ol className="space-y-2">
              {pages.map((page) => (
                <li key={page.slug}>
                  <Link
                    href={`/db-design/${page.slug}`}
                    className="group flex items-start gap-4 rounded-xl border border-zinc-200/90 bg-white px-4 py-3.5 transition-colors hover:border-emerald-400/70 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-emerald-600/60 dark:hover:bg-zinc-900"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-100 font-mono text-xs font-semibold text-zinc-700 group-hover:bg-emerald-700 group-hover:text-white dark:bg-zinc-800 dark:text-zinc-200 dark:group-hover:bg-emerald-700">
                      {String(page.n).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-semibold text-zinc-950 dark:text-white">{page.title}</span>
                      <span className="mt-0.5 block text-[13.5px] leading-6 text-zinc-600 dark:text-zinc-300">{page.kicker}</span>
                    </span>
                    <ArrowRight className="mt-1 hidden h-4 w-4 shrink-0 text-zinc-300 group-hover:text-emerald-700 dark:text-zinc-600 dark:group-hover:text-emerald-400 sm:block" aria-hidden />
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
