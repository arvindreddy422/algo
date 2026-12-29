import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { InternalsCode } from "@/components/internals/CodeBlock";
import { highlightCode } from "@/lib/golang/highlight";
import type { InterviewTrack } from "@/lib/interview/types";

function InlineRich({ text }: { text: string }) {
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

export async function QuestionBank({
  track,
  questionCount,
}: {
  track: InterviewTrack;
  questionCount: number;
}) {
  const codeJobs: Array<{ key: string; code: string; lang: string }> = [];
  track.levels.forEach((level) => {
    level.topics.forEach((topic) => {
      topic.questions.forEach((item, index) => {
        if (item.code) {
          codeJobs.push({
            key: `${level.id}:${topic.id}:${index}`,
            code: item.code.trim(),
            lang: item.lang ?? "go",
          });
        }
      });
    });
  });

  const htmlEntries = await Promise.all(
    codeJobs.map(async (job) => [job.key, await highlightCode(job.code, job.lang)] as const)
  );
  const htmlByKey = Object.fromEntries(htmlEntries);

  return (
    <div className="space-y-10 pb-16">
      <header className="overflow-hidden rounded-3xl border border-violet-200 bg-gradient-to-br from-violet-50 via-white to-white p-6 shadow-sm dark:border-violet-900 dark:from-violet-950/50 dark:via-zinc-950 dark:to-zinc-950 sm:p-8">
        <Link
          href="/interview"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-violet-700 hover:text-violet-900 dark:text-violet-300 dark:hover:text-violet-100"
        >
          <ArrowLeft className="h-4 w-4" />
          Interview
        </Link>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-violet-700 dark:text-violet-300">
          Interview · {track.title}
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
          {track.title} interview questions
        </h1>
        <p className="mt-2.5 max-w-3xl text-[15.5px] leading-7 text-zinc-600 dark:text-zinc-300">{track.blurb}</p>
        <p className="mt-3 text-sm text-zinc-500">
          {track.levels.length} levels · {questionCount} high-impact questions · answer out loud first, then expand to verify
        </p>
        <nav className="mt-6 flex flex-wrap gap-2">
          {track.guideHref && (
            <Link
              href={track.guideHref}
              className="rounded-xl bg-violet-600 px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-violet-700"
            >
              {track.guideLabel ?? "Open Learning Guide"}
            </Link>
          )}
          {track.levels.map((level) => (
            <a
              key={level.id}
              href={`#${level.id}`}
              className="rounded-xl border border-violet-300 px-3 py-1.5 text-sm font-semibold text-violet-800 transition-colors hover:bg-violet-100 dark:border-violet-800 dark:text-violet-200 dark:hover:bg-violet-950/50"
            >
              {level.title.replace(/^\d+\.\s*/, "")}
            </a>
          ))}
        </nav>
      </header>

      <div className="space-y-12">
        {track.levels.map((level) => {
          const levelCount = level.topics.reduce((n, t) => n + t.questions.length, 0);
          return (
            <section key={level.id} id={level.id} className="scroll-mt-24">
              <div className="mb-6 border-b border-zinc-200 pb-4 dark:border-zinc-800">
                <h2 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">{level.title}</h2>
                <p className="mt-1 text-zinc-600 dark:text-zinc-300">{level.subtitle}</p>
                <p className="mt-1 text-sm text-zinc-500">
                  {level.focus} · {levelCount} questions
                </p>
              </div>

              <div className="space-y-8">
                {level.topics.map((topic) => (
                  <div key={topic.id}>
                    <h3 className="mb-3 text-lg font-semibold text-zinc-900 dark:text-zinc-100">{topic.title}</h3>
                    <ol className="space-y-2.5">
                      {topic.questions.map((item, i) => {
                        const codeHtml = htmlByKey[`${level.id}:${topic.id}:${i}`];
                        const hasReveal = Boolean(item.a || item.code);
                        return (
                          <li
                            key={`${topic.id}-${i}`}
                            className="flex gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900"
                          >
                            <span className="mt-0.5 w-7 shrink-0 text-right text-sm font-medium tabular-nums text-zinc-400">
                              {i + 1}.
                            </span>
                            <div className="min-w-0 flex-1 space-y-2">
                              <p className="text-[15px] leading-7 text-zinc-900 dark:text-zinc-100">
                                <InlineRich text={item.q} />
                              </p>
                              {item.hint ? (
                                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                                  Hint: <InlineRich text={item.hint} />
                                </p>
                              ) : null}
                              {hasReveal ? (
                                <details className="group rounded-lg border border-zinc-200/80 bg-zinc-50/70 open:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950/60">
                                  <summary className="cursor-pointer list-none px-3 py-1.5 text-xs font-semibold text-violet-700 hover:text-violet-900 dark:text-violet-300 dark:hover:text-violet-200 [&::-webkit-details-marker]:hidden">
                                    <span className="group-open:hidden">Show answer</span>
                                    <span className="hidden group-open:inline">Hide answer</span>
                                  </summary>
                                  <div className="space-y-2.5 border-t border-zinc-200/70 px-3 py-2.5 text-[14px] leading-6 text-zinc-700 dark:border-zinc-800 dark:text-zinc-300">
                                    {item.a ? (
                                      <p>
                                        <InlineRich text={item.a} />
                                      </p>
                                    ) : null}
                                    {item.code && codeHtml ? (
                                      <InternalsCode
                                        code={item.code.trim()}
                                        html={codeHtml}
                                        label={(item.lang ?? "go").toUpperCase()}
                                      />
                                    ) : null}
                                  </div>
                                </details>
                              ) : null}
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
