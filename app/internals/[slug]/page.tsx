import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { BookBlocks } from "@/components/internals/BookBlocks";
import { KeyboardTurn } from "@/components/internals/KeyboardTurn";
import { PagePager } from "@/components/internals/PagePager";
import { PARTS, bookNeighbors, bookPageBySlug, bookPages } from "@/lib/internals/book";
import { highlightPage } from "@/lib/internals/highlight";

const levelLabel = {
  foundation: "Foundation",
  core: "Core",
  advanced: "Advanced",
  interview: "Interview",
} as const;

export function generateStaticParams() {
  return bookPages.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = bookPageBySlug(slug);
  if (!page) return { title: "Database internals" };
  return {
    title: `${page.title} | Database internals`,
    description: page.kicker,
  };
}

export default async function InternalsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = bookPageBySlug(slug);
  if (!page) notFound();

  const { prev, next } = bookNeighbors(slug);
  const htmlByKey = await highlightPage(page);
  const part = PARTS.find((item) => item.id === page.part);
  const prevHref = prev ? `/internals/${prev.slug}` : null;
  const nextHref = next ? `/internals/${next.slug}` : null;

  return (
    <article className="mx-auto min-w-0 max-w-3xl space-y-6 pb-16">
      <KeyboardTurn prevHref={prevHref} nextHref={nextHref} />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/internals"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          Contents
        </Link>
        <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500">
          Page {page.n} of {bookPages.length}
        </span>
      </div>

      <PagePager prev={prev} next={next} />

      <header className="space-y-2 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sky-700 dark:text-sky-400">
          <Link href={`/internals#${page.part}`} className="hover:underline">
            {part?.title}
          </Link>
          <span className="text-zinc-300 dark:text-zinc-600"> · </span>
          {levelLabel[page.level]}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">{page.title}</h1>
        <p className="max-w-[68ch] text-[15px] leading-6 text-zinc-600 dark:text-zinc-300">{page.kicker}</p>
      </header>

      <BookBlocks blocks={page.blocks} htmlByKey={htmlByKey} />

      {page.sources.length > 0 ? (
        <section aria-labelledby="sources" className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
          <h2 id="sources" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
            Read next to this page
          </h2>
          <ul className="mt-2 space-y-1 text-[13.5px] leading-6">
            {page.sources.map((source) => (
              <li key={source.href}>
                <a
                  href={source.href}
                  className="text-sky-700 underline decoration-sky-300 underline-offset-2 hover:decoration-sky-600 dark:text-sky-400 dark:decoration-sky-800"
                  rel="noreferrer"
                  target="_blank"
                >
                  {source.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <PagePager prev={prev} next={next} />
      <p className="text-center text-[12px] text-zinc-400 dark:text-zinc-500">Left and right arrow keys turn the page.</p>
    </article>
  );
}
