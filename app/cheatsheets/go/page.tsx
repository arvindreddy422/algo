import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, TriangleAlert } from "lucide-react";
import { GoCopyButton } from "@/components/cheatsheet/GoCopyButton";
import { goSheet } from "@/lib/cheatsheets/go";
import { renderSections } from "@/lib/cheatsheets/render";

export const metadata: Metadata = {
  title: "Go Cheat Sheet | DSA Coach",
  description: goSheet.subtitle,
};

export default async function GoCheatSheetPage() {
  const sections = await renderSections(goSheet);
  const snippetCount = sections.reduce(
    (sum, s) => sum + s.groups.reduce((gSum, g) => gSum + g.snippets.length, 0),
    0
  );

  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-16">
      <header className="space-y-4 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-700 dark:text-sky-400">
            Cheat sheet · Go
          </span>
          <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500">
            {sections.length} sections · {snippetCount} snippets
          </span>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
              {goSheet.title}
            </h1>
            <p className="mt-1.5 max-w-[66ch] text-[15px] leading-6 text-zinc-600 dark:text-zinc-300">
              {goSheet.subtitle}
            </p>
          </div>
          <Link
            href="/golang"
            className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-sky-700 hover:underline dark:text-sky-400"
          >
            Full Go path
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </div>

        <nav aria-label="Jump to section" className="flex flex-wrap gap-1.5 pt-1">
          {sections.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-600 transition-colors hover:border-sky-400/70 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-sky-600/60 dark:hover:text-white"
            >
              {section.title}
            </a>
          ))}
        </nav>
      </header>

      <div className="space-y-10">
        {sections.map((section, sectionIdx) => (
          <section key={section.id} id={section.id} className="scroll-mt-20 space-y-4">
            <h2 className="border-b border-zinc-200 pb-2 text-xl font-semibold tracking-tight text-zinc-950 dark:border-zinc-800 dark:text-white">
              <span className="mr-2 font-mono text-sm font-medium text-zinc-400">
                {String(sectionIdx + 1).padStart(2, "0")}
              </span>
              {section.title}
            </h2>

            {section.quick && section.quick.length > 0 ? (
              <div
                tabIndex={0}
                role="region"
                aria-label={`${section.title} commands`}
                className="overflow-x-auto rounded-xl border border-zinc-200/90 bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/50 dark:border-zinc-800 dark:bg-zinc-900/50"
              >
                <table className="w-full border-collapse text-left text-[13.5px] leading-6">
                  <thead className="border-b border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                    <tr>
                      <th scope="col" className="px-4 py-2 font-medium">
                        Task
                      </th>
                      <th scope="col" className="px-4 py-2 font-medium">
                        Command
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
                    {section.quick.map(([task, cmd]) => (
                      <tr key={task}>
                        <td className="px-4 py-2 text-zinc-600 dark:text-zinc-300">{task}</td>
                        <td className="px-4 py-2">
                          <code className="font-mono text-[13px] text-zinc-900 dark:text-zinc-100">
                            {cmd}
                          </code>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}

            {/* Snippets stacked cleanly one after another (single column) */}
            <div className="space-y-3">
              {section.groups.flatMap((group) =>
                group.snippets.map((snippet) => (
                  <article
                    key={`${section.id}-${snippet.title}`}
                    className="overflow-hidden rounded-xl border border-zinc-200/90 bg-white dark:border-zinc-800 dark:bg-zinc-900/50"
                  >
                    <header className="flex items-center justify-between gap-2 border-b border-zinc-100 px-4 py-2.5 dark:border-zinc-800/80">
                      <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                        {snippet.title}
                      </h3>
                      <GoCopyButton code={snippet.code} />
                    </header>

                    {snippet.desc ? (
                      <p className="border-b border-zinc-100 px-4 py-2 text-[13.5px] leading-6 text-zinc-600 dark:border-zinc-800/80 dark:text-zinc-300">
                        {snippet.desc}
                      </p>
                    ) : null}

                    {snippet.warn ? (
                      <p className="flex items-start gap-2 border-b border-amber-200/70 bg-amber-50/70 px-4 py-2 text-xs font-medium text-amber-900 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-200">
                        <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                        <span>{snippet.warn}</span>
                      </p>
                    ) : null}

                    <div
                      role="region"
                      aria-label={`${snippet.title} code`}
                      tabIndex={0}
                      className="cs-code max-w-full overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/50"
                      dangerouslySetInnerHTML={{ __html: snippet.html }}
                    />
                  </article>
                ))
              )}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
