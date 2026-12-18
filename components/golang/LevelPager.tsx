import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { goNeighbors, type GoLevel } from "@/lib/golang/catalog";

function End({ level, dir }: { level: GoLevel; dir: "prev" | "next" }) {
  const Icon = dir === "prev" ? ChevronLeft : ChevronRight;
  return (
    <Link
      href={`/golang/${level.slug}`}
      className="group flex min-w-0 items-center justify-between gap-3 rounded-xl border border-zinc-200/90 bg-white px-4 py-3 transition-colors hover:border-sky-400/70 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-sky-600/60 dark:hover:bg-zinc-900"
    >
      <div className="flex min-w-0 items-center gap-3">
        {dir === "prev" ? (
          <Icon className="h-4 w-4 shrink-0 text-zinc-400 transition-colors group-hover:text-sky-600 dark:group-hover:text-sky-400" aria-hidden />
        ) : null}
        <div className="min-w-0">
          <span className="block text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            {dir === "prev" ? "Previous" : "Next"} · Level {level.n}
          </span>
          <span className="block truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            {level.title}
          </span>
        </div>
      </div>
      {dir === "next" ? (
        <Icon className="h-4 w-4 shrink-0 text-zinc-400 transition-colors group-hover:text-sky-600 dark:group-hover:text-sky-400" aria-hidden />
      ) : null}
    </Link>
  );
}

export function LevelPager({ slug }: { slug: string }) {
  const { prev, next } = goNeighbors(slug);
  if (!prev && !next) return null;
  return (
    <nav aria-label="Level navigation" className="mt-10 flex flex-col gap-2.5">
      {next ? <End level={next} dir="next" /> : null}
      {prev ? <End level={prev} dir="prev" /> : null}
    </nav>
  );
}
