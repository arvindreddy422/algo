import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { HldPage } from "@/lib/hld/types";

export function HldPager({ prev, next }: { prev: HldPage | null; next: HldPage | null }) {
  return (
    <nav
      aria-label="HLD chapter pagination"
      className="mt-12 grid grid-cols-1 gap-3 border-t border-zinc-200 pt-6 dark:border-zinc-800 sm:grid-cols-2"
    >
      {prev ? (
        <Link
          href={`/hld/${prev.slug}`}
          className="group flex items-center gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-left transition-colors hover:border-orange-400 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-orange-600"
        >
          <ArrowLeft className="h-4 w-4 shrink-0 text-zinc-400 group-hover:text-orange-600" />
          <div className="min-w-0">
            <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">Previous · {prev.n}</div>
            <div className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">{prev.title}</div>
          </div>
        </Link>
      ) : (
        <div />
      )}
      {next ? (
        <Link
          href={`/hld/${next.slug}`}
          className="group flex items-center justify-end gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-right transition-colors hover:border-orange-400 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-orange-600"
        >
          <div className="min-w-0">
            <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">Next · {next.n}</div>
            <div className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">{next.title}</div>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-zinc-400 group-hover:text-orange-600" />
        </Link>
      ) : (
        <div />
      )}
    </nav>
  );
}
