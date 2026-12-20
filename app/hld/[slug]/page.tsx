import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { KeyboardTurn } from "@/components/internals/KeyboardTurn";
import { HldBlocks } from "@/components/hld/HldBlocks";
import { HldPager } from "@/components/hld/HldPager";
import { HLD_PARTS, hldNeighbors, hldPageBySlug, hldPages } from "@/lib/hld/book";
import { highlightHldBlocks } from "@/lib/hld/highlight";

export function generateStaticParams() {
  return hldPages.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = hldPageBySlug(slug);
  if (!page) return { title: "High-level design" };
  return {
    title: `${page.title} | High-level design`,
    description: page.kicker,
  };
}

export default async function HldStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = hldPageBySlug(slug);
  if (!page) notFound();

  const { prev, next } = hldNeighbors(slug);
  const htmlByKey = await highlightHldBlocks(page.blocks);
  const part = HLD_PARTS.find((item) => item.id === page.part);
  const prevHref = prev ? `/hld/${prev.slug}` : null;
  const nextHref = next ? `/hld/${next.slug}` : null;

  return (
    <article className="mx-auto min-w-0 max-w-3xl space-y-6 pb-16">
      <KeyboardTurn prevHref={prevHref} nextHref={nextHref} />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/hld"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          Contents
        </Link>
        <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500">
          Page {page.n} of {hldPages.length}
        </span>
      </div>

      <HldPager prev={prev} next={next} />

      <header className="space-y-2 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-orange-700 dark:text-orange-400">
          <Link href={`/hld#${page.part}`} className="hover:underline">
            {part?.title}
          </Link>
          {page.sourceRef && (
            <>
              <span className="text-zinc-300 dark:text-zinc-600"> · </span>
              <span>{page.sourceRef}</span>
            </>
          )}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">{page.title}</h1>
        <p className="max-w-[68ch] text-[15px] leading-6 text-zinc-600 dark:text-zinc-300">{page.kicker}</p>
      </header>

      <HldBlocks blocks={page.blocks} htmlByKey={htmlByKey} />

      <HldPager prev={prev} next={next} />
    </article>
  );
}
