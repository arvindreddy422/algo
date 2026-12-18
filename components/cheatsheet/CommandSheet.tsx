import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CommandCopy } from "@/components/cheatsheet/CommandCopy";
import { highlightCode } from "@/lib/golang/highlight";
import type { CommandSheetData } from "@/lib/cheatsheets/command";
import { cn } from "@/lib/utils";

const tones = {
  orange: {
    eyebrow: "text-orange-800 dark:text-orange-300",
    number: "bg-orange-100 text-orange-800 dark:bg-orange-950/80 dark:text-orange-300",
    asked: "text-orange-700 dark:text-orange-300",
    chip: "hover:border-orange-400 hover:text-zinc-950 dark:hover:border-orange-700 dark:hover:text-white",
    link: "text-orange-800 hover:underline dark:text-orange-300",
    study: "border-orange-200/90 bg-orange-50/70 dark:border-orange-900/70 dark:bg-orange-950/25",
  },
  emerald: {
    eyebrow: "text-emerald-800 dark:text-emerald-300",
    number: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300",
    asked: "text-emerald-700 dark:text-emerald-300",
    chip: "hover:border-emerald-400 hover:text-zinc-950 dark:hover:border-emerald-700 dark:hover:text-white",
    link: "text-emerald-800 hover:underline dark:text-emerald-300",
    study: "border-emerald-200/90 bg-emerald-50/70 dark:border-emerald-900/70 dark:bg-emerald-950/25",
  },
} as const;

function InlineCode({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={index}
          className="rounded bg-zinc-100 px-1 py-0.5 font-mono text-[0.9em] text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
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

export async function CommandSheet({
  sheet,
  tone,
  related,
}: {
  sheet: CommandSheetData;
  tone: keyof typeof tones;
  related?: { href: string; label: string };
}) {
  const accent = tones[tone];
  const sections = await Promise.all(
    sheet.sections.map(async (section) => ({
      ...section,
      patterns: await Promise.all(
        (section.patterns ?? []).map(async (pattern) => ({
          ...pattern,
          html: await highlightCode(pattern.code, pattern.lang ?? "bash"),
        }))
      ),
    }))
  );

  const commands = sections.reduce((sum, section) => sum + (section.rows?.length ?? 0), 0);
  const answers = sections.reduce((sum, section) => sum + (section.answers?.length ?? 0), 0);

  return (
    <div className="mx-auto max-w-4xl space-y-10 pb-16">
      <header className="space-y-4 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className={cn("text-xs font-semibold uppercase tracking-[0.16em]", accent.eyebrow)}>
            Cheat sheet · {sheet.kicker}
          </p>
          <p className="font-mono text-xs text-zinc-400 dark:text-zinc-500">
            {commands} commands · {answers} interview answers
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
              {sheet.title}
            </h1>
            <p className="mt-1.5 max-w-[66ch] text-[15px] leading-6 text-zinc-600 dark:text-zinc-300">
              {sheet.subtitle}
            </p>
          </div>
          {related ? (
            <Link href={related.href} className={cn("inline-flex shrink-0 items-center gap-1.5 text-xs font-medium", accent.link)}>
              {related.label}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          ) : null}
        </div>

        <nav aria-label="Jump to section" className="flex flex-wrap gap-1.5 pt-1">
          {sections.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className={cn(
                "rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-600 transition-colors dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300",
                accent.chip
              )}
            >
              {section.title}
            </a>
          ))}
        </nav>
      </header>

      <div className="space-y-12">
        {sections.map((section, index) => {
          const studyOnly = !section.rows?.length && section.patterns.length === 0 && !!section.answers?.length;
          return (
            <section key={section.id} id={section.id} className="scroll-mt-24 space-y-4">
              <div className="flex items-start gap-3">
                <span className={cn("mt-0.5 inline-flex h-7 min-w-7 items-center justify-center rounded-md px-1.5 font-mono text-xs font-semibold", accent.number)}>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h2 className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">{section.title}</h2>
                  <p className="mt-1 max-w-[68ch] text-sm leading-6 text-zinc-600 dark:text-zinc-300">{section.blurb}</p>
                </div>
              </div>

              {section.rows && section.rows.length > 0 ? (
                <div className="overflow-hidden rounded-xl border border-zinc-200/90 bg-white dark:border-zinc-800 dark:bg-zinc-900/50">
                  <div className="hidden grid-cols-[minmax(13rem,18rem)_minmax(0,1fr)_2.5rem] gap-x-4 border-b border-zinc-200 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-400 md:grid dark:border-zinc-800">
                    <span>You want</span>
                    <span>Command</span>
                  </div>
                  <ul className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                    {section.rows.map((row) => (
                      <li key={`${section.id}-${row.task}`} className="px-4 py-2.5">
                        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 md:grid-cols-[minmax(13rem,18rem)_minmax(0,1fr)_auto] md:items-center">
                          <p className="col-start-1 row-start-1 text-[13.5px] leading-5 text-zinc-700 dark:text-zinc-300">
                            {row.task}
                            {row.asked ? (
                              <span className={cn("ml-2 align-middle text-[10px] font-semibold uppercase tracking-wider", accent.asked)}>
                                Interview
                              </span>
                            ) : null}
                          </p>
                          <code className="col-span-2 col-start-1 row-start-2 mt-1 block overflow-x-auto whitespace-nowrap font-mono text-[13px] text-zinc-950 md:col-span-1 md:col-start-2 md:row-start-1 md:mt-0 dark:text-zinc-50">
                            {row.command}
                          </code>
                          <div className="col-start-2 row-start-1 justify-self-end md:col-start-3">
                            <CommandCopy code={row.command} />
                          </div>
                        </div>
                        {row.note ? (
                          <p className="mt-1 max-w-[75ch] text-xs leading-5 text-zinc-500 dark:text-zinc-400">
                            <InlineCode text={row.note} />
                          </p>
                        ) : null}
                        {row.warn ? (
                          <p className="mt-1 max-w-[75ch] text-xs leading-5 text-amber-800 dark:text-amber-200">
                            <InlineCode text={row.warn} />
                          </p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {section.patterns.length > 0 ? (
                <div className="space-y-3">
                  {section.patterns.map((pattern) => (
                    <article
                      key={pattern.title}
                      className="overflow-hidden rounded-xl border border-zinc-200/90 bg-white dark:border-zinc-800 dark:bg-zinc-900/50"
                    >
                      <header className="flex items-center justify-between gap-3 border-b border-zinc-100 px-4 py-2 dark:border-zinc-800">
                        <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">{pattern.title}</h3>
                        <CommandCopy code={pattern.code} labeled />
                      </header>
                      {pattern.why ? (
                        <p className="border-b border-zinc-100 px-4 py-2 text-[13px] leading-6 text-zinc-600 dark:border-zinc-800 dark:text-zinc-300">
                          <InlineCode text={pattern.why} />
                        </p>
                      ) : null}
                      {pattern.warn ? (
                        <p className="border-b border-amber-200/80 bg-amber-50 px-4 py-2 text-xs leading-5 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
                          <InlineCode text={pattern.warn} />
                        </p>
                      ) : null}
                      <div
                        className="cs-code max-w-full overflow-x-auto"
                        dangerouslySetInnerHTML={{ __html: pattern.html }}
                      />
                    </article>
                  ))}
                </div>
              ) : null}

              {section.answers && section.answers.length > 0 ? (
                <ol className={cn("space-y-5 rounded-xl border px-4 py-4 sm:px-5", studyOnly ? accent.study : "border-zinc-200 bg-zinc-50/80 dark:border-zinc-800 dark:bg-zinc-900/40")}>
                  {section.answers.map((answer, answerIndex) => (
                    <li key={answer.q} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-2">
                      <span className="pt-0.5 font-mono text-xs text-zinc-400">{String(answerIndex + 1).padStart(2, "0")}</span>
                      <div>
                        <p className="text-sm font-semibold text-zinc-950 dark:text-white">
                          <InlineCode text={answer.q} />
                        </p>
                        <p className="mt-1 text-sm leading-6 text-zinc-600 dark:text-zinc-300">
                          <InlineCode text={answer.a} />
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : null}
            </section>
          );
        })}
      </div>
    </div>
  );
}
