import Link from "next/link";
import { cn } from "@/lib/utils";
import { dbTopics } from "@/lib/db-interview/catalog";

export function TopicSwitcher({ slug }: { slug?: string }) {
  const isAll = !slug;

  return (
    <nav aria-label="Database topics" className="flex gap-1.5 overflow-x-auto pb-1">
      <Link
        href="/interview/databases"
        aria-current={isAll ? "page" : undefined}
        className={cn(
          "shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
          isAll
            ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
            : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-100"
        )}
      >
        All topics
      </Link>
      {dbTopics.map((topic) => {
        const active = topic.slug === slug;
        return (
          <Link
            key={topic.slug}
            href={`/interview/databases/${topic.slug}`}
            aria-current={active ? "page" : undefined}
            className={cn(
              "shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
              active
                ? "border-emerald-600 bg-emerald-600 text-white"
                : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-100"
            )}
          >
            {topic.n}. {topic.short}
          </Link>
        );
      })}
    </nav>
  );
}
