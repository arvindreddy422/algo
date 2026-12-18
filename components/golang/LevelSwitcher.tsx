import Link from "next/link";
import { cn } from "@/lib/utils";
import { goLevels } from "@/lib/golang/catalog";

export function LevelSwitcher({ slug }: { slug?: string }) {
  return (
    <nav aria-label="Go levels" className="flex gap-1.5 overflow-x-auto pb-1">
      <Link
        href="/golang"
        aria-current={!slug ? "page" : undefined}
        className={cn(
          "shrink-0 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors",
          !slug
            ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
            : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-100"
        )}
      >
        All
      </Link>
      {goLevels.map((level) => {
        const active = level.slug === slug;
        return (
          <Link
            key={level.slug}
            href={`/golang/${level.slug}`}
            aria-current={active ? "page" : undefined}
            className={cn(
              "shrink-0 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors",
              active
                ? "border-sky-600 bg-sky-600 text-white"
                : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-100"
            )}
          >
            {level.n}. {level.short}
          </Link>
        );
      })}
    </nav>
  );
}
