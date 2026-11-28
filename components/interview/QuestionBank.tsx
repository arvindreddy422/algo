import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { InterviewTrack } from "@/lib/interview/types";

export function QuestionBank({
  track,
  questionCount,
}: {
  track: InterviewTrack;
  questionCount: number;
}) {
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
        <p className="mt-4 text-sm font-semibold uppercase tracking-[0.18em] text-violet-700 dark:text-violet-300">
          Interview · {track.title}
        </p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-zinc-950 dark:text-white">
          {track.title} interview questions
        </h1>
        <p className="mt-3 max-w-3xl text-lg leading-8 text-zinc-600 dark:text-zinc-300">{track.blurb}</p>
        <p className="mt-3 text-sm text-zinc-500">
          {track.levels.length} levels · {questionCount} questions · answers not shown — practice speaking them
        </p>
        <nav className="mt-6 flex flex-wrap gap-2">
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
                    <ol className="space-y-2">
                      {topic.questions.map((item, i) => (
                        <li
                          key={`${topic.id}-${i}`}
                          className="flex gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900"
                        >
                          <span className="mt-0.5 w-7 shrink-0 text-right text-sm font-medium tabular-nums text-zinc-400">
                            {i + 1}.
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-[15px] leading-7 text-zinc-800 dark:text-zinc-200">{item.q}</p>
                            {item.hint && (
                              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Hint: {item.hint}</p>
                            )}
                          </div>
                        </li>
                      ))}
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
