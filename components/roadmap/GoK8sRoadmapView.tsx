"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  Check,
  CheckCircle2,
  Circle,
  Compass,
  Copy,
  Flame,
  Layers,
  LayoutGrid,
  List,
  Rocket,
  RotateCcw,
  ShieldAlert,
  Target,
} from "lucide-react";
import {
  auditRows,
  flagshipOptions,
  flagshipRequirements,
  hldArchitectures,
  interviewRounds,
  months,
  outreachPlaybook,
  resumePlaybook,
  sprintKpis,
  unknownFilterMoves,
  weeklySchedule,
  type AuditVerdict,
  type MonthPlan,
  type WeekTrack,
} from "@/lib/learn/go-k8s-roadmap";

type TabId = "audit" | "month-1" | "month-2" | "month-3" | "schedule";

const STORAGE_KEY = "go-k8s-3m-roadmap-gates-v1";
const EMPTY_GATES: Record<string, boolean> = {};
let cachedRawGates: string | null = null;
let cachedParsedGates: Record<string, boolean> = EMPTY_GATES;

function getGatesSnapshot(): Record<string, boolean> {
  if (typeof window === "undefined") return EMPTY_GATES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRawGates) return cachedParsedGates;
    cachedRawGates = raw;
    if (!raw) {
      cachedParsedGates = EMPTY_GATES;
      return cachedParsedGates;
    }
    const parsed = JSON.parse(raw) as Record<string, boolean>;
    cachedParsedGates = parsed && typeof parsed === "object" ? parsed : EMPTY_GATES;
    return cachedParsedGates;
  } catch {
    return EMPTY_GATES;
  }
}

function getServerGatesSnapshot(): Record<string, boolean> {
  return EMPTY_GATES;
}

function subscribeGates(callback: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener("go-k8s-gates-change", callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("go-k8s-gates-change", callback);
  };
}

const tabs: { id: TabId; label: string; shortLabel: string; sub: string }[] = [
  { id: "audit", label: "Audit & 4 Rounds", shortLabel: "Audit & Rounds", sub: "Keep / Cut / Add" },
  { id: "month-1", label: "Month 1 · Core & DB", shortLabel: "M1 · W1–W4", sub: "Go + Postgres + DSA" },
  { id: "month-2", label: "Month 2 · Flagship & K8s", shortLabel: "M2 · W5–W8", sub: "Build + HLD + Drills" },
  { id: "month-3", label: "Month 3 · Outreach & Offers", shortLabel: "M3 · W9–W12", sub: "Resume + Mocks + Loops" },
  { id: "schedule", label: "Schedule & Tracker", shortLabel: "22–26h Plan", sub: "Weekly Cadence & Gates" },
];

const verdictStyles: Record<AuditVerdict, string> = {
  keep: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70",
  accelerate: "bg-cyan-100 text-cyan-800 border-cyan-200 dark:bg-cyan-950/60 dark:text-cyan-300 dark:border-cyan-800/70",
  cut: "bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/70",
  split: "bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800/70",
  narrow: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70",
  add: "bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800/70",
};

const trackAccentStyles: Record<WeekTrack["accent"], { border: string; badge: string }> = {
  amber: {
    border: "border-l-amber-500",
    badge: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
  },
  cyan: {
    border: "border-l-cyan-500",
    badge: "bg-cyan-100 text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300",
  },
  sky: {
    border: "border-l-sky-500",
    badge: "bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300",
  },
  emerald: {
    border: "border-l-emerald-500",
    badge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
  },
  indigo: {
    border: "border-l-indigo-500",
    badge: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300",
  },
  rose: {
    border: "border-l-rose-500",
    badge: "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300",
  },
};

function RichText({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
          return (
            <code
              key={idx}
              className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[0.86em] text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
          return (
            <strong key={idx} className="font-semibold text-zinc-950 dark:text-white">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <span key={idx}>{part}</span>;
      })}
    </>
  );
}

function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable; ignore silently.
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 transition hover:border-emerald-400 hover:text-emerald-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:border-emerald-500 dark:hover:text-emerald-300"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
      <span>{copied ? "Copied" : label}</span>
    </button>
  );
}

function TabPanel({
  id,
  tabId,
  active,
  showAll,
  onBeforeMatch,
  children,
}: {
  id: string;
  tabId: string;
  active: boolean;
  showAll: boolean;
  onBeforeMatch: () => void;
  children: React.ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const isVisible = showAll || active;

  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    const handler = () => onBeforeMatch();
    el.addEventListener("beforematch", handler);
    return () => el.removeEventListener("beforematch", handler);
  }, [onBeforeMatch]);

  const hiddenAttr = isVisible ? {} : ({ hidden: "until-found" } as Record<string, unknown>);

  return (
    <div
      ref={panelRef}
      id={id}
      role={showAll ? undefined : "tabpanel"}
      aria-labelledby={showAll ? undefined : tabId}
      tabIndex={isVisible && !showAll ? 0 : undefined}
      {...hiddenAttr}
    >
      <div className="space-y-8">{children}</div>
    </div>
  );
}

function MonthSection({
  month,
  completedGates,
  onToggleGate,
}: {
  month: MonthPlan;
  completedGates: Record<string, boolean>;
  onToggleGate: (gateId: string) => void;
}) {
  const monthGateIds = month.weeks.flatMap((w) => w.exitGates.map((g) => g.id));
  const doneCount = monthGateIds.filter((id) => completedGates[id]).length;

  return (
    <section className="space-y-6">
      <div className="rounded-2xl border border-zinc-200 bg-gradient-to-br from-emerald-50/70 via-white to-cyan-50/50 p-5 dark:border-zinc-800 dark:from-emerald-950/25 dark:via-zinc-900 dark:to-cyan-950/20">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300">
                {month.label} · {month.weeksLabel}
              </span>
              <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                {doneCount}/{monthGateIds.length} gates cleared
              </span>
            </div>
            <h2 className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">{month.title}</h2>
            <p className="max-w-[75ch] text-sm leading-6 text-zinc-600 dark:text-zinc-300">{month.goal}</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {month.targets.map((target) => (
              <span
                key={target}
                className="rounded-lg border border-zinc-200/80 bg-white/90 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900/90 dark:text-zinc-200"
              >
                {target}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-5">
        {month.weeks.map((week) => {
          const weekDone = week.exitGates.filter((g) => completedGates[g.id]).length;
          const allDone = weekDone === week.exitGates.length;
          return (
            <article
              key={week.id}
              className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900/50"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 bg-zinc-50/70 px-5 py-3.5 dark:border-zinc-800 dark:bg-zinc-900/80">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-lg bg-zinc-900 px-2.5 py-1 font-mono text-xs font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900">
                    Week {week.weekNumber}
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-zinc-950 dark:text-white">{week.title}</h3>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">{week.theme}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-zinc-200 bg-white px-2.5 py-0.5 font-mono text-[11px] font-medium text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    {week.hours}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                      allDone
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300"
                        : "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                    }`}
                  >
                    {weekDone}/{week.exitGates.length} Gates
                  </span>
                </div>
              </div>

              <div className="grid gap-4 p-5 lg:grid-cols-3">
                {week.tracks.map((track) => {
                  const style = trackAccentStyles[track.accent];
                  return (
                    <div
                      key={track.area}
                      className={`flex flex-col justify-between rounded-xl border border-zinc-200 border-l-4 ${style.border} bg-zinc-50/40 p-4 dark:border-zinc-800 dark:bg-zinc-950/40`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold uppercase tracking-wide text-zinc-800 dark:text-zinc-200">
                            {track.area}
                          </span>
                          <span className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${style.badge}`}>
                            {track.target}
                          </span>
                        </div>
                        <ul className="space-y-1.5 text-[13.5px] leading-5 text-zinc-700 dark:text-zinc-300">
                          {track.topics.map((topic, ti) => (
                            <li key={ti} className="flex items-start gap-2">
                              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-zinc-400 dark:bg-zinc-500" />
                              <span>
                                <RichText text={topic} />
                              </span>
                            </li>
                          ))}
                        </ul>
                        {track.drillsOrArtifacts && track.drillsOrArtifacts.length > 0 && (
                          <div className="rounded-lg bg-white/80 px-2.5 py-2 text-xs leading-5 text-zinc-600 ring-1 ring-zinc-200/70 dark:bg-zinc-900/80 dark:text-zinc-300 dark:ring-zinc-800">
                            {track.drillsOrArtifacts.map((item, di) => (
                              <p key={di}>
                                <strong className="font-semibold text-zinc-900 dark:text-zinc-100">Verify: </strong>
                                <RichText text={item} />
                              </p>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="mt-3 pt-2">
                        <Link
                          href={track.href}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
                        >
                          <span>{track.linkLabel}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-zinc-200 bg-emerald-50/40 px-5 py-3.5 dark:border-zinc-800 dark:bg-emerald-950/15">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-emerald-800 dark:text-emerald-300">
                  Week {week.weekNumber} Exit Gates (Clear before moving on)
                </p>
                <div className="grid gap-2 md:grid-cols-3">
                  {week.exitGates.map((gate) => {
                    const checked = Boolean(completedGates[gate.id]);
                    return (
                      <button
                        key={gate.id}
                        type="button"
                        onClick={() => onToggleGate(gate.id)}
                        aria-pressed={checked}
                        className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-left text-xs leading-5 transition ${
                          checked
                            ? "border-emerald-300 bg-emerald-100/70 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-100"
                            : "border-zinc-200 bg-white text-zinc-700 hover:border-emerald-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-emerald-700"
                        }`}
                      >
                        {checked ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Circle className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400 dark:text-zinc-500" />
                        )}
                        <span className={checked ? "line-through decoration-emerald-500/60 opacity-85" : ""}>
                          <RichText text={gate.text} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function GoK8sRoadmapView() {
  const baseId = useId();
  const [activeTab, setActiveTab] = useState<TabId>("audit");
  const [showAll, setShowAll] = useState(false);
  const completedGates = useSyncExternalStore(subscribeGates, getGatesSnapshot, getServerGatesSnapshot);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const allGates = useMemo(
    () => months.flatMap((m) => m.weeks.flatMap((w) => w.exitGates)),
    []
  );
  const totalGates = allGates.length;
  const completedCount = allGates.filter((g) => completedGates[g.id]).length;
  const pct = totalGates > 0 ? Math.round((completedCount / totalGates) * 100) : 0;

  const toggleGate = useCallback((gateId: string) => {
    const current = getGatesSnapshot();
    const next = { ...current, [gateId]: !current[gateId] };
    try {
      const serialized = JSON.stringify(next);
      window.localStorage.setItem(STORAGE_KEY, serialized);
      cachedRawGates = serialized;
      cachedParsedGates = next;
      window.dispatchEvent(new Event("go-k8s-gates-change"));
    } catch {
      // Ignore storage errors.
    }
  }, []);

  const resetGates = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      cachedRawGates = null;
      cachedParsedGates = EMPTY_GATES;
      window.dispatchEvent(new Event("go-k8s-gates-change"));
    } catch {
      // Ignore storage errors.
    }
  }, []);

  function selectTab(nextTab: TabId) {
    setShowAll(false);
    setActiveTab(nextTab);
    const btn = tabRefs.current[nextTab];
    btn?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  function handleTabKeyDown(e: React.KeyboardEvent<HTMLButtonElement>, idx: number) {
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabs.length;
    else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = tabs.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const target = tabs[nextIdx];
      selectTab(target.id);
      tabRefs.current[target.id]?.focus();
    }
  }

  const month1 = months[0];
  const month2 = months[1];
  const month3 = months[2];

  return (
    <div className="mx-auto min-w-0 max-w-6xl space-y-8 pb-16">
      {/* Executive Header */}
      <header className="space-y-5 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/60">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700 dark:text-emerald-400">
            <Flame className="h-3.5 w-3.5" />
            3-Month Intensive Sprint · 2 YOE Go + Backend Switch
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              aria-pressed={showAll}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-700 transition hover:border-emerald-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
            >
              {showAll ? <LayoutGrid className="h-3.5 w-3.5" /> : <List className="h-3.5 w-3.5" />}
              <span>{showAll ? "Switch to Tabbed View" : "Expand Full 12-Week View"}</span>
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
            3-Month Go + Kubernetes + Backend Intensive Roadmap
          </h1>
          <p className="max-w-[78ch] text-[15px] leading-6 text-zinc-600 dark:text-zinc-300">
            Product companies and Series B+ startups hiring Go engineers at 2 YOE run four rounds:{" "}
            <strong className="font-semibold text-zinc-900 dark:text-white">DSA (Python)</strong>,{" "}
            <strong className="font-semibold text-zinc-900 dark:text-white">Go internals &amp; concurrency</strong>,{" "}
            <strong className="font-semibold text-zinc-900 dark:text-white">PostgreSQL + 50/50 LLD or machine coding</strong>, and{" "}
            <strong className="font-semibold text-zinc-900 dark:text-white">introductory HLD</strong>. This sprint compresses the old 6-month plan into 12 high-signal weeks.
          </p>
        </div>

        {/* 4 Sprint KPIs */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {sprintKpis.map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-xl border border-zinc-200 bg-zinc-50/70 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950/60"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500 dark:text-zinc-400">
                {kpi.label}
              </p>
              <p className="mt-0.5 text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">{kpi.value}</p>
              <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">{kpi.sub}</p>
            </div>
          ))}
        </div>

        {/* Interactive Progress Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200/80 bg-emerald-50/60 px-4 py-2.5 dark:border-emerald-900/60 dark:bg-emerald-950/25">
          <div className="flex min-w-[240px] flex-1 items-center gap-3">
            <span className="text-xs font-semibold text-emerald-900 dark:text-emerald-200">
              Exit Gate Progress: {completedCount}/{totalGates} ({pct}%)
            </span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-emerald-200/70 dark:bg-emerald-950">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all duration-300 dark:bg-emerald-400"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
          {completedCount > 0 && (
            <button
              type="button"
              onClick={resetGates}
              className="inline-flex items-center gap-1 text-xs font-medium text-zinc-600 hover:text-rose-600 dark:text-zinc-400 dark:hover:text-rose-400"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </header>

      {/* Accessible Single-Row Scrollable Tablist */}
      {!showAll && (
        <nav aria-label="Roadmap phases" className="border-b border-zinc-200 dark:border-zinc-800">
          <div
            role="tablist"
            aria-label="3-Month Intensive Roadmap Sections"
            className="flex overflow-x-auto"
          >
            {tabs.map((tab, idx) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[tab.id] = el;
                  }}
                  id={`${baseId}-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => selectTab(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`relative flex shrink-0 flex-col items-start px-4 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-emerald-500 ${
                    selected
                      ? "text-emerald-700 after:absolute after:inset-x-0 after:bottom-0 after:border-b-[3px] after:border-emerald-600 dark:text-emerald-300 dark:after:border-emerald-400"
                      : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-200"
                  }`}
                >
                  <span className="text-sm font-semibold">{tab.label}</span>
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400">{tab.sub}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* TAB 1: Audit, 4 Interview Rounds & Unknown-Company Filter */}
      <TabPanel
        id={`${baseId}-panel-audit`}
        tabId={`${baseId}-tab-audit`}
        active={activeTab === "audit"}
        showAll={showAll}
        onBeforeMatch={() => selectTab("audit")}
      >
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-zinc-950 dark:text-white">
                Audit of Your Current Plan (Keep, Cut, Split, Narrow &amp; Add)
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Every hour cut from redundant beginner courses or SRE trivia buys depth in Go concurrency, PostgreSQL, HLD, and proof of work.
              </p>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {auditRows.map((row) => (
              <div
                key={row.area}
                className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-zinc-950 dark:text-white">{row.area}</span>
                      <span className="text-xs text-zinc-500 dark:text-zinc-400">({row.currentApproach})</span>
                    </div>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${verdictStyles[row.verdict]}`}
                    >
                      {row.verdictLabel}
                    </span>
                  </div>
                  <p className="text-[13.5px] leading-6 text-zinc-700 dark:text-zinc-300">
                    <RichText text={row.fix} />
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-2.5 dark:border-zinc-800/80">
                  <span className="font-mono text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                    Impact: {row.impact}
                  </span>
                  {row.href && row.linkLabel && (
                    <Link
                      href={row.href}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
                    >
                      <span>{row.linkLabel}</span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4 Interview Rounds */}
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-zinc-950 dark:text-white">
              The 4 Rounds at Product Companies &amp; Series B+ Startups (2 YOE)
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Calibrate every study block to what interviewers actually score in each round.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {interviewRounds.map((item) => (
              <div
                key={item.round}
                className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-md bg-zinc-900 px-2 py-0.5 font-mono text-xs font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900">
                      {item.round} · {item.duration}
                    </span>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                      {item.language}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-zinc-950 dark:text-white">{item.title}</h3>
                  <ul className="space-y-1.5 text-[13.5px] leading-5 text-zinc-700 dark:text-zinc-300">
                    {item.whatTheyTest.map((line, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-emerald-500" />
                        <span>
                          <RichText text={line} />
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className="rounded-lg bg-zinc-50 px-3 py-2 text-xs leading-5 text-zinc-600 dark:bg-zinc-950/60 dark:text-zinc-300">
                    <strong className="font-semibold text-zinc-900 dark:text-white">Pass Bar: </strong>
                    {item.passBar}
                  </p>
                </div>
                <div className="mt-3 pt-2">
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
                  >
                    <span>{item.linkLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Beating the Unknown Company Filter */}
        <section className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5 dark:border-amber-900/60 dark:bg-amber-950/20">
          <div className="mb-4 flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-amber-700 dark:text-amber-400" />
            <h2 className="text-lg font-semibold text-zinc-950 dark:text-white">
              Beating the &ldquo;Unknown Company&rdquo; Filter
            </h2>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {unknownFilterMoves.map((move) => (
              <div
                key={move.title}
                className="rounded-xl border border-amber-200/80 bg-white/90 p-4 dark:border-amber-900/50 dark:bg-zinc-900/80"
              >
                <h3 className="text-sm font-semibold text-zinc-950 dark:text-white">{move.title}</h3>
                <p className="mt-1.5 text-[13px] leading-5 text-zinc-700 dark:text-zinc-300">
                  <RichText text={move.detail} />
                </p>
              </div>
            ))}
          </div>
        </section>
      </TabPanel>

      {/* TAB 2: MONTH 1 */}
      <TabPanel
        id={`${baseId}-panel-month-1`}
        tabId={`${baseId}-tab-month-1`}
        active={activeTab === "month-1"}
        showAll={showAll}
        onBeforeMatch={() => selectTab("month-1")}
      >
        <MonthSection month={month1} completedGates={completedGates} onToggleGate={toggleGate} />
      </TabPanel>

      {/* TAB 3: MONTH 2 */}
      <TabPanel
        id={`${baseId}-panel-month-2`}
        tabId={`${baseId}-tab-month-2`}
        active={activeTab === "month-2"}
        showAll={showAll}
        onBeforeMatch={() => selectTab("month-2")}
      >
        <MonthSection month={month2} completedGates={completedGates} onToggleGate={toggleGate} />

        {/* Flagship Options + Checklist */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Rocket className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-lg font-semibold text-zinc-950 dark:text-white">
              Pick ONE Flagship Go + K8s System (Blank Editor -&gt; k6 Benchmarked)
            </h3>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            {flagshipOptions.map((opt) => (
              <div
                key={opt.name}
                className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/50"
              >
                <div className="space-y-2.5">
                  <h4 className="text-sm font-semibold text-zinc-950 dark:text-white">{opt.name}</h4>
                  <p className="text-xs leading-5 text-zinc-600 dark:text-zinc-400">{opt.fit}</p>
                  <ul className="space-y-1.5 text-[13px] leading-5 text-zinc-700 dark:text-zinc-300">
                    {opt.corePrimitives.map((p, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-emerald-500" />
                        <span>
                          <RichText text={p} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="mt-3 rounded-lg bg-emerald-50/70 px-3 py-2 font-mono text-[11.5px] leading-5 text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
                  {opt.benchmarkTarget}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-zinc-700 dark:text-zinc-300">
              Non-Negotiable Production Checklist for Your Flagship Repo
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {flagshipRequirements.map((req, i) => (
                <div key={i} className="flex items-start gap-2 text-[13px] leading-5 text-zinc-700 dark:text-zinc-300">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>
                    <RichText text={req} />
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 8 Core HLD Architectures */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Layers className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              <h3 className="text-lg font-semibold text-zinc-950 dark:text-white">
                8 Core HLD Architectures (Month 2 Checklist)
              </h3>
            </div>
            <Link
              href="/hld"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
            >
              <span>Open HLD Book</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {hldArchitectures.map((sys) => (
              <Link
                key={sys.num}
                href={sys.href}
                className="group rounded-xl border border-zinc-200 bg-white p-3.5 transition hover:border-indigo-400 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-indigo-600"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                    HLD #{sys.num}
                  </span>
                  <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10.5px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                    {sys.primitives}
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-zinc-950 group-hover:text-indigo-700 dark:text-white dark:group-hover:text-indigo-300">
                  {sys.name}
                </p>
                <p className="mt-1 text-xs leading-5 text-zinc-600 dark:text-zinc-400">
                  <RichText text={sys.focus} />
                </p>
              </Link>
            ))}
          </div>
        </section>
      </TabPanel>

      {/* TAB 4: MONTH 3 */}
      <TabPanel
        id={`${baseId}-panel-month-3`}
        tabId={`${baseId}-tab-month-3`}
        active={activeTab === "month-3"}
        showAll={showAll}
        onBeforeMatch={() => selectTab("month-3")}
      >
        <MonthSection month={month3} completedGates={completedGates} onToggleGate={toggleGate} />

        {/* Resume Rewrite & Outreach Playbook */}
        <section className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-zinc-950 dark:text-white">
                Week 9 Resume Rewrite &amp; Honest Scale Narrative
              </h3>
              <CopyButton text={resumePlaybook.scaleScript} label="Copy Script" />
            </div>
            <div className="space-y-3">
              {resumePlaybook.rewrites.map((rw, idx) => (
                <div key={idx} className="space-y-1.5 rounded-xl border border-zinc-200 p-3.5 dark:border-zinc-800">
                  <p className="text-xs leading-5 text-rose-700 dark:text-rose-300">
                    <strong>Skip:</strong> {rw.bad}
                  </p>
                  <p className="text-xs leading-5 text-emerald-800 dark:text-emerald-300">
                    <strong>Write:</strong> {rw.good}
                  </p>
                </div>
              ))}
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5 text-xs leading-5 text-zinc-800 dark:border-amber-900/60 dark:bg-amber-950/20 dark:text-zinc-200">
              <p className="mb-1 font-semibold text-amber-900 dark:text-amber-300">
                When asked about production traffic scale:
              </p>
              <p className="italic">{resumePlaybook.scaleScript}</p>
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-zinc-950 dark:text-white">
                Direct Cold Outreach Playbook (Skip Easy Apply)
              </h3>
              <CopyButton text={outreachPlaybook.coldMessageTemplate} label="Copy DM" />
            </div>
            <ul className="space-y-1.5 text-xs leading-5 text-zinc-700 dark:text-zinc-300">
              {outreachPlaybook.targets.map((t, i) => (
                <li key={i} className="flex items-start gap-2">
                  <Target className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
            <pre className="overflow-x-auto whitespace-pre-wrap rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 font-mono text-[12px] leading-5 text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
              {outreachPlaybook.coldMessageTemplate}
            </pre>
          </div>
        </section>
      </TabPanel>

      {/* TAB 5: SCHEDULE & TRACKER */}
      <TabPanel
        id={`${baseId}-panel-schedule`}
        tabId={`${baseId}-tab-schedule`}
        active={activeTab === "schedule"}
        showAll={showAll}
        onBeforeMatch={() => selectTab("schedule")}
      >
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-lg font-semibold text-zinc-950 dark:text-white">
              Intensive Weekly Schedule ({weeklySchedule.totalHours})
            </h2>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {weeklySchedule.blocks.map((block) => (
              <div
                key={block.day}
                className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-emerald-700 dark:text-emerald-400">
                  {block.duration}
                </p>
                <h3 className="mt-1 text-base font-semibold text-zinc-950 dark:text-white">{block.day}</h3>
                <div className="mt-4 space-y-3">
                  {block.split.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-950/50"
                    >
                      <p className="text-xs font-semibold text-zinc-950 dark:text-white">{item.label}</p>
                      <p className="mt-1 text-[13px] leading-5 text-zinc-600 dark:text-zinc-300">{item.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 12-Week Gate Overview Matrix */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Compass className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
            <h3 className="text-lg font-semibold text-zinc-950 dark:text-white">
              12-Week Gate Tracker (Click any week to jump)
            </h3>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {months.flatMap((m) =>
              m.weeks.map((w) => {
                const done = w.exitGates.filter((g) => completedGates[g.id]).length;
                const allDone = done === w.exitGates.length;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => selectTab(m.id)}
                    className={`rounded-xl border p-3.5 text-left transition hover:border-emerald-400 ${
                      allDone
                        ? "border-emerald-300 bg-emerald-50/60 dark:border-emerald-800 dark:bg-emerald-950/25"
                        : "border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                        {m.label} · W{w.weekNumber}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold ${
                          allDone
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                            : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                        }`}
                      >
                        {done}/{w.exitGates.length}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs font-medium leading-4 text-zinc-700 dark:text-zinc-300">
                      {w.title}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </section>
      </TabPanel>
    </div>
  );
}
