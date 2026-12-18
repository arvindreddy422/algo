import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { dbTopicNeighbors } from "@/lib/db-interview/catalog";
import type { DbTopic } from "@/lib/db-interview/types";

function End({ topic, dir }: { topic: DbTopic; dir: "prev" | "next" }) {
  const Icon = dir === "prev" ? ChevronLeft : ChevronRight;
  return (
    <Link
      href={`/interview/databases/${topic.slug}`}
      className="group flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-zinc-200/90 bg-white px-4 py-3 transition-colors hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-zinc-700 dark:hover:bg-zinc-900"
    >
      {dir === "prev" ? (
        <Icon className="h-4 w-4 shrink-0 text-zinc-400 transition-colors group-hover:text-zinc-700 dark:group-hover:text-zinc-200" aria-hidden />
      ) : null}
      <span className={`min-w-0 ${dir === "next" ? "ml-auto text-right" : ""}`}>
        <span className="block text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
          {dir === "prev" ? "Previous" : "Next"} · 0{topic.n}
        </span>
        <span className="block truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          {topic.title}
        </span>
      </span>
      {dir === "next" ? (
        <Icon className="h-4 w-4 shrink-0 text-zinc-400 transition-colors group-hover:text-zinc-700 dark:group-hover:text-zinc-200" aria-hidden />
      ) : null}
    </Link>
  );
}

export function TopicPager({ slug }: { slug: string }) {
  const { prev, next } = dbTopicNeighbors(slug);
  if (!prev && !next) return null;
  return (
    <nav aria-label="Topic navigation" className="mt-10 flex flex-col gap-3 sm:flex-row">
      {prev ? <End topic={prev} dir="prev" /> : <div className="hidden flex-1 sm:block" />}
      {next ? <End topic={next} dir="next" /> : <div className="hidden flex-1 sm:block" />}
    </nav>
  );
}
