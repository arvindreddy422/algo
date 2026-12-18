import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { LldPage } from "@/lib/lld/types";

function End({ page, dir }: { page: LldPage; dir: "prev" | "next" }) {
  const Icon = dir === "prev" ? ChevronLeft : ChevronRight;
  return (
    <Link
      href={`/lld/${page.slug}`}
      rel={dir}
      className="group flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-stone-200 bg-white px-4 py-3 transition-colors hover:border-amber-400 hover:bg-amber-50/50 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-amber-700 dark:hover:bg-amber-950/20"
    >
      {dir === "prev" ? (
        <Icon className="h-4 w-4 shrink-0 text-stone-400 transition-colors group-hover:text-amber-700 dark:group-hover:text-amber-400" aria-hidden />
      ) : null}
      <span className={`min-w-0 ${dir === "next" ? "ml-auto text-right" : ""}`}>
        <span className="block text-[11px] font-medium uppercase tracking-wider text-stone-400 dark:text-zinc-500">
          {dir === "prev" ? "Previous" : "Next"} · page {page.n}
        </span>
        <span className="block truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">{page.title}</span>
      </span>
      {dir === "next" ? (
        <Icon className="h-4 w-4 shrink-0 text-stone-400 transition-colors group-hover:text-amber-700 dark:group-hover:text-amber-400" aria-hidden />
      ) : null}
    </Link>
  );
}

export function LldPager({ prev, next }: { prev: LldPage | null; next: LldPage | null }) {
  if (!prev && !next) return null;
  return (
    <nav aria-label="Page turns" className="flex flex-col gap-3 sm:flex-row">
      {prev ? <End page={prev} dir="prev" /> : <div className="hidden flex-1 sm:block" />}
      {next ? <End page={next} dir="next" /> : <div className="hidden flex-1 sm:block" />}
    </nav>
  );
}
