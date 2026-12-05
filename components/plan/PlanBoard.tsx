"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, ChevronUp, Flame, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  PLAN_DAYS,
  bestStreak,
  cheerForDay,
  completedDayCount,
  completionFlags,
  currentStreak,
  dayTone,
  doneCount,
  formatPlanDate,
  formatPlanDay,
  isPlanDate,
  nextMilestone,
  planDate,
  planDayIndex,
  todayString,
  weekdayInitial,
  type DayTone,
  type PlanBoard as PlanBoardData,
  type PlanCheck,
  type PlanItem,
} from "@/lib/planDays";

const SUGGESTIONS = ["Solve one problem", "Read 10 pages", "Exercise", "Review notes"];

const inputClass =
  "w-full min-w-0 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-500";

const TONE: Record<DayTone, string> = {
  complete: "border-emerald-600 bg-emerald-600 text-white",
  current: "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900",
  partial: "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200",
  missed: "border-zinc-200 bg-zinc-100 text-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-500",
  upcoming: "border-dashed border-zinc-300 text-zinc-400 dark:border-zinc-700",
  empty: "border-zinc-200 bg-white text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950",
};

function Ring({ done, total }: { done: number; total: number }) {
  const size = 76;
  const stroke = 7;
  const radius = (size - stroke) / 2;
  const circ = 2 * Math.PI * radius;
  const pct = total === 0 ? 0 : done / total;
  return (
    <div className="relative h-[76px] w-[76px] shrink-0" aria-hidden>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className="stroke-zinc-200 dark:stroke-zinc-800"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          className="stroke-emerald-500 motion-safe:transition-[stroke-dashoffset] motion-safe:duration-500"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - pct)}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-zinc-900 dark:text-zinc-50">
        {total === 0 ? "–" : `${Math.round(pct * 100)}%`}
      </div>
    </div>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-zinc-400">{children}</span>;
}

export function PlanBoard() {
  const [today, setToday] = useState<string | null>(null);
  const [plan, setPlan] = useState<PlanBoardData | null>(null);
  const [items, setItems] = useState<PlanItem[]>([]);
  const [checks, setChecks] = useState<PlanCheck[]>([]);
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<number | null>(null);
  const [editingList, setEditingList] = useState(false);
  const [draft, setDraft] = useState("");
  const [adding, setAdding] = useState(false);
  const [renameId, setRenameId] = useState<number | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [titleDraft, setTitleDraft] = useState<string | null>(null);
  const [startDraft, setStartDraft] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [busy, setBusy] = useState(false);
  const [cheer, setCheer] = useState<string | null>(null);
  const [noteState, setNoteState] = useState<"" | "saving" | "saved">("");
  const pending = useRef(new Set<string>());
  const noteTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cheerTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(async () => {
    setError("");
    try {
      const res = await fetch("/api/plan");
      if (res.status === 401) {
        setError("Sign in again to use the 21-day plan.");
        return;
      }
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.error || "Could not load the plan.");
        return;
      }
      const body = await res.json();
      setPlan(body.plan);
      setItems(Array.isArray(body.items) ? body.items : []);
      setChecks(Array.isArray(body.checks) ? body.checks : []);
      const nextNotes: Record<number, string> = {};
      if (Array.isArray(body.notes)) {
        for (const note of body.notes) nextNotes[note.day] = note.note ?? "";
      }
      setNotes(nextNotes);
    } catch {
      setError("Could not load the plan.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setToday(todayString());
    void load();
  }, [load]);

  useEffect(() => {
    return () => {
      if (noteTimer.current) clearTimeout(noteTimer.current);
      if (cheerTimer.current) clearTimeout(cheerTimer.current);
    };
  }, []);

  const itemIds = useMemo(() => items.map((item) => item.id), [items]);
  const flags = useMemo(() => completionFlags(itemIds, checks), [itemIds, checks]);
  const todayIndex = plan?.startDate && today ? planDayIndex(plan.startDate, today) : null;
  const activeDay = useMemo(() => {
    if (todayIndex == null) return 1;
    if (selected != null) return selected;
    if (todayIndex < 1) return 1;
    if (todayIndex > PLAN_DAYS) return PLAN_DAYS;
    return todayIndex;
  }, [selected, todayIndex]);

  useEffect(() => {
    if (!plan?.startDate) return;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || target?.isContentEditable) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      setSelected((current) => {
        const base = current ?? activeDay;
        return event.key === "ArrowLeft" ? Math.max(1, base - 1) : Math.min(PLAN_DAYS, base + 1);
      });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeDay, plan?.startDate]);

  const showCheer = (day: number) => {
    setCheer(cheerForDay(day));
    if (cheerTimer.current) clearTimeout(cheerTimer.current);
    cheerTimer.current = setTimeout(() => setCheer(null), 2800);
  };

  const addItem = async (title: string) => {
    const cleaned = title.trim();
    if (!cleaned) return;
    setAdding(true);
    setError("");
    try {
      const res = await fetch("/api/plan/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: cleaned }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(body.error || "Could not add that.");
        return;
      }
      setItems((current) => [...current, body].sort((a, b) => a.position - b.position));
      setDraft("");
    } finally {
      setAdding(false);
    }
  };

  const renameItem = async (id: number) => {
    const title = renameValue.trim();
    if (!title) return;
    const res = await fetch(`/api/plan/items/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(body.error || "Could not rename that.");
      return;
    }
    setItems((current) => current.map((item) => (item.id === id ? { ...item, title: body.title } : item)));
    setRenameId(null);
  };

  const moveItem = async (id: number, direction: "up" | "down") => {
    const res = await fetch(`/api/plan/items/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ direction }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(body.error || "Could not reorder that.");
      return;
    }
    if (Array.isArray(body.items)) setItems(body.items);
  };

  const deleteItem = async (id: number) => {
    const res = await fetch(`/api/plan/items/${id}`, { method: "DELETE" });
    if (!res.ok) {
      setError("Could not delete that.");
      return;
    }
    setItems((current) => current.filter((item) => item.id !== id));
    setChecks((current) => current.filter((check) => check.itemId !== id));
    setConfirmDeleteId(null);
    setRenameId(null);
  };

  const savePlan = async (patch: { title?: string; startDate?: string }) => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/plan", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(body.error || "Could not update the plan.");
        return false;
      }
      setPlan(body.plan);
      setTitleDraft(null);
      return true;
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (itemId: number, day: number) => {
    const key = `${itemId}:${day}`;
    if (pending.current.has(key)) return;
    pending.current.add(key);
    const wasDone = checks.some((check) => check.itemId === itemId && check.day === day);
    const wasComplete = flags[day - 1] === true;
    setChecks((current) => {
      const without = current.filter((check) => !(check.itemId === itemId && check.day === day));
      return wasDone ? without : [...without, { itemId, day }];
    });
    const nextDone = doneCount(
      wasDone
        ? checks.filter((check) => !(check.itemId === itemId && check.day === day))
        : [...checks, { itemId, day }],
      itemIds,
      day
    );
    if (!wasDone && !wasComplete && itemIds.length > 0 && nextDone === itemIds.length) showCheer(day);
    try {
      const res = await fetch(`/api/plan/days/${day}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId, done: !wasDone }),
      });
      if (!res.ok) throw new Error("save failed");
    } catch {
      setChecks((current) => {
        const without = current.filter((check) => !(check.itemId === itemId && check.day === day));
        return wasDone ? [...without, { itemId, day }] : without;
      });
      setCheer(null);
      setError("Could not save that check.");
    } finally {
      pending.current.delete(key);
    }
  };

  const setDay = async (day: number, complete: boolean) => {
    if (itemIds.length === 0 || pending.current.has(`day:${day}`)) return;
    pending.current.add(`day:${day}`);
    const snapshot = checks.filter((check) => check.day === day);
    const wasComplete = flags[day - 1] === true;
    setChecks((current) => {
      const rest = current.filter((check) => check.day !== day);
      if (!complete) return rest;
      return [...rest, ...itemIds.map((itemId) => ({ itemId, day }))];
    });
    if (complete && !wasComplete) showCheer(day);
    try {
      const res = await fetch(`/api/plan/days/${day}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ complete }),
      });
      if (!res.ok) throw new Error("save failed");
    } catch {
      setChecks((current) => [...current.filter((check) => check.day !== day), ...snapshot]);
      setCheer(null);
      setError("Could not update the day.");
    } finally {
      pending.current.delete(`day:${day}`);
    }
  };

  const onNote = (day: number, value: string) => {
    setNotes((current) => ({ ...current, [day]: value }));
    setNoteState("saving");
    if (noteTimer.current) clearTimeout(noteTimer.current);
    noteTimer.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/plan/days/${day}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ note: value }),
        });
        if (!res.ok) {
          setNoteState("");
          setError("Could not save the note.");
          return;
        }
        setNoteState("saved");
      } catch {
        setNoteState("");
        setError("Could not save the note.");
      }
    }, 400);
  };

  const reset = async () => {
    if (!today) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset", startDate: today }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(body.error || "Could not start over.");
        return;
      }
      setPlan(body.plan);
      setItems(Array.isArray(body.items) ? body.items : []);
      setChecks([]);
      setNotes({});
      setSelected(null);
      setConfirmReset(false);
      setCheer(null);
    } finally {
      setBusy(false);
    }
  };

  if (loading || !today || !plan) {
    return (
      <div className="flex h-40 items-center justify-center">
        <Loader2 className="h-5 w-5 animate-spin text-zinc-400" />
      </div>
    );
  }

  const unusedSuggestions = SUGGESTIONS.filter(
    (suggestion) => !items.some((item) => item.title.toLowerCase() === suggestion.toLowerCase())
  );

  const listEditor = (editing: boolean, day: number | null, locked: boolean) => (
    <div className="space-y-2">
      {items.length === 0 && (
        <p className="rounded-2xl border border-dashed border-zinc-300 px-4 py-8 text-center text-sm text-zinc-500 dark:border-zinc-700">
          Add the things you will do each day.
        </p>
      )}
      <ul className="space-y-2">
        {items.map((item, index) => {
          const checked = day != null && checks.some((check) => check.itemId === item.id && check.day === day);
          const renaming = renameId === item.id;
          return (
            <li
              key={item.id}
              className="flex flex-wrap items-center gap-2 rounded-2xl border border-zinc-200 bg-white px-3 py-2 dark:border-zinc-800 dark:bg-zinc-950"
            >
              {renaming ? (
                <form
                  className="flex min-w-0 flex-1 basis-full items-center gap-2 sm:basis-auto"
                  onSubmit={(event) => {
                    event.preventDefault();
                    void renameItem(item.id);
                  }}
                >
                  <input
                    value={renameValue}
                    onChange={(event) => setRenameValue(event.target.value)}
                    className={inputClass}
                    autoFocus
                  />
                  <button type="submit" className="min-h-11 px-2 text-xs font-medium text-zinc-700 dark:text-zinc-200">
                    Save
                  </button>
                  <button type="button" onClick={() => setRenameId(null)} className="min-h-11 px-2 text-xs font-medium text-zinc-500">
                    Cancel
                  </button>
                </form>
              ) : day != null ? (
                <button
                  type="button"
                  disabled={locked}
                  aria-pressed={checked}
                  onClick={() => toggle(item.id, day)}
                  className={cn(
                    "flex h-11 min-w-0 flex-1 items-center gap-3 text-left disabled:cursor-default",
                    locked && "opacity-70"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 motion-safe:transition-colors",
                      checked
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : "border-zinc-300 text-transparent dark:border-zinc-600"
                    )}
                  >
                    <Check className="h-4 w-4" />
                  </span>
                  <span className={cn("text-sm break-words", checked && "text-zinc-500 line-through")}>{item.title}</span>
                </button>
              ) : (
                <span className="min-w-0 flex-1 text-sm break-words text-zinc-900 dark:text-zinc-50">{item.title}</span>
              )}
              {editing && !renaming && (
                <span className="flex shrink-0 items-center">
                  <button
                    type="button"
                    aria-label="Move up"
                    disabled={index === 0}
                    onClick={() => moveItem(item.id, "up")}
                    className="inline-flex h-11 w-9 items-center justify-center rounded-md text-zinc-400 enabled:hover:bg-zinc-100 disabled:opacity-30 dark:enabled:hover:bg-zinc-800"
                  >
                    <ChevronUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Move down"
                    disabled={index === items.length - 1}
                    onClick={() => moveItem(item.id, "down")}
                    className="inline-flex h-11 w-9 items-center justify-center rounded-md text-zinc-400 enabled:hover:bg-zinc-100 disabled:opacity-30 dark:enabled:hover:bg-zinc-800"
                  >
                    <ChevronDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Rename ${item.title}`}
                    onClick={() => {
                      setRenameId(item.id);
                      setRenameValue(item.title);
                      setConfirmDeleteId(null);
                    }}
                    className="inline-flex h-11 w-9 items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  {confirmDeleteId === item.id ? (
                    <span className="inline-flex items-center gap-1 px-1 text-xs">
                      <button type="button" onClick={() => deleteItem(item.id)} className="min-h-11 font-medium text-red-600">
                        Delete
                      </button>
                      <button type="button" onClick={() => setConfirmDeleteId(null)} className="min-h-11 font-medium text-zinc-500">
                        Cancel
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      aria-label={`Delete ${item.title}`}
                      onClick={() => setConfirmDeleteId(item.id)}
                      className="inline-flex h-11 w-9 items-center justify-center rounded-md text-zinc-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <form
        className="flex flex-col gap-2 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          void addItem(draft);
        }}
      >
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Add something you will do every day"
          className={inputClass}
        />
        <button
          type="submit"
          disabled={adding || !draft.trim()}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
        >
          {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          Add
        </button>
      </form>
      {unusedSuggestions.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {unusedSuggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => addItem(suggestion)}
              className="min-h-10 rounded-full border border-zinc-200 px-3 text-xs font-medium text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  if (!plan.startDate) {
    const startValue = startDraft ?? today;
    return (
      <div className="min-w-0 space-y-5">
        <header>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-zinc-400">21 days</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
            Build the list you will repeat
          </h1>
          <p className="mt-1 max-w-xl text-sm text-zinc-500">
            Check the same items once a day. A missed day stays on the board, and days 7, 14, and 21 mark the way.
          </p>
        </header>
        {error && <ErrorNote message={error} onClose={() => setError("")} />}
        <div className="grid gap-4 lg:grid-cols-2">
          <section className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="space-y-4">
              <div>
                <FieldLabel>Plan name</FieldLabel>
                <input
                  value={titleDraft ?? plan.title}
                  onChange={(event) => setTitleDraft(event.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <FieldLabel>Day 1</FieldLabel>
                <input
                  type="date"
                  value={startValue}
                  onChange={(event) => setStartDraft(event.target.value)}
                  className={inputClass}
                />
                <p className="mt-2 text-xs text-zinc-500">
                  {isPlanDate(startValue) ? `Day 21 is ${formatPlanDate(planDate(startValue, PLAN_DAYS))}.` : "Pick a start date."}
                </p>
              </div>
              <button
                type="button"
                disabled={busy || items.length === 0 || !isPlanDate(startValue) || !(titleDraft ?? plan.title).trim()}
                onClick={() => savePlan({ title: (titleDraft ?? plan.title).trim(), startDate: startValue })}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 sm:w-auto dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                {isPlanDate(startValue) && startValue !== today ? `Start from ${formatPlanDay(startValue)}` : "Start day 1"}
              </button>
              {items.length === 0 && <p className="text-xs text-zinc-500">Add at least one item, then start.</p>}
            </div>
          </section>
          <section className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="mb-3 text-base font-semibold text-zinc-900 dark:text-zinc-50">Daily list</h2>
            {listEditor(true, null, true)}
          </section>
        </div>
        <section className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="mb-3 text-xs font-medium uppercase tracking-wider text-zinc-400">The track</p>
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {Array.from({ length: PLAN_DAYS }, (_, index) => (
              <div
                key={index}
                className="flex aspect-square items-center justify-center rounded-xl border border-dashed border-zinc-300 text-xs font-semibold text-zinc-400 dark:border-zinc-700"
              >
                {index + 1}
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  const startDate = plan.startDate;
  const index = todayIndex ?? 1;
  const streak = currentStreak(flags, index);
  const best = bestStreak(flags, index);
  const doneDays = completedDayCount(flags, index);
  const milestone = nextMilestone(flags, index);
  const daysLeft = index < 1 ? PLAN_DAYS : index > PLAN_DAYS ? 0 : PLAN_DAYS - index + 1;
  const activeDate = planDate(startDate, activeDay);
  const activeDone = doneCount(checks, itemIds, activeDay);
  const activeTone = dayTone(activeDay, index, items.length, activeDone);
  const locked = activeTone === "upcoming";
  const dayComplete = activeTone === "complete";

  const headline =
    index < 1
      ? `Starts ${formatPlanDate(startDate)}`
      : index > PLAN_DAYS
        ? `Finished ${formatPlanDate(planDate(startDate, PLAN_DAYS))}`
        : `Day ${index} of ${PLAN_DAYS}`;

  return (
    <div className="min-w-0 space-y-5">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-zinc-400">21 days</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
            {plan.title}
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            {headline}
            {index >= 1 && index <= PLAN_DAYS ? ` · ${daysLeft} day${daysLeft === 1 ? "" : "s"} left` : ""}
            {` · finishes ${formatPlanDate(planDate(startDate, PLAN_DAYS))}`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Stat icon={<Flame className="h-3.5 w-3.5" />} label="Streak" value={String(streak)} />
          <Stat label="Done" value={`${doneDays}/${PLAN_DAYS}`} />
          <Stat label="Best" value={String(best)} />
          {milestone && <Stat label="Next mark" value={`Day ${milestone}`} />}
        </div>
      </header>

      {cheer && (
        <p role="status" className="rounded-xl bg-emerald-600 px-4 py-3 text-sm font-medium text-white">
          {cheer}
        </p>
      )}
      {index > PLAN_DAYS && (
        <p className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
          {doneDays === PLAN_DAYS
            ? "Every day on this plan is checked off."
            : `${doneDays} of ${PLAN_DAYS} days were fully checked. You can still fill in a gap, or start over.`}
        </p>
      )}
      {index < 1 && (
        <p className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
          Checks open on {formatPlanDate(startDate)}. The list is ready until then.
        </p>
      )}
      {error && <ErrorNote message={error} onClose={() => setError("")} />}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <section className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">Track</h2>
              <p className="text-xs text-zinc-500">Three weeks. Arrow keys move the selected day.</p>
            </div>
            <p className="text-xs font-medium text-zinc-500">{Math.round((doneDays / PLAN_DAYS) * 100)}%</p>
          </div>
          <div className="space-y-4">
            {[0, 1, 2].map((week) => {
              const weekStart = week * 7 + 1;
              const closed = index >= weekStart + 6 && flags.slice(week * 7, week * 7 + 7).every(Boolean);
              return (
                <div key={week}>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-zinc-500">
                      Week {week + 1}
                      {closed ? " · closed" : ""}
                    </p>
                    <p className="text-xs text-zinc-400">
                      {formatPlanDay(planDate(startDate, weekStart))} – {formatPlanDay(planDate(startDate, weekStart + 6))}
                    </p>
                  </div>
                  <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                    {Array.from({ length: 7 }, (_, offset) => {
                      const day = weekStart + offset;
                      const date = planDate(startDate, day);
                      const count = doneCount(checks, itemIds, day);
                      const tone = dayTone(day, index, items.length, count);
                      const pressed = day === activeDay;
                      return (
                        <button
                          key={day}
                          type="button"
                          aria-pressed={pressed}
                          aria-current={day === index ? "date" : undefined}
                          aria-label={`Day ${day}, ${formatPlanDate(date)}, ${count} of ${items.length} done`}
                          onClick={() => setSelected(day)}
                          className={cn(
                            "flex aspect-square flex-col items-center justify-center rounded-xl border text-sm font-semibold motion-safe:transition-colors",
                            TONE[tone],
                            pressed && "ring-2 ring-zinc-900 ring-offset-2 ring-offset-background dark:ring-zinc-100"
                          )}
                        >
                          <span>{day}</span>
                          <span className={cn("text-[10px] font-medium", tone === "complete" || tone === "current" ? "opacity-80" : "opacity-60")}>
                            {weekdayInitial(date)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 border-t border-zinc-100 pt-4 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => setSettingsOpen((open) => !open)}
              className="flex min-h-11 w-full items-center justify-between text-sm font-medium text-zinc-700 dark:text-zinc-200"
            >
              Plan settings
              <ChevronDown className={cn("h-4 w-4 transition-transform", settingsOpen && "rotate-180")} />
            </button>
            {settingsOpen && (
              <div className="mt-3 space-y-4">
                <div>
                  <FieldLabel>Name</FieldLabel>
                  <input
                    value={titleDraft ?? plan.title}
                    onChange={(event) => setTitleDraft(event.target.value)}
                    onBlur={() => {
                      const next = (titleDraft ?? plan.title).trim();
                      if (next && next !== plan.title) void savePlan({ title: next });
                    }}
                    className={inputClass}
                  />
                </div>
                <div>
                  <FieldLabel>Move day 1</FieldLabel>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(event) => {
                      if (event.target.value) void savePlan({ startDate: event.target.value });
                    }}
                    className={inputClass}
                  />
                  <p className="mt-2 text-xs text-zinc-500">Checks stay on the day numbers. Moving day 1 shifts the calendar.</p>
                </div>
                {confirmReset ? (
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-zinc-600 dark:text-zinc-300">
                    Clear every check and note, and begin again today?
                    <button type="button" onClick={() => reset()} className="min-h-11 font-medium text-red-600">
                      Start over
                    </button>
                    <button type="button" onClick={() => setConfirmReset(false)} className="min-h-11 font-medium text-zinc-500">
                      Cancel
                    </button>
                  </p>
                ) : (
                  <button type="button" onClick={() => setConfirmReset(true)} className="min-h-11 text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">
                    Start over
                  </button>
                )}
              </div>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center gap-4">
            <Ring done={activeDone} total={items.length} />
            <div className="min-w-0">
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-400">
                {activeDay === index && index >= 1 && index <= PLAN_DAYS ? "Today" : `Day ${activeDay}`}
              </p>
              <h2 className="mt-0.5 text-lg font-semibold text-zinc-900 dark:text-zinc-50">{formatPlanDate(activeDate)}</h2>
              <p className="mt-1 text-sm text-zinc-500">
                {items.length === 0 ? "No items on the list yet." : `${activeDone} of ${items.length} checked`}
              </p>
            </div>
          </div>
          <p className="mt-4 text-sm text-zinc-500">{dayCopy(activeTone, index)}</p>

          <div className="mt-4 mb-3 flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Daily list</h3>
            <button
              type="button"
              onClick={() => {
                setEditingList((open) => !open);
                setRenameId(null);
                setConfirmDeleteId(null);
              }}
              className="min-h-10 rounded-full border border-zinc-200 px-3 text-xs font-medium text-zinc-600 dark:border-zinc-700 dark:text-zinc-300"
            >
              {editingList ? "Done editing" : "Edit list"}
            </button>
          </div>
          {listEditor(editingList, activeDay, locked)}

          {items.length > 0 && !locked && (
            <button
              type="button"
              onClick={() => setDay(activeDay, !dayComplete)}
              className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-zinc-200 px-4 text-sm font-medium text-zinc-800 hover:bg-zinc-50 sm:w-auto dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              {dayComplete ? "Clear day" : "Mark day done"}
            </button>
          )}

          <div className="mt-5">
            <div className="mb-1.5 flex items-center justify-between">
              <FieldLabel>Note</FieldLabel>
              <span className="text-[11px] text-zinc-400">{noteState === "saving" ? "Saving…" : noteState === "saved" ? "Saved" : ""}</span>
            </div>
            <textarea
              value={notes[activeDay] ?? ""}
              onChange={(event) => onNote(activeDay, event.target.value)}
              rows={3}
              placeholder="What happened, or what to remember."
              className={cn(inputClass, "leading-relaxed")}
            />
          </div>
        </section>
      </div>
    </div>
  );
}

function dayCopy(tone: DayTone, todayIndex: number) {
  if (todayIndex < 1) return "Checks open on day 1.";
  if (tone === "upcoming") return "This day is still ahead. You can look, not tick it yet.";
  if (tone === "missed") return "This day passed with items still open. Tick them if you did the work, or leave the gap and continue from today.";
  if (tone === "complete") return "Every item on this day is checked.";
  if (tone === "partial") return "A few items are still open.";
  if (tone === "current") return "Tick what you finished today. The streak counts this day once the list is complete.";
  return "Add an item and this day can be checked off.";
}

function Stat({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <div className="min-w-[5.5rem] rounded-2xl border border-zinc-200 bg-white px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900">
      <p className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-zinc-400">
        {icon}
        {label}
      </p>
      <p className="mt-0.5 text-sm font-semibold text-zinc-900 dark:text-zinc-50">{value}</p>
    </div>
  );
}

function ErrorNote({ message, onClose }: { message: string; onClose: () => void }) {
  return (
    <p className="flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600 dark:border-red-500/20 dark:bg-red-500/10">
      <span>{message}</span>
      <button type="button" onClick={onClose} aria-label="Dismiss" className="text-red-500">
        <X className="h-4 w-4" />
      </button>
    </p>
  );
}
