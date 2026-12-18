import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { GoMarkdown } from "@/components/golang/Markdown";
import { LevelPager } from "@/components/golang/LevelPager";
import { LevelSwitcher } from "@/components/golang/LevelSwitcher";
import { goLevels, goLevelBySlug } from "@/lib/golang/catalog";
import { extractHeadings, readLevelBody } from "@/lib/golang/content";

export function generateStaticParams() {
  return goLevels.map((level) => ({ slug: level.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const level = goLevelBySlug(slug);
  if (!level) return { title: "Go" };
  return {
    title: `Level ${level.n} · ${level.short} | Go`,
    description: level.blurb,
  };
}

export default async function GoLevelPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const lesson = readLevelBody(slug);
  if (!lesson) notFound();
  const { level, body } = lesson;
  const headings = extractHeadings(body);

  return (
    <article className="mx-auto min-w-0 max-w-4xl space-y-6 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/golang"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          All Go levels
        </Link>
        <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500">
          Level {level.n} of {goLevels.length}
        </span>
      </div>

      <LevelSwitcher slug={level.slug} />

      <header className="space-y-2 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-sky-700 dark:text-sky-400">
            Phase {level.phase} · {level.priority}
          </span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
          Level {level.n} — {level.title}
        </h1>
        <p className="max-w-[68ch] text-[15px] leading-6 text-zinc-600 dark:text-zinc-300">
          {level.blurb}
        </p>
      </header>

      <aside className="space-y-2 rounded-xl border border-sky-200/80 bg-sky-50/60 p-4 text-[13.5px] leading-6 dark:border-sky-900/60 dark:bg-sky-950/25">
        <p className="text-zinc-800 dark:text-zinc-100">
          <strong className="font-semibold">Must master:</strong> {level.mustKnow}
        </p>
        <p className="text-zinc-700 dark:text-zinc-300">
          <strong className="font-semibold">Python / FastAPI shift:</strong> {level.pythonShift}
        </p>
        <p className="text-zinc-500 dark:text-zinc-400">
          <strong className="font-medium">Skim on first pass:</strong> {level.skimFirst}
        </p>
      </aside>

      {headings.length > 0 ? (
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
      ) : null}

      <GoMarkdown markdown={body} />
      <LevelPager slug={level.slug} />
    </article>
  );
}
