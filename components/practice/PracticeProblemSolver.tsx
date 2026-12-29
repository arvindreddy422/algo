"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Code2,
  Copy,
  Lightbulb,
  MessageSquare,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldAlert,
  SkipForward,
  Sparkles,
  Terminal,
} from "lucide-react";
import {
  markPracticeSolvedAction,
  savePracticeNotesAction,
  updatePracticeStatusAction,
} from "@/app/actions/practice";
import { DifficultyBadge } from "@/features/study/components/DifficultyBadge";
import { SOLVER_CONFIDENCE } from "@/features/study/schedule";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { useStopwatch } from "@/hooks/useStopwatch";
import type { PracticeCodeBundle, PracticeProblem, PracticeProgressRecord } from "@/lib/practice/types";
import { cn } from "@/lib/utils";
import type { ConfidenceLevel } from "@/types";

export function PracticeProblemSolver({
  problem,
  initialProgress,
  codeBundle,
  backHref,
  backLabel,
  nextProblemSlug,
  nextProblemTitle,
}: {
  problem: PracticeProblem;
  initialProgress: PracticeProgressRecord;
  codeBundle?: PracticeCodeBundle | null;
  backHref: string;
  backLabel: string;
  nextProblemSlug: string | null;
  nextProblemTitle: string | null;
}) {
  const router = useRouter();
  const { seconds, isRunning, toggle, reset, formatTime } = useStopwatch(true);

  const [progress, setProgress] = useState<PracticeProgressRecord>(initialProgress);
  const [observations, setObservations] = useState(initialProgress.observations);
  const [approach, setApproach] = useState(initialProgress.approach);
  const [whatToUse, setWhatToUse] = useState(initialProgress.whatToUse);
  const [whatToAvoid, setWhatToAvoid] = useState(initialProgress.whatToAvoid);
  const [sketch, setSketch] = useState(initialProgress.sketch);

  const [revealedHints, setRevealedHints] = useState(0);
  const [showUseAvoidGuide, setShowUseAvoidGuide] = useState(false);
  const [showFollowUps, setShowFollowUps] = useState(false);
  const [showTheoryUnlocked, setShowTheoryUnlocked] = useState(false);
  const [showCodeBundle, setShowCodeBundle] = useState(false);
  const [codeTab, setCodeTab] = useState<"solution" | "test" | "prod">("solution");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [checkedBuildSteps, setCheckedBuildSteps] = useState<Record<number, boolean>>({});
  const [showConfidence, setShowConfidence] = useState(false);

  const handleCopy = useCallback((key: string, text: string) => {
    void navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1500);
  }, []);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle");
  const [busyAction, setBusyAction] = useState(false);

  const isDirty = useMemo(
    () =>
      observations !== progress.observations ||
      approach !== progress.approach ||
      whatToUse !== progress.whatToUse ||
      whatToAvoid !== progress.whatToAvoid ||
      sketch !== progress.sketch,
    [observations, approach, whatToUse, whatToAvoid, sketch, progress]
  );

  const handleSaveNotes = useCallback(async () => {
    setSaveState("saving");
    const updated = await savePracticeNotesAction(problem.track, problem.slug, {
      observations,
      approach,
      whatToUse,
      whatToAvoid,
      sketch,
    });
    if (updated) {
      setProgress(updated);
      setSaveState("saved");
      window.setTimeout(() => setSaveState("idle"), 1800);
    } else {
      setSaveState("idle");
    }
  }, [problem.track, problem.slug, observations, approach, whatToUse, whatToAvoid, sketch]);

  const goNext = useCallback(() => {
    if (nextProblemSlug) {
      router.push(`${backHref}/${nextProblemSlug}`);
    } else {
      router.push(backHref);
    }
  }, [nextProblemSlug, backHref, router]);

  const handleQuickStatus = useCallback(
    async (status: "bookmarked" | "review" | "skipped") => {
      setBusyAction(true);
      await savePracticeNotesAction(problem.track, problem.slug, {
        observations,
        approach,
        whatToUse,
        whatToAvoid,
        sketch,
      });
      await updatePracticeStatusAction(problem.track, problem.slug, status);
      setBusyAction(false);
      goNext();
    },
    [problem.track, problem.slug, observations, approach, whatToUse, whatToAvoid, sketch, goNext]
  );

  const submitSolved = useCallback(
    async (confidence: ConfidenceLevel) => {
      setBusyAction(true);
      const updated = await markPracticeSolvedAction(problem.track, problem.slug, {
        timeSpent: seconds,
        confidence,
        observations,
        approach,
        whatToUse,
        whatToAvoid,
        sketch,
      });
      if (updated) setProgress(updated);
      setBusyAction(false);
      goNext();
    },
    [problem.track, problem.slug, seconds, observations, approach, whatToUse, whatToAvoid, sketch, goNext]
  );

  useKeyboardShortcuts({
    "1": () => showConfidence && !busyAction && void submitSolved(1),
    "2": () => showConfidence && !busyAction && void submitSolved(2),
    "3": () => showConfidence && !busyAction && void submitSolved(3),
    "4": () => showConfidence && !busyAction && void submitSolved(4),
    "5": () => showConfidence && !busyAction && void submitSolved(5),
  });

  if (showConfidence) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-4xl flex-col items-center justify-center space-y-6 py-10">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Session Time: {formatTime()}
          </span>
          <h2 className="mt-3 text-2xl font-bold text-zinc-950 dark:text-white sm:text-3xl">
            Rate Your Confidence · #{problem.number} {problem.title}
          </h2>
          <p className="mt-2 max-w-lg text-sm text-zinc-600 dark:text-zinc-400">
            Your rating schedules the next spaced-repetition review so weak patterns resurface quickly and mastered ones stay light.
          </p>
        </div>

        <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-5">
          {SOLVER_CONFIDENCE.map((choice) => (
            <button
              key={choice.level}
              type="button"
              disabled={busyAction}
              onClick={() => void submitSolved(choice.level)}
              className="group flex flex-col items-center rounded-xl border border-zinc-200 bg-white p-4 text-center transition hover:border-emerald-500 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-emerald-500"
            >
              <div className={cn("mb-1 text-4xl font-black opacity-60 group-hover:opacity-100", choice.color)}>
                {choice.level}
              </div>
              <div className="text-sm font-semibold text-zinc-950 dark:text-white">{choice.label}</div>
              <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{choice.desc}</div>
              <div className="mt-2 rounded border border-zinc-200 px-1.5 py-0.5 text-[10px] text-zinc-400 dark:border-zinc-700">
                Press {choice.level}
              </div>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowConfidence(false)}
          className="text-xs font-medium text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
        >
          Back to problem workspace
        </button>
      </div>
    );
  }

  const timeboxSeconds = problem.timeboxMinutes * 60;
  const overTimebox = seconds > timeboxSeconds;

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-16">
      {/* Top Bar */}
      <header className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/60">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{backLabel}</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <div
              className={cn(
                "flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-sm font-semibold",
                overTimebox
                  ? "border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300"
                  : "border-zinc-200 bg-zinc-50 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              )}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>{formatTime()}</span>
              <span className="text-[11px] font-normal opacity-70">/ {problem.timeboxMinutes}m</span>
              <button
                type="button"
                onClick={toggle}
                aria-label={isRunning ? "Pause timer" : "Resume timer"}
                className="ml-1 rounded p-1 hover:bg-zinc-200 dark:hover:bg-zinc-800"
              >
                {isRunning ? <Pause className="h-3.5 w-3.5 text-rose-500" /> : <Play className="h-3.5 w-3.5 text-emerald-500" />}
              </button>
              <button
                type="button"
                onClick={reset}
                aria-label="Reset timer"
                className="rounded p-1 hover:bg-zinc-200 dark:hover:bg-zinc-800"
              >
                <RotateCcw className="h-3.5 w-3.5 text-zinc-500" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-zinc-900 px-2 py-0.5 font-mono text-xs font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900">
                #{String(problem.number).padStart(2, "0")}
              </span>
              <span className="rounded-md bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                {problem.tier}
              </span>
              {problem.domain && (
                <span className="rounded-md bg-sky-100 px-2.5 py-0.5 text-xs font-semibold text-sky-800 dark:bg-sky-950/70 dark:text-sky-300">
                  {problem.domain}
                </span>
              )}
              <DifficultyBadge difficulty={problem.difficulty} />
              {progress.status === "solved" && progress.confidence != null && (
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-800">
                  Solved · Last Rating {progress.confidence}/5
                </span>
              )}
            </div>
            <h1 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-2xl">
              {problem.title}
            </h1>
            <div className="flex flex-wrap gap-1.5">
              {problem.topics.map((t) => (
                <span
                  key={t}
                  className="rounded bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busyAction}
              onClick={() => void handleQuickStatus("bookmarked")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:border-amber-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            >
              <Bookmark className="h-3.5 w-3.5 text-amber-500" />
              <span>Bookmark</span>
            </button>
            <button
              type="button"
              disabled={busyAction}
              onClick={() => void handleQuickStatus("review")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:border-sky-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            >
              <RefreshCw className="h-3.5 w-3.5 text-sky-500" />
              <span>Need Review</span>
            </button>
            <button
              type="button"
              disabled={busyAction}
              onClick={() => void handleQuickStatus("skipped")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            >
              <SkipForward className="h-3.5 w-3.5" />
              <span>Skip</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main 2-Column Workspace */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* LEFT: Interviewer Room, Requirements, Hints & References */}
        <div className="space-y-5 lg:col-span-6">
          {/* 1. Interviewer Prompt */}
          <section className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400">
              1 · Interviewer Problem Statement
            </span>
            <p className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-3.5 text-[14.5px] leading-6 text-zinc-900 dark:border-emerald-900/60 dark:bg-emerald-950/20 dark:text-zinc-100">
              &ldquo;{problem.openingPrompt}&rdquo;
            </p>
            {problem.verbalPitch && (
              <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 px-3.5 py-2.5 text-[12.5px] leading-5 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950/50 dark:text-zinc-300">
                <span className="font-semibold text-zinc-950 dark:text-white">30s Verbal Pitch Before Typing: </span>
                {problem.verbalPitch}
              </div>
            )}
          </section>

          {/* 2. General Interviewer Conversation */}
          <section className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-sky-600 dark:text-sky-400" />
              <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">
                2 · General Interviewer Conversation (Clarifying Q&amp;A to Start)
              </h2>
            </div>
            <div className="space-y-2.5">
              {problem.generalConversation.map((turn, idx) => (
                <div
                  key={idx}
                  className="space-y-1.5 rounded-xl border border-zinc-200/80 bg-zinc-50/60 p-3 text-[13px] leading-5 dark:border-zinc-800 dark:bg-zinc-950/50"
                >
                  <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                    <span className="mr-1.5 text-sky-700 dark:text-sky-400">You ask:</span>
                    {turn.question}
                  </p>
                  <p className="text-zinc-700 dark:text-zinc-300">
                    <span className="mr-1.5 font-semibold text-emerald-700 dark:text-emerald-400">Interviewer:</span>
                    {turn.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 3. FR / NFR / Out-of-Scope / Follow-Ups */}
          <section className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
            <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">
              3 · Functional &amp; Non-Functional Requirements
            </h2>

            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                Functional Requirements (FR)
              </p>
              <ul className="list-disc space-y-1 pl-5 text-[13.5px] leading-5 text-zinc-700 dark:text-zinc-300">
                {problem.functionalRequirements.map((req, i) => (
                  <li key={i}>{req}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-400">
                Non-Functional Requirements (NFR)
              </p>
              <ul className="list-disc space-y-1 pl-5 text-[13.5px] leading-5 text-zinc-700 dark:text-zinc-300">
                {problem.nonFunctionalRequirements.map((nfr, i) => (
                  <li key={i}>{nfr}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Out of Scope (Defer Unless Asked)
              </p>
              <ul className="list-disc space-y-1 pl-5 text-xs leading-5 text-zinc-600 dark:text-zinc-400">
                {problem.outOfScope.map((o, i) => (
                  <li key={i}>{o}</li>
                ))}
              </ul>
            </div>

            <div className="border-t border-zinc-200 pt-3 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setShowFollowUps((v) => !v)}
                className="flex w-full items-center justify-between text-left text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400"
              >
                <span>Follow-Up &amp; Extension Questions ({problem.followUps.length})</span>
                {showFollowUps ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              </button>
              {showFollowUps && (
                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[13px] leading-5 text-zinc-700 dark:text-zinc-300">
                  {problem.followUps.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              )}
            </div>

            {problem.theoryUnlocked && problem.theoryUnlocked.length > 0 && (
              <div className="border-t border-zinc-200 pt-3 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowTheoryUnlocked((v) => !v)}
                  className="flex w-full items-center justify-between text-left text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400"
                >
                  <span>Theory Unlocked by This Code ({problem.theoryUnlocked.length})</span>
                  {showTheoryUnlocked ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </button>
                {showTheoryUnlocked && (
                  <div className="mt-2.5 space-y-2">
                    {problem.theoryUnlocked.map((t, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-sky-200/70 bg-sky-50/40 p-3 text-[13px] leading-5 dark:border-sky-900/50 dark:bg-sky-950/20"
                      >
                        <p className="font-semibold text-zinc-900 dark:text-zinc-100">{t.question}</p>
                        <p className="mt-1 text-zinc-700 dark:text-zinc-300">{t.answer}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* 4. Multi-Level Progressive Hints */}
          <section className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-amber-500" />
                <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">
                  4 · Progressive Hints ({revealedHints} / {problem.hints.length} levels)
                </h2>
              </div>
              {revealedHints < problem.hints.length && (
                <button
                  type="button"
                  onClick={() => setRevealedHints((n) => Math.min(problem.hints.length, n + 1))}
                  className="rounded-lg bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900 transition hover:bg-amber-200 dark:bg-amber-950/70 dark:text-amber-200 dark:hover:bg-amber-900/80"
                >
                  Reveal Hint Level {revealedHints + 1}
                </button>
              )}
            </div>

            {revealedHints === 0 ? (
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Try framing your entities, locking, and state transitions first. Reveal Level 1 only if stuck for &gt;5 minutes.
              </p>
            ) : (
              <div className="space-y-2.5">
                {problem.hints.slice(0, revealedHints).map((hint) => (
                  <div
                    key={hint.level}
                    className="rounded-xl border border-amber-200 bg-amber-50/60 p-3 dark:border-amber-900/60 dark:bg-amber-950/20"
                  >
                    <p className="text-xs font-semibold text-amber-900 dark:text-amber-300">
                      Level {hint.level} · {hint.title}
                    </p>
                    <p className="mt-1 text-[13px] leading-5 text-zinc-800 dark:text-zinc-200">{hint.content}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="border-t border-zinc-200 pt-3 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setShowUseAvoidGuide((v) => !v)}
                className="flex w-full items-center justify-between text-left text-xs font-semibold text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
              >
                <span className="inline-flex items-center gap-1.5">
                  <ShieldAlert className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  Self-Check: Reference &ldquo;What to Use vs. Avoid&rdquo;
                </span>
                {showUseAvoidGuide ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              </button>
              {showUseAvoidGuide && (
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-3 dark:border-emerald-900/60 dark:bg-emerald-950/20">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                      Use
                    </p>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-5 text-zinc-800 dark:text-zinc-200">
                      {problem.useChecklist.map((u, i) => (
                        <li key={i}>{u}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-lg border border-rose-200 bg-rose-50/60 p-3 dark:border-rose-900/60 dark:bg-rose-950/20">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-800 dark:text-rose-300">
                      Avoid
                    </p>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-5 text-zinc-800 dark:text-zinc-200">
                      {problem.avoidChecklist.map((a, i) => (
                        <li key={i}>{a}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* 5. Runnable Local Code & -race Tests */}
          {codeBundle && (
            <section className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowCodeBundle((v) => !v)}
                  className="flex items-center gap-2 text-left text-sm font-semibold text-zinc-950 dark:text-white"
                >
                  <Code2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <span>5 · Runnable Go Code &amp; `-race` Tests ({codeBundle.dirName})</span>
                  {showCodeBundle ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </button>

                <button
                  type="button"
                  onClick={() => handleCopy("cmd", codeBundle.testCmd)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-mono text-[11px] font-medium text-zinc-700 hover:border-emerald-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
                >
                  <Terminal className="h-3 w-3 text-emerald-600" />
                  <span>{copiedKey === "cmd" ? "Copied!" : codeBundle.testCmd}</span>
                  <Copy className="h-3 w-3 opacity-60" />
                </button>
              </div>

              {!showCodeBundle ? (
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Write your own implementation first, run <code className="font-mono">{codeBundle.testCmd}</code>{" "}
                  locally, then expand to compare with the verified reference solution &amp; tests.
                </p>
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => setCodeTab("solution")}
                        className={cn(
                          "rounded-lg px-2.5 py-1 font-mono text-xs font-semibold transition",
                          codeTab === "solution"
                            ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                            : "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                        )}
                      >
                        solution.go
                      </button>
                      <button
                        type="button"
                        onClick={() => setCodeTab("test")}
                        className={cn(
                          "rounded-lg px-2.5 py-1 font-mono text-xs font-semibold transition",
                          codeTab === "test"
                            ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                            : "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                        )}
                      >
                        solution_test.go
                      </button>
                      {codeBundle.prodReference && (
                        <button
                          type="button"
                          onClick={() => setCodeTab("prod")}
                          className={cn(
                            "rounded-lg px-2.5 py-1 font-mono text-xs font-semibold transition",
                            codeTab === "prod"
                              ? "bg-sky-700 text-white"
                              : "bg-sky-50 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300"
                          )}
                        >
                          PROD_REFERENCE.md
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          "code",
                          codeTab === "solution"
                            ? codeBundle.solutionCode
                            : codeTab === "test"
                            ? codeBundle.testCode
                            : codeBundle.prodReference ?? ""
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:border-emerald-400 dark:border-zinc-700 dark:text-zinc-200"
                    >
                      <Copy className="h-3 w-3" />
                      <span>{copiedKey === "code" ? "Copied!" : "Copy Code"}</span>
                    </button>
                  </div>

                  <pre className="max-h-[420px] overflow-auto rounded-xl border border-zinc-200 bg-zinc-950 p-3.5 font-mono text-[12px] leading-5 text-zinc-100 dark:border-zinc-800">
                    <code>
                      {codeTab === "solution"
                        ? codeBundle.solutionCode
                        : codeTab === "test"
                        ? codeBundle.testCode
                        : codeBundle.prodReference}
                    </code>
                  </pre>
                </div>
              )}
            </section>
          )}

          {/* 6. App References */}
          <section className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/50">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">
                {codeBundle ? "6" : "5"} · Patterns, Concurrency &amp; Solution References
              </h2>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {problem.references.map((ref) => (
                <Link
                  key={`${ref.href}-${ref.title}`}
                  href={ref.href}
                  className="group flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50/60 px-3 py-2.5 transition hover:border-indigo-400 dark:border-zinc-800 dark:bg-zinc-950/50 dark:hover:border-indigo-500"
                >
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      {ref.kind}
                    </span>
                    <p className="text-xs font-semibold text-zinc-900 group-hover:text-indigo-700 dark:text-zinc-100 dark:group-hover:text-indigo-300">
                      {ref.title}
                    </p>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-zinc-400 group-hover:text-indigo-500" />
                </Link>
              ))}
            </div>
          </section>
        </div>

        {/* RIGHT: 4-Box Practice Scratchpad */}
        <div className="space-y-4 lg:col-span-6">
          <div className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/60">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-3 dark:border-zinc-800">
              <div>
                <h2 className="text-sm font-semibold text-zinc-950 dark:text-white">
                  Your Practice Workspace
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Write your notes while implementing locally, then save &amp; rate 1–5 for spaced review.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleSaveNotes()}
                disabled={saveState === "saving"}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-800 transition hover:border-emerald-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
              >
                {saveState === "saved" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Saved</span>
                  </>
                ) : (
                  <>
                    <Save className="h-3.5 w-3.5" />
                    <span>{saveState === "saving" ? "Saving..." : isDirty ? "Save Draft*" : "Save Draft"}</span>
                  </>
                )}
              </button>
            </div>

            {/* Start-to-End Build Checklist */}
            {problem.buildChecklist && problem.buildChecklist.length > 0 && (
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-950/50">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                  Start-to-End Execution Checklist
                </p>
                <div className="grid gap-1.5 sm:grid-cols-2">
                  {problem.buildChecklist.map((step, i) => {
                    const checked = !!checkedBuildSteps[i];
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() =>
                          setCheckedBuildSteps((prev) => ({ ...prev, [i]: !prev[i] }))
                        }
                        className={cn(
                          "flex items-start gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs transition",
                          checked
                            ? "border-emerald-300 bg-emerald-50/70 text-emerald-900 line-through opacity-80 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200"
                            : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                        )}
                      >
                        <Check className={cn("mt-0.5 h-3.5 w-3.5 shrink-0", checked ? "text-emerald-600" : "text-zinc-300 dark:text-zinc-600")} />
                        <span>{step}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Box 1: Observations */}
            <div className="space-y-1.5">
              <label
                htmlFor="practice-observations"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300"
              >
                1. Observations &amp; Clarified Constraints
              </label>
              <textarea
                id="practice-observations"
                value={observations}
                onChange={(e) => setObservations(e.target.value)}
                rows={4}
                placeholder="Key invariants, concurrency risks, scale assumptions, edge cases from the prompt..."
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 text-[13.5px] leading-6 text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-950/60 dark:text-zinc-100 dark:focus:bg-zinc-950"
              />
            </div>

            {/* Box 2: Approach */}
            <div className="space-y-1.5">
              <label
                htmlFor="practice-approach"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300"
              >
                2. Approach, Entities &amp; Concurrency Flow
              </label>
              <textarea
                id="practice-approach"
                value={approach}
                onChange={(e) => setApproach(e.target.value)}
                rows={5}
                placeholder="Core entities/interfaces, state machine, lock ordering, channel ownership, close owner, ctx.Done() path..."
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 text-[13.5px] leading-6 text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-950/60 dark:text-zinc-100 dark:focus:bg-zinc-950"
              />
            </div>

            {/* Box 3: What to Use vs Avoid */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="practice-use"
                  className="block text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400"
                >
                  3A. What to Use
                </label>
                <textarea
                  id="practice-use"
                  value={whatToUse}
                  onChange={(e) => setWhatToUse(e.target.value)}
                  rows={4}
                  placeholder="Patterns, primitives, data structures, invariants to enforce..."
                  className="w-full rounded-xl border border-emerald-200 bg-emerald-50/30 p-3 text-[13px] leading-5 text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-emerald-900/60 dark:bg-emerald-950/15 dark:text-zinc-100 dark:focus:bg-zinc-950"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="practice-avoid"
                  className="block text-xs font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-400"
                >
                  3B. What NOT to Use / Traps
                </label>
                <textarea
                  id="practice-avoid"
                  value={whatToAvoid}
                  onChange={(e) => setWhatToAvoid(e.target.value)}
                  rows={4}
                  placeholder="Anti-patterns, float money, lock across I/O, busy-wait sleep, race traps..."
                  className="w-full rounded-xl border border-rose-200 bg-rose-50/30 p-3 text-[13px] leading-5 text-zinc-900 placeholder:text-zinc-400 focus:border-rose-500 focus:bg-white focus:outline-none dark:border-rose-900/60 dark:bg-rose-950/15 dark:text-zinc-100 dark:focus:bg-zinc-950"
                />
              </div>
            </div>

            {/* Box 4: Code / Class / Goroutine Sketch */}
            <div className="space-y-1.5">
              <label
                htmlFor="practice-sketch"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300"
              >
                4. Code / Class / Goroutine Sketch &amp; IDE Notes
              </label>
              <textarea
                id="practice-sketch"
                value={sketch}
                onChange={(e) => setSketch(e.target.value)}
                rows={8}
                placeholder={
                  problem.track === "go"
                    ? "type Limiter struct { ... }\n// Paste key signatures, go test -race findings, or benchmark notes..."
                    : "class Service:\n    ...\n# Draft key protocols, methods, state transitions, or follow-up notes..."
                }
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 font-mono text-[12.5px] leading-5 text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-950/70 dark:text-zinc-100 dark:focus:bg-zinc-950"
              />
            </div>

            {/* Complete & Rate CTA */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
              {nextProblemSlug && nextProblemTitle ? (
                <button
                  type="button"
                  onClick={goNext}
                  className="text-xs font-medium text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                >
                  Next: {nextProblemTitle} →
                </button>
              ) : (
                <span className="text-xs text-zinc-400">End of track</span>
              )}

              <button
                type="button"
                onClick={() => setShowConfidence(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
              >
                <Sparkles className="h-4 w-4" />
                <span>Mark Completed &amp; Rate (1–5)</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
