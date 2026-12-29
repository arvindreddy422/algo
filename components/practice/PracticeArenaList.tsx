"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Flame,
  RotateCcw,
  Search,
  Sparkles,
  Star,
} from "lucide-react";
import { DifficultyBadge } from "@/features/study/components/DifficultyBadge";
import { isDueReview, REVIEW_CONFIDENCE_LABELS } from "@/features/study/schedule";
import type {
  PracticeProblem,
  PracticeProgressRecord,
  PracticeTier,
  PracticeTrack,
} from "@/lib/practice/types";
import type { ConfidenceLevel } from "@/types";

type FilterTab = "all" | "due" | "low-rating" | "solved" | "bookmarked" | "pending";

const TIERS: ("All" | PracticeTier)[] = ["All", "Beginner", "Intermediate", "Advanced", "Capstone"];

const tierStyles: Record<PracticeTier, string> = {
  Beginner: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300",
  Intermediate: "bg-sky-100 text-sky-800 dark:bg-sky-950/70 dark:text-sky-300",
  Advanced: "bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300",
  Capstone: "bg-violet-100 text-violet-800 dark:bg-violet-950/70 dark:text-violet-300",
};

function formatDuration(seconds: number): string {
  if (!seconds || seconds <= 0) return "—";
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs.toString().padStart(2, "0")}s`;
}

function formatReviewBadge(progress: PracticeProgressRecord): { text: string; tone: string } | null {
  if (progress.status === "review") {
    return { text: "Needs Review", tone: "bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300" };
  }
  if (progress.status !== "solved" || !progress.reviewDate) return null;

  const due = isDueReview({ status: progress.status, reviewDate: progress.reviewDate });
  if (due) {
    return { text: "Due for Revision", tone: "bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300" };
  }
  const diffDays = Math.max(
    1,
    Math.ceil((new Date(progress.reviewDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
  );
  return {
    text: `Rev in ${diffDays}d`,
    tone: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300",
  };
}

export function PracticeArenaList({
  track,
  title,
  subtitle,
  eyebrow,
  baseHref,
  referenceLinks,
  domainOptions,
  prerequisitesBanner,
  problems,
  progressMap,
}: {
  track: PracticeTrack;
  title: string;
  subtitle: string;
  eyebrow: string;
  baseHref: string;
  referenceLinks: { label: string; href: string }[];
  domainOptions?: string[];
  prerequisitesBanner?: {
    href: string;
    badge: string;
    title: string;
    description: string;
    cta: string;
  };
  problems: PracticeProblem[];
  progressMap: Record<string, PracticeProgressRecord>;
}) {
  const [tab, setTab] = useState<FilterTab>("all");
  const [tierFilter, setTierFilter] = useState<"All" | PracticeTier>("All");
  const [domainFilter, setDomainFilter] = useState<string>("All");
  const [ratingFilter, setRatingFilter] = useState<0 | ConfidenceLevel>(0);
  const [query, setQuery] = useState("");

  const merged = useMemo(
    () =>
      problems.map((p) => ({
        problem: p,
        progress: progressMap[p.slug] ?? {
          track,
          slug: p.slug,
          status: "pending" as const,
          attempts: 0,
          observations: "",
          approach: "",
          whatToUse: "",
          whatToAvoid: "",
          sketch: "",
          solveTime: 0,
          solvedAt: null,
          reviewDate: null,
          confidence: null,
        },
      })),
    [problems, progressMap, track]
  );

  const stats = useMemo(() => {
    const solved = merged.filter((x) => x.progress.status === "solved");
    const due = merged.filter(
      (x) =>
        x.progress.status === "review" ||
        isDueReview({ status: x.progress.status, reviewDate: x.progress.reviewDate })
    );
    const lowRating = solved.filter((x) => (x.progress.confidence ?? 5) <= 3);
    const bookmarked = merged.filter((x) => x.progress.status === "bookmarked");
    const pending = merged.filter((x) => x.progress.status === "pending");
    const rated = solved.filter((x) => x.progress.confidence != null);
    const avgRating =
      rated.length > 0
        ? (rated.reduce((sum, x) => sum + (x.progress.confidence ?? 0), 0) / rated.length).toFixed(1)
        : "—";

    return {
      total: merged.length,
      solvedCount: solved.length,
      dueCount: due.length,
      lowRatingCount: lowRating.length,
      bookmarkedCount: bookmarked.length,
      pendingCount: pending.length,
      avgRating,
    };
  }, [merged]);

  const todaysPick = useMemo(() => {
    const due = merged.find((x) =>
      isDueReview({ status: x.progress.status, reviewDate: x.progress.reviewDate })
    );
    if (due) return { item: due, reason: "Due for Spaced Revision" };

    const explicitReview = merged.find((x) => x.progress.status === "review");
    if (explicitReview) return { item: explicitReview, reason: "Marked Needs Review" };

    const lowRated = merged.find(
      (x) => x.progress.status === "solved" && (x.progress.confidence ?? 5) <= 2
    );
    if (lowRated) return { item: lowRated, reason: "Low Confidence Rating (1–2)" };

    const nextPending = merged.find((x) => x.progress.status === "pending");
    if (nextPending) return { item: nextPending, reason: "Next Daily Problem" };

    return merged[0] ? { item: merged[0], reason: "Practice Again" } : null;
  }, [merged]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return merged.filter(({ problem, progress }) => {
      if (tab === "due") {
        const isDue =
          progress.status === "review" ||
          isDueReview({ status: progress.status, reviewDate: progress.reviewDate });
        if (!isDue) return false;
      } else if (tab === "low-rating") {
        if (!(progress.confidence != null && progress.confidence <= 3)) return false;
      } else if (tab === "solved") {
        if (progress.status !== "solved") return false;
      } else if (tab === "bookmarked") {
        if (progress.status !== "bookmarked") return false;
      } else if (tab === "pending") {
        if (progress.status !== "pending") return false;
      }

      if (tierFilter !== "All" && problem.tier !== tierFilter) return false;
      if (domainFilter !== "All" && problem.domain !== domainFilter) return false;
      if (ratingFilter !== 0 && progress.confidence !== ratingFilter) return false;

      if (q) {
        const haystack = [
          problem.title,
          problem.summary,
          problem.tier,
          problem.domain ?? "",
          ...problem.topics,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [merged, tab, tierFilter, domainFilter, ratingFilter, query]);

  const filterTabs: { id: FilterTab; label: string; count: number }[] = [
    { id: "all", label: "All Problems", count: stats.total },
    { id: "due", label: "Due Revision", count: stats.dueCount },
    { id: "low-rating", label: "Low Rating (★1–3)", count: stats.lowRatingCount },
    { id: "solved", label: "Completed", count: stats.solvedCount },
    { id: "bookmarked", label: "Bookmarked", count: stats.bookmarkedCount },
    { id: "pending", label: "Pending", count: stats.pendingCount },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-16">
      {/* Header */}
      <header className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/60">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700 dark:text-emerald-400">
              <Flame className="h-3.5 w-3.5" />
              {eyebrow}
            </span>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
              {title}
            </h1>
            <p className="max-w-[74ch] text-[14.5px] leading-6 text-zinc-600 dark:text-zinc-300">
              {subtitle}
            </p>
          </div>

          {todaysPick && (
            <Link
              href={`${baseHref}/${todaysPick.item.problem.slug}`}
              className="group flex shrink-0 flex-col rounded-xl bg-emerald-600 px-4 py-3 text-white shadow-sm transition hover:bg-emerald-700"
            >
              <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-100">
                <Sparkles className="h-3.5 w-3.5" />
                {todaysPick.reason}
              </span>
              <span className="mt-0.5 flex items-center gap-2 text-sm font-semibold">
                <span>
                  #{todaysPick.item.problem.number} {todaysPick.item.problem.title}
                </span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          )}
        </div>

        {/* KPI Cards */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950/60">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500 dark:text-zinc-400">
              Completed
            </p>
            <p className="mt-0.5 text-xl font-semibold text-zinc-950 dark:text-white">
              {stats.solvedCount} / {stats.total}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950/60">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500 dark:text-zinc-400">
              Due for Revision
            </p>
            <p className="mt-0.5 text-xl font-semibold text-rose-600 dark:text-rose-400">
              {stats.dueCount}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950/60">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500 dark:text-zinc-400">
              Low Rating (★1–3)
            </p>
            <p className="mt-0.5 text-xl font-semibold text-amber-600 dark:text-amber-400">
              {stats.lowRatingCount}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950/60">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500 dark:text-zinc-400">
              Average Rating
            </p>
            <p className="mt-0.5 text-xl font-semibold text-emerald-600 dark:text-emerald-400">
              {stats.avgRating} / 5
            </p>
          </div>
        </div>

        {/* Study Reference Links */}
        <div className="flex flex-wrap items-center gap-2 border-t border-zinc-200 pt-3 dark:border-zinc-800">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Study References:
          </span>
          {referenceLinks.map((ref) => (
            <Link
              key={ref.href}
              href={ref.href}
              className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-700 transition hover:border-emerald-400 hover:text-emerald-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:border-emerald-500"
            >
              {ref.label}
            </Link>
          ))}
        </div>
      </header>

      {prerequisitesBanner && (
        <Link
          href={prerequisitesBanner.href}
          className="group flex flex-col justify-between gap-3 rounded-2xl border border-sky-200 bg-sky-50/70 p-4 transition hover:border-sky-400 dark:border-sky-900/60 dark:bg-sky-950/25 dark:hover:border-sky-600 sm:flex-row sm:items-center"
        >
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-sky-800 dark:bg-sky-900/60 dark:text-sky-300">
              {prerequisitesBanner.badge}
            </span>
            <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">
              {prerequisitesBanner.title}
            </h2>
            <p className="text-xs leading-5 text-zinc-600 dark:text-zinc-300">
              {prerequisitesBanner.description}
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white transition group-hover:bg-sky-700">
            <span>{prerequisitesBanner.cta}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>
      )}

      {/* Filters */}
      <section className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="flex flex-wrap items-center gap-1.5 border-b border-zinc-200 pb-3 dark:border-zinc-800">
          {filterTabs.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                    : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                }`}
              >
                <span>{t.label}</span>
                <span className="font-mono text-[11px] opacity-80">({t.count})</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {TIERS.map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setTierFilter(tier)}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                  tierFilter === tier
                    ? "border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                    : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                }`}
              >
                {tier}
              </button>
            ))}
          </div>

          {domainOptions && domainOptions.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {["All", ...domainOptions].map((dom) => (
                <button
                  key={dom}
                  type="button"
                  onClick={() => setDomainFilter(dom)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                    domainFilter === dom
                      ? "border-sky-500 bg-sky-50 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300"
                      : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                  }`}
                >
                  {dom === "All" ? "All Domains" : dom}
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by confidence rating"
              value={ratingFilter}
              onChange={(e) => setRatingFilter(Number(e.target.value) as 0 | ConfidenceLevel)}
              className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            >
              <option value={0}>All Ratings</option>
              <option value={1}>★1 · No Idea (1d)</option>
              <option value={2}>★2 · Struggled (3d)</option>
              <option value={3}>★3 · Needed Hint (7d)</option>
              <option value={4}>★4 · Good (14d)</option>
              <option value={5}>★5 · Mastered (30d)</option>
            </select>

            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-zinc-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by title or pattern..."
                className="w-56 rounded-lg border border-zinc-200 bg-white py-1.5 pl-8 pr-3 text-xs text-zinc-800 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Problem List */}
      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-300 p-10 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
            No problems match the current filter. Try switching to <strong>All Problems</strong> or clearing the search box.
          </div>
        ) : (
          filtered.map(({ problem, progress }) => {
            const revBadge = formatReviewBadge(progress);
            const confMeta =
              progress.confidence != null ? REVIEW_CONFIDENCE_LABELS[progress.confidence] : null;
            const isDue =
              progress.status === "review" ||
              isDueReview({ status: progress.status, reviewDate: progress.reviewDate });

            return (
              <div
                key={problem.slug}
                className="flex flex-col justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-4 transition hover:border-emerald-400 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-emerald-600 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                      #{String(problem.number).padStart(2, "0")}
                    </span>
                    <span className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${tierStyles[problem.tier]}`}>
                      {problem.tier}
                    </span>
                    {problem.domain && (
                      <span className="rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700 dark:bg-sky-950/60 dark:text-sky-300">
                        {problem.domain}
                      </span>
                    )}
                    <DifficultyBadge difficulty={problem.difficulty} />
                    <span className="inline-flex items-center gap-1 rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-[11px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                      <Clock className="h-3 w-3" />
                      {problem.timeboxMinutes}m
                    </span>
                    <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                      {problem.hints.length} hint levels
                    </span>
                    {revBadge && (
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${revBadge.tone}`}>
                        {revBadge.text}
                      </span>
                    )}
                    {progress.status === "bookmarked" && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
                        <Bookmark className="h-3 w-3" />
                        Bookmarked
                      </span>
                    )}
                  </div>

                  <Link
                    href={`${baseHref}/${problem.slug}`}
                    className="block text-base font-semibold text-zinc-950 hover:text-emerald-700 dark:text-white dark:hover:text-emerald-400"
                  >
                    {problem.title}
                  </Link>
                  <p className="text-[13px] leading-5 text-zinc-600 dark:text-zinc-400">{problem.summary}</p>

                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {problem.topics.map((topic) => (
                      <span
                        key={topic}
                        className="rounded bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex shrink-0 flex-row items-center justify-between gap-3 border-t border-zinc-100 pt-3 dark:border-zinc-800 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                  <div className="flex items-center gap-2 text-xs">
                    {progress.status === "solved" && (
                      <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Solved ({progress.attempts}×)
                      </span>
                    )}
                    {confMeta && progress.confidence != null && (
                      <span
                        className={`inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2 py-0.5 font-mono text-[11px] font-semibold dark:border-zinc-700 ${confMeta.color}`}
                      >
                        <Star className="h-3 w-3" />
                        {progress.confidence}/5 · {confMeta.text}
                      </span>
                    )}
                    {progress.solveTime > 0 && (
                      <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                        {formatDuration(progress.solveTime)}
                      </span>
                    )}
                  </div>

                  <Link
                    href={`${baseHref}/${problem.slug}`}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                      isDue
                        ? "bg-rose-600 text-white hover:bg-rose-700"
                        : progress.status === "solved"
                        ? "border border-zinc-200 bg-zinc-50 text-zinc-800 hover:border-emerald-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                        : "bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
                    }`}
                  >
                    {isDue ? (
                      <>
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Revise Now</span>
                      </>
                    ) : (
                      <>
                        <span>{progress.status === "solved" ? "Open / Re-solve" : "Solve Problem"}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </>
                    )}
                  </Link>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
