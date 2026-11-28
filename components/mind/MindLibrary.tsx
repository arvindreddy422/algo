"use client";

import { useMemo, useState } from "react";
import {
  BookOpen,
  Brain,
  Dumbbell,
  ExternalLink,
  FlaskConical,
  GraduationCap,
  Mic2,
  Salad,
  Sparkles,
  Utensils,
} from "lucide-react";
import { evidenceLabels, mindKinds, mindResources, mindTopics } from "@/lib/mind/catalog";
import type { EvidenceLevel, MindKind, MindTopic } from "@/lib/mind/types";
import { cn } from "@/lib/utils";

const kindIcons: Record<MindKind, typeof BookOpen> = {
  course: GraduationCap,
  book: BookOpen,
  lecture: Mic2,
  research: FlaskConical,
  program: Sparkles,
  training: Brain,
  food: Utensils,
  exercise: Dumbbell,
};

const evidenceClass: Record<EvidenceLevel, string> = {
  strong: "bg-teal-100 text-teal-800 dark:bg-teal-500/20 dark:text-teal-300",
  moderate: "bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300",
  classic: "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300",
  popular: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
};

const costLabel = { free: "Free", paid: "Paid", mixed: "Free / paid" } as const;

export function MindLibrary() {
  const [kind, setKind] = useState<MindKind | "all">("all");
  const [topic, setTopic] = useState<MindTopic | "all">("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return mindResources.filter((r) => {
      if (kind !== "all" && r.kind !== kind) return false;
      if (topic !== "all" && !r.topics.includes(topic)) return false;
      if (!q) return true;
      const hay = [r.title, r.blurb, r.author, r.org, r.why, ...r.tags].filter(Boolean).join(" ").toLowerCase();
      return hay.includes(q);
    });
  }, [kind, topic, query]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <label className="block min-w-0 flex-1">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-500">Search</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Subconscious, hypnosis, MIND diet, Huberman…"
            className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 outline-none ring-teal-500/40 placeholder:text-zinc-400 focus:ring-2 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
          />
        </label>
        <p className="text-sm text-zinc-500 sm:pb-2.5">
          Showing <span className="font-semibold text-zinc-800 dark:text-zinc-200">{filtered.length}</span> of{" "}
          {mindResources.length}
        </p>
      </div>

      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Type</p>
        <div className="flex flex-wrap gap-2">
          <FilterChip active={kind === "all"} onClick={() => setKind("all")}>
            All
          </FilterChip>
          {mindKinds.map((k) => (
            <FilterChip key={k.id} active={kind === k.id} onClick={() => setKind(k.id)}>
              {k.label}
            </FilterChip>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Topic</p>
        <div className="flex flex-wrap gap-2">
          <FilterChip active={topic === "all"} onClick={() => setTopic("all")} tone="topic">
            All topics
          </FilterChip>
          {mindTopics.map((t) => (
            <FilterChip key={t.id} active={topic === t.id} onClick={() => setTopic(t.id)} tone="topic">
              {t.label}
            </FilterChip>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 px-6 py-16 text-center dark:border-zinc-700">
          <Salad className="mx-auto h-8 w-8 text-zinc-400" />
          <p className="mt-3 text-base font-medium text-zinc-700 dark:text-zinc-300">No matches</p>
          <p className="mt-1 text-sm text-zinc-500">Clear a filter or try another search term.</p>
        </div>
      ) : (
        <ul className="grid gap-4">
          {filtered.map((resource) => {
            const Icon = kindIcons[resource.kind];
            const kindLabel = mindKinds.find((k) => k.id === resource.kind)?.label ?? resource.kind;
            return (
              <li key={resource.id}>
                <a
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition-colors hover:border-teal-400 hover:bg-teal-50/50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-teal-700 dark:hover:bg-teal-950/20 sm:flex-row sm:items-start"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-teal-600 text-white">
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className="min-w-0 flex-1 space-y-2">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-300">
                        {kindLabel}
                      </span>
                      <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-semibold", evidenceClass[resource.evidence])}>
                        {evidenceLabels[resource.evidence]}
                      </span>
                      <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                        {costLabel[resource.cost]}
                      </span>
                    </span>
                    <span className="block text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">
                      {resource.title}
                    </span>
                    {(resource.author || resource.org || resource.year) && (
                      <span className="block text-sm text-zinc-500">
                        {[resource.author, resource.org, resource.year].filter(Boolean).join(" · ")}
                      </span>
                    )}
                    <span className="block text-[15px] leading-7 text-zinc-600 dark:text-zinc-300">{resource.blurb}</span>
                    <span className="block text-sm leading-6 text-teal-800/90 dark:text-teal-200/90">
                      <span className="font-semibold">Why here: </span>
                      {resource.why}
                    </span>
                    <span className="flex flex-wrap gap-1.5 pt-1">
                      {resource.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-zinc-200 px-2 py-0.5 text-[11px] text-zinc-500 dark:border-zinc-700 dark:text-zinc-400"
                        >
                          {tag}
                        </span>
                      ))}
                    </span>
                  </span>
                  <ExternalLink className="mt-1 hidden h-5 w-5 shrink-0 text-teal-700 transition-transform group-hover:translate-x-0.5 dark:text-teal-300 sm:block" />
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function FilterChip({
  children,
  active,
  onClick,
  tone = "kind",
}: {
  children: React.ReactNode;
  active: boolean;
  onClick: () => void;
  tone?: "kind" | "topic";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
        active
          ? tone === "kind"
            ? "bg-teal-600 text-white"
            : "bg-zinc-900 text-white dark:bg-white dark:text-zinc-950"
          : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
      )}
    >
      {children}
    </button>
  );
}
