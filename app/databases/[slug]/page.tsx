import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { GoMarkdown } from "@/components/golang/Markdown";
import { dbLevelBySlug, dbLevelNeighbors, dbLevels } from "@/lib/databases/catalog";
import { extractHeadings, readDbLevelBody } from "@/lib/databases/content";
import { cn } from "@/lib/utils";

export function generateStaticParams() {
  return dbLevels.map((level) => ({ slug: level.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const level = dbLevelBySlug(slug);
  if (!level) return { title: "Databases" };
  return {
    title: `Level ${level.n} · ${level.short} | Databases`,
    description: level.blurb,
  };
}

export default async function DbLevelPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const lesson = readDbLevelBody(slug);
  if (!lesson) notFound();
  const { level, body } = lesson;
  const headings = extractHeadings(body);
  const { prev, next } = dbLevelNeighbors(level.slug);

  return (
    <article className="mx-auto min-w-0 max-w-4xl space-y-6 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/databases"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          All DB levels
        </Link>
        <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500">
          Level {level.n} of {dbLevels.length}
        </span>
      </div>

      <nav aria-label="DB levels" className="flex gap-1.5 overflow-x-auto pb-1">
        <Link
          href="/databases"
          className="shrink-0 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-600 transition-colors hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
        >
          All
        </Link>
        {dbLevels.map((item) => {
          const active = item.slug === level.slug;
          return (
            <Link
              key={item.slug}
              href={`/databases/${item.slug}`}
              aria-current={active ? "page" : undefined}
              className={cn(
                "shrink-0 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors",
                active
                  ? "border-sky-600 bg-sky-600 text-white"
                  : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-100"
              )}
            >
              {item.n}. {item.short}
            </Link>
          );
        })}
      </nav>

      <header className="space-y-2 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-sky-700 dark:text-sky-400">
          Phase {level.phase} · {level.priority}
        </span>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
          Level {level.n} — {level.title}
        </h1>
        <p className="max-w-[68ch] text-[15px] leading-6 text-zinc-600 dark:text-zinc-300">{level.blurb}</p>
      </header>

      <aside className="rounded-xl border border-sky-200/80 bg-sky-50/60 p-4 text-[13.5px] leading-6 dark:border-sky-900/60 dark:bg-sky-950/25">
        <p className="text-zinc-800 dark:text-zinc-100">
          <strong className="font-semibold">Must master:</strong> {level.mustKnow}
        </p>
      </aside>

      {headings.length > 0 && (
        <nav
          aria-label="Sections in this level"
          className="rounded-xl border border-zinc-200/90 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
            On this page
          </p>
          <ol className="mt-2.5 flex flex-col gap-1">
            {headings.map((h) => (
              <li key={h.id}>
                <a
                  href={`#${h.id}`}
                  className="block rounded-md px-2 py-1 text-[14px] leading-5 text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white"
                >
                  {h.text}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      )}

      <GoMarkdown markdown={body} />

      <nav aria-label="Level navigation" className="mt-10 flex flex-col gap-2.5">
        {next && (
          <Link
            href={`/databases/${next.slug}`}
            className="group flex min-w-0 items-center justify-between gap-3 rounded-xl border border-zinc-200/90 bg-white px-4 py-3 transition-colors hover:border-sky-400/70 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-sky-600/60 dark:hover:bg-zinc-900"
          >
            <div className="min-w-0">
              <span className="block text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                Next · Level {next.n}
              </span>
              <span className="block truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {next.title}
              </span>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-zinc-400 group-hover:text-sky-600" aria-hidden />
          </Link>
        )}
        {prev && (
          <Link
            href={`/databases/${prev.slug}`}
            className="group flex min-w-0 items-center gap-3 rounded-xl border border-zinc-200/90 bg-white px-4 py-3 transition-colors hover:border-sky-400/70 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-sky-600/60 dark:hover:bg-zinc-900"
          >
            <ChevronLeft className="h-4 w-4 shrink-0 text-zinc-400 group-hover:text-sky-600" aria-hidden />
            <div className="min-w-0">
              <span className="block text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                Previous · Level {prev.n}
              </span>
              <span className="block truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {prev.title}
              </span>
            </div>
          </Link>
        )}
      </nav>
    </article>
  );
}
