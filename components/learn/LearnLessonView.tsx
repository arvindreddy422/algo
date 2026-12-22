import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, ExternalLink } from "lucide-react";
import { InternalsCode } from "@/components/internals/CodeBlock";
import type { LearnBlock, LearnLesson } from "@/lib/learn/types";

const linkClass =
  "inline-flex items-center gap-1 font-medium text-blue-600 underline decoration-blue-500/40 underline-offset-2 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300";

function Rich({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\((?:https?:\/\/|\/)[^)\s]*\)|`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith("[") && part.includes("](") && part.endsWith(")")) {
      const splitAt = part.indexOf("](");
      const label = part.slice(1, splitAt);
      const href = part.slice(splitAt + 2, -1);
      if (href.startsWith("/")) {
        return (
          <Link key={index} href={href} className={linkClass}>
            {label}
          </Link>
        );
      }
      if (href.startsWith("http://") || href.startsWith("https://")) {
        return (
          <a key={index} href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
            <span>{label}</span>
            <ExternalLink className="h-3 w-3 shrink-0" aria-hidden />
          </a>
        );
      }
    }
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
  });
}

const accentStyles = {
  indigo: {
    eyebrow: "text-indigo-700 dark:text-indigo-300",
    badge: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300",
    tocHover: "hover:border-indigo-300 hover:bg-indigo-50/40 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/20",
    sectionNum: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/80 dark:text-indigo-300",
  },
  cyan: {
    eyebrow: "text-cyan-700 dark:text-cyan-300",
    badge: "bg-cyan-100 text-cyan-800 dark:bg-cyan-950/70 dark:text-cyan-300",
    tocHover: "hover:border-cyan-300 hover:bg-cyan-50/40 dark:hover:border-cyan-700 dark:hover:bg-cyan-950/20",
    sectionNum: "bg-cyan-100 text-cyan-800 dark:bg-cyan-950/80 dark:text-cyan-300",
  },
  emerald: {
    eyebrow: "text-emerald-700 dark:text-emerald-300",
    badge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300",
    tocHover: "hover:border-emerald-300 hover:bg-emerald-50/40 dark:hover:border-emerald-700 dark:hover:bg-emerald-950/20",
    sectionNum: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300",
  },
} as const;

const calloutTone = {
  rule: "border-emerald-200 bg-emerald-50/80 dark:border-emerald-900 dark:bg-emerald-950/30",
  trap: "border-rose-200 bg-rose-50/80 dark:border-rose-900 dark:bg-rose-950/30",
  tip: "border-sky-200 bg-sky-50/80 dark:border-sky-900 dark:bg-sky-950/30",
  checkpoint: "border-amber-200 bg-amber-50/80 dark:border-amber-900 dark:bg-amber-950/25",
} as const;

function BlockList({
  blocks,
  sectionId,
  htmlByKey,
}: {
  blocks: LearnBlock[];
  sectionId: string;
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
        if (block.type === "h") {
          return (
            <h3 key={index} className="pt-3 text-[17px] font-semibold tracking-tight text-zinc-950 dark:text-white">
              {block.text}
            </h3>
          );
        }
        if (block.type === "ul") {
          return (
            <ul key={index} className="list-disc space-y-2 pl-5 text-[15.5px] leading-7 text-zinc-800 dark:text-zinc-200">
              {block.items.map((item, i) => (
                <li key={`${index}-${i}`}>
                  <Rich text={item} />
                </li>
              ))}
            </ul>
          );
        }
        if (block.type === "ol") {
          return (
            <ol key={index} className="list-decimal space-y-2 pl-5 text-[15.5px] leading-7 text-zinc-800 dark:text-zinc-200">
              {block.items.map((item, i) => (
                <li key={`${index}-${i}`}>
                  <Rich text={item} />
                </li>
              ))}
            </ol>
          );
        }
        if (block.type === "code") {
          const html = htmlByKey[`${sectionId}-${index}`];
          const label = block.label ?? block.lang.toUpperCase();
          return (
            <div key={index}>
              {block.caption && (
                <p className="mb-1.5 text-[13.5px] leading-6 text-zinc-600 dark:text-zinc-400">
                  <Rich text={block.caption} />
                </p>
              )}
              {html ? (
                <InternalsCode code={block.code.trim()} html={html} label={label} />
              ) : (
                <pre className="overflow-x-auto rounded-lg border border-zinc-200 bg-zinc-50 p-3 font-mono text-[13px] leading-6 dark:border-zinc-800 dark:bg-zinc-900">
                  {block.code.trim()}
                </pre>
              )}
            </div>
          );
        }
        if (block.type === "table") {
          return (
            <div
              key={index}
              className="my-4 overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/40"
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
                        <th key={hi} className="px-4 py-2.5 font-semibold">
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
                            className={`px-4 py-2.5 ${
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
            <div key={index} className={`rounded-xl border px-4 py-3.5 ${calloutTone[block.tone]}`}>
              <p className="text-sm font-semibold text-zinc-950 dark:text-white">{block.title}</p>
              <p className="mt-1 text-[14.5px] leading-6 text-zinc-800 dark:text-zinc-200">
                <Rich text={block.text} />
              </p>
              {block.items && block.items.length > 0 && (
                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[14px] leading-6 text-zinc-800 dark:text-zinc-200">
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
        return null;
      })}
    </div>
  );
}

export function LearnLessonView({
  lesson,
  htmlByKey,
}: {
  lesson: LearnLesson;
  htmlByKey: Record<string, string>;
}) {
  const tone = accentStyles[lesson.accent];

  return (
    <article className="mx-auto min-w-0 max-w-3xl space-y-10 pb-16">
      <header className="space-y-4 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className={`text-xs font-semibold uppercase tracking-[0.16em] ${tone.eyebrow}`}>{lesson.eyebrow}</p>
          <span className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold ${tone.badge}`}>
            {lesson.sections.length} chapters · {lesson.readTime}
          </span>
        </div>

        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
          {lesson.title}
        </h1>
        <p className="max-w-[68ch] text-[15.5px] leading-7 text-zinc-600 dark:text-zinc-300">{lesson.subtitle}</p>

        <div className="rounded-xl border border-zinc-200/90 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-900/40">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
            What you will learn
          </p>
          <ul className="mt-2.5 space-y-1.5">
            {lesson.objectives.map((objective, idx) => (
              <li key={idx} className="flex items-start gap-2 text-[14px] leading-6 text-zinc-700 dark:text-zinc-300">
                <CheckCircle2 className={`mt-1 h-4 w-4 shrink-0 ${tone.eyebrow}`} aria-hidden />
                <span>
                  <Rich text={objective} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      </header>

      <nav aria-label="Lesson chapters" className="space-y-2.5">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
          Chapter outline
        </p>
        <ol className="space-y-2">
          {lesson.sections.map((section, idx) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className={`flex items-start gap-3 rounded-xl border border-zinc-200/80 bg-white px-4 py-3 transition-colors dark:border-zinc-800 dark:bg-zinc-900/40 ${tone.tocHover}`}
              >
                <span
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-semibold ${tone.sectionNum}`}
                >
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-zinc-950 dark:text-white">{section.title}</span>
                  <span className="mt-0.5 block text-[13px] leading-5 text-zinc-600 dark:text-zinc-400">
                    {section.summary}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="space-y-12">
        {lesson.sections.map((section, idx) => (
          <section key={section.id} id={section.id} className="scroll-mt-24 space-y-4 border-t border-zinc-200/80 pt-8 dark:border-zinc-800">
            <div className="flex items-start gap-3">
              <span
                className={`mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-semibold ${tone.sectionNum}`}
              >
                {String(idx + 1).padStart(2, "0")}
              </span>
              <div>
                <h2 className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">{section.title}</h2>
                <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{section.summary}</p>
              </div>
            </div>

            <BlockList blocks={section.blocks} sectionId={section.id} htmlByKey={htmlByKey} />
          </section>
        ))}
      </div>

      {(lesson.prev || lesson.next) && (
        <nav
          aria-label="Related lessons"
          className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-6 dark:border-zinc-800"
        >
          {lesson.prev ? (
            <Link
              href={lesson.prev.href}
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
              <span>{lesson.prev.label}</span>
            </Link>
          ) : (
            <span />
          )}
          {lesson.next && (
            <Link
              href={lesson.next.href}
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <span>{lesson.next.label}</span>
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          )}
        </nav>
      )}
    </article>
  );
}
