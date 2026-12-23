"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  FileCode2,
  FolderGit2,
  Layers,
  MessageSquareText,
  Presentation,
  Printer,
  ScrollText,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { TwoPlayerStep, WorkshopBlock, WorkshopDeck, WorkshopSlide } from "@/lib/workshops/types";

function Rich({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
          return (
            <code
              key={index}
              className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[0.88em] text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
          return (
            <strong key={index} className="font-semibold text-zinc-950 dark:text-white">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <span key={index}>{part}</span>;
      })}
    </>
  );
}

function CopyBtn({ code, label = "Copy" }: { code: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(code.trim());
          setCopied(true);
          setTimeout(() => setCopied(false), 1400);
        } catch {
          // Clipboard may be unavailable.
        }
      }}
      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-zinc-500 transition-colors hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden />
          <span className="text-emerald-700 dark:text-emerald-300">Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" aria-hidden />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}

function CodeBox({
  code,
  html,
  label,
}: {
  code: string;
  html?: string;
  label: string;
}) {
  return (
    <figure className="db-code max-w-full min-w-0 overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <figcaption className="flex items-center justify-between border-b border-zinc-200/80 bg-zinc-50 px-3 py-1.5 dark:border-zinc-800 dark:bg-zinc-900">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500 dark:text-zinc-400">
          {label}
        </span>
        <CopyBtn code={code} />
      </figcaption>
      {html ? (
        <div
          tabIndex={0}
          className="max-w-full overflow-x-auto focus-visible:outline-none"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ) : (
        <pre className="overflow-x-auto p-3 font-mono text-[13px] leading-6 text-zinc-800 dark:text-zinc-200">
          {code.trim()}
        </pre>
      )}
    </figure>
  );
}

const tones = {
  orange: {
    eyebrow: "text-orange-700 dark:text-orange-300",
    pill: "bg-orange-100 text-orange-800 dark:bg-orange-950/80 dark:text-orange-300",
    activeTab: "bg-orange-600 text-white border-orange-600",
    slideActive: "border-orange-500 bg-orange-50 text-orange-900 dark:bg-orange-950/60 dark:text-orange-200",
    border: "border-orange-200 dark:border-orange-900/70",
  },
  emerald: {
    eyebrow: "text-emerald-700 dark:text-emerald-300",
    pill: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300",
    activeTab: "bg-emerald-600 text-white border-emerald-600",
    slideActive: "border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200",
    border: "border-emerald-200 dark:border-emerald-900/70",
  },
} as const;

const calloutTone = {
  rule: "border-emerald-200 bg-emerald-50/80 dark:border-emerald-900 dark:bg-emerald-950/30",
  trap: "border-rose-200 bg-rose-50/80 dark:border-rose-900 dark:bg-rose-950/30",
  tip: "border-sky-200 bg-sky-50/80 dark:border-sky-900 dark:bg-sky-950/30",
  interview: "border-violet-200 bg-violet-50/80 dark:border-violet-900 dark:bg-violet-950/30",
} as const;

function PlayerColumn({
  title,
  badgeClass,
  steps,
  keyPrefix,
  htmlByKey,
}: {
  title: string;
  badgeClass: string;
  steps: TwoPlayerStep[];
  keyPrefix: string;
  htmlByKey: Record<string, string>;
}) {
  return (
    <div className="min-w-0 space-y-3 rounded-xl border border-zinc-200 bg-zinc-50/60 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/40">
      <div className="flex items-center justify-between gap-2 border-b border-zinc-200/80 pb-2 dark:border-zinc-800">
        <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold", badgeClass)}>
          <Users className="h-3.5 w-3.5" aria-hidden />
          {title}
        </span>
      </div>
      <div className="space-y-3">
        {steps.map((step, idx) => (
          <div key={idx} className="space-y-1.5">
            <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              {idx + 1}. <Rich text={step.label} />
            </p>
            <CodeBox
              code={step.code}
              html={htmlByKey[`${keyPrefix}:${idx}`]}
              label={(step.lang ?? "bash").toUpperCase()}
            />
            {step.note && (
              <p className="text-xs leading-5 text-zinc-600 dark:text-zinc-400">
                <Rich text={step.note} />
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function SlideBlocks({
  slideId,
  blocks,
  htmlByKey,
}: {
  slideId: string;
  blocks: WorkshopBlock[];
  htmlByKey: Record<string, string>;
}) {
  return (
    <div className="space-y-4">
      {blocks.map((block, index) => {
        if (block.type === "p") {
          return (
            <p key={index} className="text-[15.5px] leading-7 text-zinc-800 dark:text-zinc-200">
              <Rich text={block.text} />
            </p>
          );
        }
        if (block.type === "ul") {
          return (
            <ul key={index} className="list-disc space-y-1.5 pl-5 text-[15px] leading-7 text-zinc-800 dark:text-zinc-200">
              {block.items.map((item, i) => (
                <li key={i}>
                  <Rich text={item} />
                </li>
              ))}
            </ul>
          );
        }
        if (block.type === "ol") {
          return (
            <ol key={index} className="list-decimal space-y-1.5 pl-5 text-[15px] leading-7 text-zinc-800 dark:text-zinc-200">
              {block.items.map((item, i) => (
                <li key={i}>
                  <Rich text={item} />
                </li>
              ))}
            </ol>
          );
        }
        if (block.type === "code") {
          return (
            <div key={index} className="space-y-2">
              {block.caption && (
                <p className="text-[13.5px] leading-6 text-zinc-600 dark:text-zinc-400">
                  <Rich text={block.caption} />
                </p>
              )}
              <CodeBox
                code={block.code}
                html={htmlByKey[`slide:${slideId}:${index}`]}
                label={block.label ?? block.lang.toUpperCase()}
              />
              {block.expectedOutput && (
                <details className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 dark:border-emerald-900/60 dark:bg-emerald-950/20">
                  <summary className="cursor-pointer px-3 py-2 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                    Show expected terminal output
                  </summary>
                  <pre className="overflow-x-auto border-t border-emerald-200/70 px-3 py-2.5 font-mono text-[12.5px] leading-5 text-emerald-950 dark:border-emerald-900/50 dark:text-emerald-200">
                    {block.expectedOutput.trim()}
                  </pre>
                </details>
              )}
            </div>
          );
        }
        if (block.type === "table") {
          return (
            <div
              key={index}
              className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/40"
            >
              {block.caption && (
                <div className="border-b border-zinc-200 bg-zinc-50/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                  <Rich text={block.caption} />
                </div>
              )}
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-[13.5px] leading-6">
                  <thead>
                    <tr className="border-b border-zinc-200 bg-zinc-50/60 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-400">
                      {block.headers.map((header, hi) => (
                        <th key={hi} className="px-4 py-2 font-semibold">
                          <Rich text={header} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                    {block.rows.map((row, ri) => (
                      <tr key={ri} className="align-top">
                        {row.map((cell, ci) => (
                          <td
                            key={ci}
                            className={`px-4 py-2 ${
                              ci === 0 ? "font-medium text-zinc-950 dark:text-zinc-100" : "text-zinc-700 dark:text-zinc-300"
                            }`}
                          >
                            <Rich text={cell} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        }
        if (block.type === "callout") {
          return (
            <div key={index} className={cn("rounded-xl border px-4 py-3", calloutTone[block.tone])}>
              <p className="text-sm font-semibold text-zinc-950 dark:text-white">{block.title}</p>
              <p className="mt-1 text-[14px] leading-6 text-zinc-800 dark:text-zinc-200">
                <Rich text={block.text} />
              </p>
              {block.items && (
                <ul className="mt-2 list-disc space-y-1 pl-5 text-[13.5px] leading-6 text-zinc-800 dark:text-zinc-200">
                  {block.items.map((item, ii) => (
                    <li key={ii}>
                      <Rich text={item} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        }
        if (block.type === "twoPlayer") {
          return (
            <div key={index} className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950/60">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-500 dark:text-zinc-400">
                Live 2-Player Lab · {block.scenario}
              </p>
              <div className="grid gap-4 lg:grid-cols-2">
                <PlayerColumn
                  title={block.hostTitle}
                  badgeClass="bg-sky-100 text-sky-800 dark:bg-sky-950/70 dark:text-sky-300"
                  steps={block.hostSteps}
                  keyPrefix={`slide:${slideId}:${index}:host`}
                  htmlByKey={htmlByKey}
                />
                <PlayerColumn
                  title={block.friendTitle}
                  badgeClass="bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300"
                  steps={block.friendSteps}
                  keyPrefix={`slide:${slideId}:${index}:friend`}
                  htmlByKey={htmlByKey}
                />
              </div>
            </div>
          );
        }
        return null;
      })}
    </div>
  );
}

function SlideCard({
  slide,
  index,
  total,
  showNotes,
  pillClass,
  htmlByKey,
}: {
  slide: WorkshopSlide;
  index: number;
  total: number;
  showNotes: boolean;
  pillClass: string;
  htmlByKey: Record<string, string>;
}) {
  return (
    <section className="space-y-5 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 sm:p-7">
      <div className="space-y-2 border-b border-zinc-200 pb-4 dark:border-zinc-800">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider", pillClass)}>
            {slide.part}
          </span>
          <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
            Slide {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")} · {slide.duration}
          </span>
        </div>
        <h2 className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-2xl">
          {slide.title}
        </h2>
        <p className="text-[14.5px] leading-6 text-zinc-600 dark:text-zinc-300">
          <Rich text={slide.subtitle} />
        </p>
        <p className="text-xs leading-5 text-zinc-500 dark:text-zinc-400">
          <strong className="font-semibold text-zinc-700 dark:text-zinc-200">Why it matters (Job &amp; Interview): </strong>
          <Rich text={slide.why} />
        </p>
      </div>

      {showNotes && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 dark:border-amber-900/70 dark:bg-amber-950/25">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-amber-800 dark:text-amber-300">
            <MessageSquareText className="h-3.5 w-3.5" aria-hidden />
            Instructor Cue (What to explain live)
          </p>
          <p className="mt-1 text-[13.5px] leading-6 text-zinc-800 dark:text-zinc-200">
            <Rich text={slide.speakerNotes} />
          </p>
        </div>
      )}

      <SlideBlocks slideId={slide.id} blocks={slide.blocks} htmlByKey={htmlByKey} />

      {slide.interviewCheck && (
        <details className="rounded-xl border border-violet-200 bg-violet-50/60 dark:border-violet-900/70 dark:bg-violet-950/25">
          <summary className="cursor-pointer px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-violet-800 dark:text-violet-300">
            Interview Check: {slide.interviewCheck.q}
          </summary>
          <p className="border-t border-violet-200/70 px-4 py-3 text-[14px] leading-6 text-zinc-800 dark:border-violet-900/60 dark:text-zinc-200">
            <Rich text={slide.interviewCheck.a} />
          </p>
        </details>
      )}
    </section>
  );
}

export function WorkshopDeckView({
  deck,
  htmlByKey,
}: {
  deck: WorkshopDeck;
  htmlByKey: Record<string, string>;
}) {
  const [mode, setMode] = useState<"ppt" | "scroll" | "templates">("ppt");
  const [slideIdx, setSlideIdx] = useState(0);
  const [showNotes, setShowNotes] = useState(true);
  const tone = tones[deck.accent];

  useEffect(() => {
    if (mode !== "ppt") return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowRight") {
        setSlideIdx((i) => Math.min(deck.slides.length - 1, i + 1));
      } else if (e.key === "ArrowLeft") {
        setSlideIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, deck.slides.length]);

  const current = deck.slides[slideIdx];

  return (
    <div className="mx-auto min-w-0 max-w-5xl space-y-6 pb-16">
      <header className="space-y-4 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className={cn("text-xs font-semibold uppercase tracking-[0.16em]", tone.eyebrow)}>{deck.eyebrow}</p>
          <div className="print:hidden flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden />
              Print / PDF
            </button>
          </div>
        </div>

        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
          {deck.title}
        </h1>
        <p className="max-w-[70ch] text-[15px] leading-6 text-zinc-600 dark:text-zinc-300">
          <Rich text={deck.subtitle} />
        </p>

        {deck.starterProject && (
          <div className={cn("rounded-xl border bg-zinc-50/70 p-4 dark:bg-zinc-900/40", tone.border)}>
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-zinc-600 dark:text-zinc-300">
              <FolderGit2 className="h-4 w-4" aria-hidden />
              Shared Demo Project: {deck.starterProject.name}
            </p>
            <p className="mt-1 text-[13.5px] leading-6 text-zinc-700 dark:text-zinc-300">
              <Rich text={deck.starterProject.summary} />
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {deck.starterProject.files.map((f) => (
                <span
                  key={f.path}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 font-mono text-xs text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
                >
                  <FileCode2 className="h-3.5 w-3.5 text-zinc-400" aria-hidden />
                  <strong>{f.path}</strong>
                  <span className="font-sans text-zinc-500">· {f.role}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="print:hidden flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setMode("ppt")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors",
                mode === "ppt"
                  ? tone.activeTab
                  : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
              )}
            >
              <Presentation className="h-3.5 w-3.5" aria-hidden />
              PPT Slide Mode ({deck.slides.length})
            </button>
            <button
              type="button"
              onClick={() => setMode("scroll")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors",
                mode === "scroll"
                  ? tone.activeTab
                  : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
              )}
            >
              <ScrollText className="h-3.5 w-3.5" aria-hidden />
              All Slides (Scroll)
            </button>
            <button
              type="button"
              onClick={() => setMode("templates")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors",
                mode === "templates"
                  ? tone.activeTab
                  : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
              )}
            >
              <Layers className="h-3.5 w-3.5" aria-hidden />
              Copy-Ready Templates ({deck.templates.length})
            </button>
          </div>

          {mode !== "templates" && (
            <button
              type="button"
              onClick={() => setShowNotes((v) => !v)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                showNotes
                  ? "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
                  : "border-zinc-200 bg-white text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
              )}
            >
              <MessageSquareText className="h-3.5 w-3.5" aria-hidden />
              {showNotes ? "Speaker Notes: On" : "Speaker Notes: Off"}
            </button>
          )}
        </div>
      </header>

      {mode === "ppt" && current && (
        <div className="space-y-4">
          <div className="print:hidden flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900/60">
            <button
              type="button"
              onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
              disabled={slideIdx === 0}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden />
              Prev
            </button>

            <div className="flex flex-wrap items-center justify-center gap-1">
              {deck.slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  title={`${idx + 1}. ${s.title}`}
                  className={cn(
                    "rounded-md border px-2 py-0.5 font-mono text-xs font-semibold transition-colors",
                    idx === slideIdx
                      ? tone.slideActive
                      : "border-transparent text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
                  )}
                >
                  {idx + 1}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setSlideIdx((i) => Math.min(deck.slides.length - 1, i + 1))}
              disabled={slideIdx === deck.slides.length - 1}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Next
              <ChevronRight className="h-4 w-4" aria-hidden />
            </button>
          </div>

          <SlideCard
            slide={current}
            index={slideIdx}
            total={deck.slides.length}
            showNotes={showNotes}
            pillClass={tone.pill}
            htmlByKey={htmlByKey}
          />

          <p className="print:hidden text-center text-xs text-zinc-400 dark:text-zinc-500">
            Tip: Use <kbd className="rounded border border-zinc-300 px-1 font-mono dark:border-zinc-700">←</kbd>{" "}
            <kbd className="rounded border border-zinc-300 px-1 font-mono dark:border-zinc-700">→</kbd> arrow keys to switch slides during screen-share.
          </p>
        </div>
      )}

      {mode === "scroll" && (
        <div className="space-y-8">
          {deck.slides.map((slide, idx) => (
            <SlideCard
              key={slide.id}
              slide={slide}
              index={idx}
              total={deck.slides.length}
              showNotes={showNotes}
              pillClass={tone.pill}
              htmlByKey={htmlByKey}
            />
          ))}
        </div>
      )}

      {mode === "templates" && (
        <div className="space-y-6">
          {deck.templates.map((tpl) => (
            <section
              key={tpl.id}
              className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60"
            >
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-zinc-200 pb-3 dark:border-zinc-800">
                <div>
                  <span className={cn("rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wider", tone.pill)}>
                    {tpl.category}
                  </span>
                  <h2 className="mt-2 text-lg font-semibold text-zinc-950 dark:text-white">{tpl.title}</h2>
                  <p className="mt-1 text-[14px] leading-6 text-zinc-600 dark:text-zinc-300">
                    <Rich text={tpl.desc} />
                  </p>
                </div>
                <CopyBtn code={tpl.code} label={`Copy ${tpl.filename}`} />
              </div>

              <CodeBox code={tpl.code} html={htmlByKey[`tpl:${tpl.id}`]} label={tpl.filename} />

              {tpl.optionsBreakdown && tpl.optionsBreakdown.length > 0 && (
                <div className="overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800">
                  <div className="border-b border-zinc-200 bg-zinc-50/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                    Every Key / Option Explained
                  </div>
                  <table className="w-full border-collapse text-left text-[13.5px] leading-6">
                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                      {tpl.optionsBreakdown.map((opt) => (
                        <tr key={opt.key} className="align-top">
                          <td className="w-44 px-4 py-2 font-mono text-[12.5px] font-semibold text-zinc-950 dark:text-zinc-100">
                            {opt.key}
                          </td>
                          <td className="px-4 py-2 text-zinc-700 dark:text-zinc-300">
                            <Rich text={opt.meaning} />
                            {opt.tip && (
                              <span className="mt-0.5 block text-xs text-zinc-500 dark:text-zinc-400">
                                Tip: <Rich text={opt.tip} />
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ))}
        </div>
      )}

      {deck.relatedLinks && deck.relatedLinks.length > 0 && (
        <div className="print:hidden flex flex-wrap gap-2 border-t border-zinc-200 pt-5 dark:border-zinc-800">
          {deck.relatedLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 transition-colors hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:text-white"
            >
              <span>{link.label}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
