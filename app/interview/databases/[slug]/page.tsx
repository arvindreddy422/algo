import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { TopicPager } from "@/components/db-interview/TopicPager";
import { TopicStudyView } from "@/components/db-interview/TopicStudyView";
import { TopicSwitcher } from "@/components/db-interview/TopicSwitcher";
import { dbTopicBySlug, dbTopics } from "@/lib/db-interview/catalog";
import { highlightConceptsSql } from "@/lib/db-interview/highlight";

export function generateStaticParams() {
  return dbTopics.map((topic) => ({ slug: topic.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const topic = dbTopicBySlug(slug);
  if (!topic) return { title: "Database interviews" };
  return {
    title: `${topic.title} | Database interviews`,
    description: topic.blurb,
  };
}

export default async function DatabaseTopicPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const topic = dbTopicBySlug(slug);
  if (!topic) notFound();

  const sqlHtmlByKey = await highlightConceptsSql(topic.concepts);

  return (
    <article className="mx-auto min-w-0 max-w-4xl space-y-6 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/interview/databases"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          All database topics
        </Link>
        <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500">
          Topic {topic.n} of {dbTopics.length}
        </span>
      </div>

      <TopicSwitcher slug={topic.slug} />

      <header className="space-y-4 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
            {topic.title}
          </h1>
          <p className="mt-1.5 max-w-[68ch] text-[15px] leading-6 text-zinc-600 dark:text-zinc-300">
            {topic.blurb}
          </p>
        </div>

        <dl className="grid gap-3 rounded-xl border border-zinc-200/80 bg-zinc-50/60 p-4 text-[13.5px] leading-6 dark:border-zinc-800 dark:bg-zinc-900/40 sm:grid-cols-2">
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-emerald-700 dark:text-emerald-400">
              SDE-1 focus
            </dt>
            <dd className="mt-0.5 text-zinc-700 dark:text-zinc-300">{topic.sde1}</dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-violet-700 dark:text-violet-400">
              SDE-2 focus
            </dt>
            <dd className="mt-0.5 text-zinc-700 dark:text-zinc-300">{topic.sde2}</dd>
          </div>
        </dl>
      </header>

      <TopicStudyView concepts={topic.concepts} sqlHtmlByKey={sqlHtmlByKey} />

      <TopicPager slug={topic.slug} />
    </article>
  );
}
