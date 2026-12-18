"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Eye, EyeOff, Search, X } from "lucide-react";
import type { SerializableDbTopic } from "@/lib/db-interview/highlight";
import { cn } from "@/lib/utils";
import { ConceptCard } from "./ConceptCard";

function conceptMatchesQuery(
  concept: SerializableDbTopic["concepts"][number],
  topic: SerializableDbTopic,
  terms: string[]
) {
  if (terms.length === 0) return true;
  const haystack = [
    topic.title,
    topic.short,
    concept.title,
    concept.because,
    concept.expect.sde1,
    concept.expect.sde2,
    ...concept.rungs.flatMap((r) => [r.title, r.body, r.sql ?? "", r.tradeoff ?? ""]),
  ]
    .join(" ")
    .toLowerCase();
  return terms.every((term) => haystack.includes(term));
}

export function DatabaseStudyView({
  topics,
  sqlHtmlByKey,
}: {
  topics: SerializableDbTopic[];
  sqlHtmlByKey: Record<string, string>;
}) {
  const [selectedSlug, setSelectedSlug] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [hideSolutions, setHideSolutions] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  function toggleQuizMode() {
    setHideSolutions((v) => !v);
    setRevealedIds({});
  }

  function toggleConceptReveal(id: string) {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  const totalCount = useMemo(
    () => topics.reduce((sum, t) => sum + t.concepts.length, 0),
    [topics]
  );

  const terms = useMemo(
    () =>
      query
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean),
    [query]
  );

  const filteredTopics = useMemo(() => {
    const scope =
      selectedSlug === "all" ? topics : topics.filter((t) => t.slug === selectedSlug);
    const groups = scope
      .map((topic) => ({
        topic,
        concepts: topic.concepts.filter((c) => conceptMatchesQuery(c, topic, terms)),
      }))
      .filter((group) => group.concepts.length > 0);

    return groups.reduce<
      Array<{
        topic: SerializableDbTopic;
        concepts: Array<{ concept: SerializableDbTopic["concepts"][number]; number: number }>;
      }>
    >((acc, group) => {
      const prevCount = acc.reduce((sum, item) => sum + item.concepts.length, 0);
      acc.push({
        topic: group.topic,
        concepts: group.concepts.map((concept, idx) => ({
          concept,
          number: prevCount + idx + 1,
        })),
      });
      return acc;
    }, []);
  }, [topics, selectedSlug, terms]);

  const matchCount = useMemo(
    () => filteredTopics.reduce((sum, g) => sum + g.concepts.length, 0),
    [filteredTopics]
  );

  return (
    <div className="space-y-6">
      {/* Clean filter & reading controls */}
      <div className="space-y-3 rounded-xl border border-zinc-200/90 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900/50 sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <search className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
              aria-hidden
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter problems, SQL, or concepts..."
              aria-label="Filter database problems and solutions"
              className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50/70 pl-9 pr-8 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-950/60 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-emerald-500 dark:focus:bg-zinc-950"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              >
                <X className="h-3.5 w-3.5" aria-hidden />
              </button>
            ) : null}
          </search>

          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <span className="text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
              {matchCount} of {totalCount}
            </span>
            <button
              type="button"
              aria-pressed={hideSolutions}
              onClick={toggleQuizMode}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60",
                hideSolutions
                  ? "border-emerald-600 bg-emerald-600 text-white"
                  : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              )}
            >
              {hideSolutions ? (
                <>
                  <Eye className="h-3.5 w-3.5" aria-hidden />
                  Quiz mode on
                </>
              ) : (
                <>
                  <EyeOff className="h-3.5 w-3.5" aria-hidden />
                  Hide solutions
                </>
              )}
            </button>
          </div>
        </div>

        {/* Topic filter pills */}
        <nav aria-label="Filter by topic" className="flex gap-1.5 overflow-x-auto pb-0.5">
          <button
            type="button"
            aria-pressed={selectedSlug === "all"}
            onClick={() => setSelectedSlug("all")}
            className={cn(
              "shrink-0 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors",
              selectedSlug === "all"
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            )}
          >
            All ({totalCount})
          </button>
          {topics.map((topic) => {
            const active = selectedSlug === topic.slug;
            return (
              <button
                key={topic.slug}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedSlug(topic.slug)}
                className={cn(
                  "shrink-0 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors",
                  active
                    ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                )}
              >
                {topic.n}. {topic.short} ({topic.concepts.length})
              </button>
            );
          })}
        </nav>
      </div>

      {/* Problem -> Solution sections */}
      {filteredTopics.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white px-6 py-12 text-center dark:border-zinc-700 dark:bg-zinc-900/40">
          <p className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
            No matching database problems found.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedSlug("all");
              setQuery("");
            }}
            className="mt-3 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          {filteredTopics.map(({ topic, concepts }) => (
            <section key={topic.slug} aria-labelledby={`topic-${topic.slug}`} className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-zinc-200 pb-2.5 dark:border-zinc-800">
                <div>
                  <h2
                    id={`topic-${topic.slug}`}
                    className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-white"
                  >
                    <span className="mr-2 font-mono text-sm font-medium text-zinc-400">
                      0{topic.n}
                    </span>
                    {topic.title}
                  </h2>
                  <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">{topic.blurb}</p>
                </div>
                <Link
                  href={`/interview/databases/${topic.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:text-emerald-800 hover:underline dark:text-emerald-400 dark:hover:text-emerald-300"
                >
                  Topic page
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
              </div>

              <div className="space-y-4">
                {concepts.map(({ concept, number }) => (
                  <ConceptCard
                    key={concept.id}
                    concept={concept}
                    index={number}
                    sqlHtmlByKey={sqlHtmlByKey}
                    topicBadge={{ slug: topic.slug, short: `${topic.n}. ${topic.short}` }}
                    headingLevel="h3"
                    hideSolutions={hideSolutions}
                    revealed={!!revealedIds[concept.id]}
                    onToggleReveal={() => toggleConceptReveal(concept.id)}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
