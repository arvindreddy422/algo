"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Search, Sparkles, TriangleAlert, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { RefTable, RenderedSection, RenderedSnippet } from "@/lib/cheatsheets/types";

function tableText(table: RefTable) {
  return [table.title ?? "", ...table.columns, ...table.rows.flat()].join(" ").toLowerCase();
}

function snippetText(snippet: RenderedSnippet) {
  return [snippet.title, snippet.code, snippet.desc, snippet.output, snippet.note, snippet.warn, snippet.tag]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function matches(text: string, terms: string[]) {
  return terms.every((term) => text.includes(term));
}

function CopyButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 1200);
      }}
      title="Copy"
      className="rounded-md p-1.5 text-stone-500 transition-colors hover:bg-stone-200 hover:text-stone-900 dark:hover:bg-zinc-700 dark:hover:text-zinc-100"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
}

function Rich({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={index}
          className="rounded bg-stone-100 px-1 py-0.5 font-mono text-[0.9em] text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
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

function ProseCard({ snippet }: { snippet: RenderedSnippet }) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3.5 dark:border-zinc-800 dark:bg-zinc-900/50">
      <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">{snippet.title}</p>
      <p className="mt-1.5 whitespace-pre-wrap text-[14.5px] leading-7 text-zinc-700 dark:text-zinc-300">
        <Rich text={snippet.code} />
      </p>
      {snippet.note ? (
        <p className="mt-2 text-xs leading-5 text-stone-500 dark:text-zinc-400">
          <Rich text={snippet.note} />
        </p>
      ) : null}
    </div>
  );
}

function CodeCard({ snippet }: { snippet: RenderedSnippet }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex flex-wrap items-center gap-2 border-b border-stone-200 px-3 py-2 dark:border-zinc-800">
        <span className="min-w-0 flex-1 text-sm font-semibold text-zinc-950 dark:text-zinc-100">{snippet.title}</span>
        {snippet.tag ? (
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900 dark:bg-amber-500/20 dark:text-amber-200">
            {snippet.tag}
          </span>
        ) : null}
        {snippet.added ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900 dark:bg-amber-500/20 dark:text-amber-200">
            <Sparkles className="h-3 w-3" />
            Added
          </span>
        ) : null}
        <CopyButton code={snippet.code} />
      </div>
      {snippet.desc ? (
        <p className="border-b border-stone-100 px-3 py-2 text-[13px] leading-6 text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
          <Rich text={snippet.desc} />
        </p>
      ) : null}
      {snippet.warn ? (
        <p className="flex items-start gap-2 border-b border-rose-100 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300">
          <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            <Rich text={snippet.warn} />
          </span>
        </p>
      ) : null}
      <div className="cs-code max-w-full overflow-x-auto" dangerouslySetInnerHTML={{ __html: snippet.html }} />
      {snippet.output ? (
        <pre className="border-t border-stone-100 bg-stone-50 px-3 py-2 font-mono text-xs leading-5 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
          {snippet.output}
        </pre>
      ) : null}
      {snippet.note ? (
        <p className="border-t border-stone-100 px-3 py-2 text-xs leading-5 text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
          <Rich text={snippet.note} />
        </p>
      ) : null}
    </div>
  );
}

function ReferenceTable({ table }: { table: RefTable }) {
  return (
    <div className="space-y-2">
      {table.title ? (
        <p className="flex items-center gap-2 text-sm font-semibold text-zinc-800 dark:text-zinc-200">
          {table.title}
          {table.added ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900 dark:bg-amber-500/20 dark:text-amber-200">
              <Sparkles className="h-3 w-3" />
              Added
            </span>
          ) : null}
        </p>
      ) : null}
      <div className="overflow-x-auto rounded-2xl border border-stone-200 dark:border-zinc-800">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-stone-100 text-stone-800 dark:bg-zinc-900 dark:text-zinc-200">
            <tr>
              {table.columns.map((col, index) => (
                <th key={index} className="px-4 py-2 font-semibold">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, rowIndex) => (
              <tr key={rowIndex} className="border-t border-stone-200 align-top even:bg-stone-50 dark:border-zinc-800 dark:even:bg-zinc-900/60">
                {row.map((cell, cellIndex) => (
                  <td
                    key={cellIndex}
                    className={cn(
                      "px-4 py-2 text-zinc-700 dark:text-zinc-300",
                      cellIndex === 0 && "font-medium text-zinc-950 dark:text-zinc-100"
                    )}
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

export function LldSheetView({ sections }: { sections: RenderedSection[] }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState("all");
  const terms = useMemo(() => query.toLowerCase().split(/\s+/).filter(Boolean), [query]);

  const visible = useMemo(() => {
    return sections
      .filter((section) => active === "all" || section.id === active)
      .map((section) => {
        const groups = section.groups
          .map((group) => {
            const groupText = group.title.toLowerCase();
            const snippets = group.snippets.filter(
              (snippet) => !terms.length || matches(`${groupText} ${snippetText(snippet)}`, terms)
            );
            const tables = terms.length
              ? (group.tables ?? []).filter((table) => matches(`${groupText} ${tableText(table)}`, terms))
              : (group.tables ?? []);
            return { ...group, snippets, tables };
          })
          .filter((group) => group.snippets.length > 0 || group.tables.length > 0);
        return { ...section, groups };
      })
      .filter((section) => section.groups.length > 0);
  }, [sections, active, terms]);

  const total = sections.reduce((n, section) => n + section.groups.reduce((m, group) => m + group.snippets.length, 0), 0);
  const shown = visible.reduce((n, section) => n + section.groups.reduce((m, group) => m + group.snippets.length, 0), 0);

  return (
    <div className="min-w-0">
      <div className="sticky top-0 z-10 -mx-1 mb-6 bg-gray-50/95 px-1 pb-3 pt-1 backdrop-blur dark:bg-zinc-950/95">
        <label className="flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-3 py-2.5 shadow-sm ring-4 ring-transparent transition focus-within:border-amber-600 focus-within:ring-amber-600/15 dark:border-zinc-700 dark:bg-zinc-900">
          <Search className="h-4 w-4 shrink-0 text-stone-400" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search patterns, systems, or classes…"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-stone-400"
          />
          {query ? (
            <button type="button" onClick={() => setQuery("")} className="text-stone-400 hover:text-stone-700 dark:hover:text-zinc-200">
              <X className="h-4 w-4" />
            </button>
          ) : null}
          <span className="shrink-0 text-xs tabular-nums text-stone-500">
            {shown}/{total}
          </span>
        </label>
      </div>

      <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start lg:gap-8">
        <nav aria-label="Sections" className="mb-6 lg:sticky lg:top-20 lg:mb-0 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto">
          <div className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:pb-0">
            <button
              type="button"
              onClick={() => setActive("all")}
              className={cn(
                "shrink-0 rounded-lg px-3 py-1.5 text-left text-[13px] font-medium lg:w-full",
                active === "all"
                  ? "bg-amber-700 text-white"
                  : "text-stone-600 hover:bg-stone-100 dark:text-zinc-300 dark:hover:bg-zinc-900"
              )}
            >
              All sections
            </button>
            {sections.map((section) => (
              <button
                key={section.id}
                type="button"
                onClick={() => setActive(section.id)}
                className={cn(
                  "shrink-0 rounded-lg px-3 py-1.5 text-left text-[13px] font-medium lg:w-full",
                  active === section.id
                    ? "bg-amber-700 text-white"
                    : "text-stone-600 hover:bg-stone-100 dark:text-zinc-300 dark:hover:bg-zinc-900"
                )}
              >
                {section.title}
                {section.added ? <Sparkles className="ml-1 inline h-3 w-3 text-amber-500" /> : null}
              </button>
            ))}
          </div>
        </nav>

        <div className="min-w-0 space-y-10">
          {visible.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-stone-300 p-8 text-center text-sm text-stone-500 dark:border-zinc-700">
              {query ? `Nothing matches “${query}”.` : "Nothing to show."}
            </p>
          ) : null}

          {visible.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-24 space-y-5">
              <h2 className="border-b border-stone-200 pb-2 text-xl font-semibold tracking-tight text-zinc-950 dark:border-zinc-800 dark:text-white">
                {section.title}
                {section.added ? (
                  <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 align-middle text-[11px] font-semibold text-amber-900 dark:bg-amber-500/20 dark:text-amber-200">
                    <Sparkles className="h-3 w-3" />
                    Added
                  </span>
                ) : null}
              </h2>
              {section.intro ? (
                <p className="max-w-3xl text-[15px] leading-7 text-zinc-600 dark:text-zinc-400">
                  <Rich text={section.intro} />
                </p>
              ) : null}

              {section.groups.map((group) => (
                <div key={group.title} className="space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-stone-500 dark:text-zinc-400">{group.title}</h3>
                  {group.snippets.map((snippet, snippetIndex) =>
                    snippet.lang === "plaintext" ? (
                      <ProseCard key={`${snippet.title}-${snippetIndex}`} snippet={snippet} />
                    ) : (
                      <CodeCard key={`${snippet.title}-${snippetIndex}`} snippet={snippet} />
                    )
                  )}
                  {group.tables.map((table, index) => (
                    <ReferenceTable key={(table.title ?? "") + index} table={table} />
                  ))}
                </div>
              ))}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
