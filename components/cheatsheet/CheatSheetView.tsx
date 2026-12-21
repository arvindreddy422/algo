"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Copy, ExternalLink, Search, Server, Sparkles, TriangleAlert, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { RefTable, RenderedSection, RenderedSnippet } from "@/lib/cheatsheets/types";
import { DsaDiagram } from "@/components/dsa/DsaDiagrams";

type Accent = "orange" | "emerald" | "sky" | "indigo" | "cyan";

const linkClass =
  "inline-flex items-center gap-1 font-medium text-blue-600 underline decoration-blue-500/40 underline-offset-2 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300";

function InlineRich({ text }: { text: string }) {
  const tokens = text.split(/(\[[^\]]+\]\((?:https?:\/\/|\/)[^)\s]*\)|`[^`]+`|\*\*[^*]+\*\*)/g);
  return (
    <>
      {tokens.map((part, i) => {
        if (part.startsWith("[") && part.includes("](") && part.endsWith(")")) {
          const splitAt = part.indexOf("](");
          const label = part.slice(1, splitAt);
          const href = part.slice(splitAt + 2, -1);
          if (href.startsWith("/")) {
            return (
              <Link key={i} href={href} className={linkClass}>
                {label}
              </Link>
            );
          }
          if (href.startsWith("http://") || href.startsWith("https://")) {
            return (
              <a key={i} href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                <span>{label}</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
            );
          }
        }
        if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
          return (
            <code
              key={i}
              className="rounded bg-zinc-100 px-1 py-0.5 font-mono text-[12px] text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
          return (
            <strong key={i} className="font-semibold text-zinc-900 dark:text-zinc-100">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return part;
      })}
    </>
  );
}

const accents: Record<Accent, { chip: string; chipActive: string; heading: string; ring: string; thead: string }> = {
  orange: {
    chip: "hover:border-orange-400 hover:text-orange-700 dark:hover:text-orange-300",
    chipActive: "border-orange-500 bg-orange-500 text-white dark:border-orange-500",
    heading: "border-orange-200 dark:border-orange-900",
    ring: "focus-within:border-orange-500 focus-within:ring-orange-500/20",
    thead: "bg-orange-50 text-orange-950 dark:bg-orange-950/50 dark:text-orange-50",
  },
  emerald: {
    chip: "hover:border-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300",
    chipActive: "border-emerald-600 bg-emerald-600 text-white dark:border-emerald-600",
    heading: "border-emerald-200 dark:border-emerald-900",
    ring: "focus-within:border-emerald-500 focus-within:ring-emerald-500/20",
    thead: "bg-emerald-50 text-emerald-950 dark:bg-emerald-950/50 dark:text-emerald-50",
  },
  sky: {
    chip: "hover:border-sky-400 hover:text-sky-700 dark:hover:text-sky-300",
    chipActive: "border-sky-600 bg-sky-600 text-white dark:border-sky-600",
    heading: "border-sky-200 dark:border-sky-900",
    ring: "focus-within:border-sky-500 focus-within:ring-sky-500/20",
    thead: "bg-sky-50 text-sky-950 dark:bg-sky-950/50 dark:text-sky-50",
  },
  indigo: {
    chip: "hover:border-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300",
    chipActive: "border-indigo-600 bg-indigo-600 text-white dark:border-indigo-600",
    heading: "border-indigo-200 dark:border-indigo-900",
    ring: "focus-within:border-indigo-500 focus-within:ring-indigo-500/20",
    thead: "bg-indigo-50 text-indigo-950 dark:bg-indigo-950/50 dark:text-indigo-50",
  },
  cyan: {
    chip: "hover:border-cyan-400 hover:text-cyan-700 dark:hover:text-cyan-300",
    chipActive: "border-cyan-600 bg-cyan-600 text-white dark:border-cyan-600",
    heading: "border-cyan-200 dark:border-cyan-900",
    ring: "focus-within:border-cyan-500 focus-within:ring-cyan-500/20",
    thead: "bg-cyan-50 text-cyan-950 dark:bg-cyan-950/50 dark:text-cyan-50",
  },
};

const dialectStyles: Record<string, string> = {
  STD: "bg-zinc-200 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200",
  MySQL: "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300",
  PG: "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300",
  "SQL Server": "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300",
  SQLite: "bg-teal-100 text-teal-700 dark:bg-teal-500/20 dark:text-teal-300",
};

const codeStyles = `
.cs-code .shiki {
  margin: 0;
  box-sizing: border-box;
  width: max-content;
  min-width: 100%;
  padding: 0.85rem 1rem;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 13.5px;
  line-height: 1.65;
}
.cs-code .shiki span { background-color: transparent; }
`;

function tableText(t: RefTable) {
  return [t.title ?? "", ...t.columns, ...t.rows.flat()].join(" ").toLowerCase();
}

function snippetText(s: RenderedSnippet) {
  return [s.title, s.code, s.desc, s.output, s.note, s.warn, s.tag].filter(Boolean).join(" ").toLowerCase();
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
      className="rounded-md p-1.5 text-zinc-500 transition-colors hover:bg-zinc-200 hover:text-zinc-900 dark:hover:bg-zinc-700 dark:hover:text-zinc-100"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
}

function Pill({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <span className={cn("flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold", className)}>
      {children}
    </span>
  );
}

function SnippetCard({ snippet, versionLabel }: { snippet: RenderedSnippet; versionLabel: string }) {
  const multilineOutput = snippet.output?.includes("\n");
  return (
    <div className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex flex-wrap items-center gap-2 border-b border-zinc-100 px-3 py-2 dark:border-zinc-800">
        <span className="min-w-0 flex-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">{snippet.title}</span>
        {snippet.since && (
          <Pill className="bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
            {versionLabel} {snippet.since}+
          </Pill>
        )}
        {snippet.selfHosted && (
          <Pill className="bg-zinc-200 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200">
            <Server className="h-3 w-3" />
            Self-hosted
          </Pill>
        )}
        {snippet.tag && <Pill className="bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300">{snippet.tag}</Pill>}
        {snippet.added && (
          <Pill className="bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
            <Sparkles className="h-3 w-3" />
            Added
          </Pill>
        )}
        <CopyButton code={snippet.code} />
      </div>
      {snippet.desc && (
        <p className="border-b border-zinc-100 px-3 py-2 text-[13px] leading-6 text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
          <InlineRich text={snippet.desc} />
        </p>
      )}
      {snippet.warn && (
        <p className="flex items-start gap-2 border-b border-red-100 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
          <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            <InlineRich text={snippet.warn} />
          </span>
        </p>
      )}
      <div className="cs-code max-w-full overflow-x-auto" dangerouslySetInnerHTML={{ __html: snippet.html }} />
      {multilineOutput && (
        <div className="border-t border-zinc-100 dark:border-zinc-800">
          <div className="px-3 pt-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">Output</div>
          <pre className="max-w-full overflow-x-auto px-3 pb-3 pt-1 font-mono text-[12.5px] leading-5 text-emerald-800 dark:text-emerald-300">
            {snippet.output}
          </pre>
        </div>
      )}
      {((snippet.output && !multilineOutput) || snippet.note) && (
        <div className="mt-auto space-y-1 border-t border-zinc-100 px-3 py-2 text-xs leading-5 dark:border-zinc-800">
          {snippet.output && !multilineOutput && (
            <p className="font-mono text-emerald-700 dark:text-emerald-300">
              <span className="select-none text-zinc-400">→ </span>
              {snippet.output}
            </p>
          )}
          {snippet.note && (
            <p className="text-zinc-600 dark:text-zinc-400">
              <InlineRich text={snippet.note} />
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function ReferenceTable({ table, thead }: { table: RefTable; thead: string }) {
  return (
    <div className="space-y-2">
      {table.title && (
        <p className="flex items-center gap-2 text-sm font-semibold text-zinc-800 dark:text-zinc-200">
          {table.title}
          {table.added && (
            <Pill className="bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
              <Sparkles className="h-3 w-3" />
              Added
            </Pill>
          )}
        </p>
      )}
      <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
        <table className="w-full border-collapse text-left text-sm">
          <thead className={thead}>
            <tr>
              {table.columns.map((col, i) => (
                <th key={i} className="px-4 py-2 font-semibold">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, r) => (
              <tr key={r} className="border-t border-zinc-200 align-top even:bg-zinc-50 dark:border-zinc-800 dark:even:bg-zinc-900/60">
                {row.map((cell, c) => (
                  <td key={c} className={cn("px-4 py-2 text-zinc-700 dark:text-zinc-300", c === 0 && "font-mono text-[13px] text-zinc-900 dark:text-zinc-100")}>
                    <InlineRich text={cell} />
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

export function CheatSheetView({
  sections,
  accent,
  placeholder = "Search commands, flags or tasks… (e.g. rebase -i, undo commit)",
  versions,
  versionLabel = "v",
  singleColumn = false,
  fullWidth = false,
}: {
  sections: RenderedSection[];
  accent: Accent;
  placeholder?: string;
  versions?: number[];
  versionLabel?: string;
  singleColumn?: boolean;
  fullWidth?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<string>("all");
  const [version, setVersion] = useState<number | null>(null);
  const [managed, setManaged] = useState(false);
  const tone = accents[accent];

  const hasSelfHosted = useMemo(
    () => sections.some((s) => s.groups.some((g) => g.snippets.some((sn) => sn.selfHosted))),
    [sections]
  );

  const terms = useMemo(() => query.toLowerCase().split(/\s+/).filter(Boolean), [query]);

  const visible = useMemo(() => {
    const fitsServer = (since?: number) => version === null || !since || since <= version;
    return sections
      .filter((section) => active === "all" || section.id === active)
      .map((section) => {
        const quick = terms.length
          ? (section.quick ?? []).filter(([task, cmd]) => matches(`${task} ${cmd}`.toLowerCase(), terms))
          : section.quick ?? [];
        const groups = section.groups
          .filter((group) => fitsServer(group.since))
          .map((group) => {
            const groupText = group.title.toLowerCase();
            const snippets = group.snippets.filter(
              (s) =>
                fitsServer(s.since) &&
                !(managed && s.selfHosted) &&
                (!terms.length || matches(`${groupText} ${snippetText(s)}`, terms))
            );
            const tables = terms.length
              ? (group.tables ?? []).filter((t) => matches(`${groupText} ${tableText(t)}`, terms))
              : group.tables ?? [];
            return { ...group, snippets, tables };
          })
          .filter((group) => group.snippets.length > 0 || group.tables.length > 0);
        return { ...section, quick, groups };
      })
      .filter((section) => section.groups.length > 0 || section.quick.length > 0);
  }, [sections, active, terms, version, managed]);

  const count = (list: { groups: { snippets: unknown[] }[] }[]) =>
    list.reduce((n, s) => n + s.groups.reduce((m, g) => m + g.snippets.length, 0), 0);
  const total = count(sections);
  const shown = count(visible);

  return (
    <div className="min-w-0 space-y-8">
      <style>{codeStyles}</style>

      <div className="space-y-3 rounded-xl border border-zinc-200/80 bg-white/80 p-3 dark:border-zinc-800 dark:bg-zinc-900/60">
        <div className="flex flex-wrap items-center gap-2">
          <label
            className={cn(
              "flex min-w-[16rem] flex-1 items-center gap-2 rounded-xl border border-zinc-300 bg-white px-3 py-2 shadow-sm ring-4 ring-transparent transition dark:border-zinc-700 dark:bg-zinc-950",
              tone.ring
            )}
          >
            <Search className="h-4 w-4 shrink-0 text-zinc-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={placeholder}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-zinc-400"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} className="text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200">
                <X className="h-4 w-4" />
              </button>
            )}
            <span className="shrink-0 text-xs tabular-nums text-zinc-500">
              {shown}/{total}
            </span>
          </label>
          <select
            value={active}
            onChange={(e) => setActive(e.target.value)}
            aria-label="Filter topic section"
            className="max-w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm dark:border-zinc-700 dark:bg-zinc-950"
          >
            <option value="all">All Topics ({sections.length})</option>
            {sections.map((section) => (
              <option key={section.id} value={section.id}>
                {section.title}
              </option>
            ))}
          </select>
          {versions && versions.length > 0 && (
            <select
              value={version ?? ""}
              onChange={(e) => setVersion(e.target.value ? Number(e.target.value) : null)}
              title="Hide snippets your server version can't run"
              className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm dark:border-zinc-700 dark:bg-zinc-950"
            >
              <option value="">All versions</option>
              {versions.map((v) => (
                <option key={v} value={v}>
                  {versionLabel} {v}
                </option>
              ))}
            </select>
          )}
          {hasSelfHosted && (
            <button
              type="button"
              onClick={() => setManaged((m) => !m)}
              title="Hide snippets that need superuser or server file access (RDS, Cloud SQL, Azure…)"
              className={cn(
                "flex items-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-medium shadow-sm transition-colors",
                managed ? tone.chipActive : cn("border-zinc-300 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300", tone.chip)
              )}
            >
              <Server className="h-4 w-4" />
              Managed service
            </button>
          )}
        </div>
      </div>

      {visible.length === 0 && (
        <p className="rounded-xl border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-500 dark:border-zinc-700">
          {query ? `Nothing matches “${query}”.` : "Nothing to show with these filters."}
        </p>
      )}

      {visible.map((section) => (
        <section key={section.id} id={section.id} className="scroll-mt-28 space-y-5">
          <h2 className={cn("flex items-center gap-2 border-b pb-2 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white", tone.heading)}>
            {section.title}
            {section.added && (
              <span className="flex items-center gap-1 rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-semibold text-violet-700 dark:bg-violet-500/20 dark:text-violet-300">
                <Sparkles className="h-3 w-3" />
                Added
              </span>
            )}
          </h2>
          {section.intro && (
            <p className={fullWidth ? "text-[15px] leading-7 text-zinc-600 dark:text-zinc-400" : "max-w-3xl text-[15px] leading-7 text-zinc-600 dark:text-zinc-400"}>
              <InlineRich text={section.intro} />
            </p>
          )}

          {section.image && (
            <figure className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={section.image.src} alt={section.image.alt} className="w-full h-auto bg-white" />
              <figcaption className="border-t border-zinc-200 px-4 py-2 text-[12.5px] leading-5 text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                <InlineRich text={section.image.caption} />
              </figcaption>
            </figure>
          )}

          {section.diagram && <DsaDiagram id={section.diagram.id} caption={section.diagram.caption} />}

          {section.quick.length > 0 && (
            <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
              <table className="w-full border-collapse text-left text-sm">
                <thead className={tone.thead}>
                  <tr>
                    <th className="px-4 py-2 font-semibold">Task</th>
                    <th className="px-4 py-2 font-semibold">Command</th>
                  </tr>
                </thead>
                <tbody>
                  {section.quick.map(([task, cmd]) => (
                    <tr key={task} className="border-t border-zinc-200 even:bg-zinc-50 dark:border-zinc-800 dark:even:bg-zinc-900/60">
                      <td className="px-4 py-2 text-zinc-700 dark:text-zinc-300">
                        <InlineRich text={task} />
                      </td>
                      <td className="px-4 py-2 text-[13px] text-zinc-900 dark:text-zinc-100">
                        {cmd.includes("](") ? (
                          <InlineRich text={cmd} />
                        ) : (
                          <code className="font-mono text-[13px] text-zinc-900 dark:text-zinc-100">{cmd}</code>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {section.groups.map((group) => (
            <div key={group.title} className="space-y-3">
              <h3 className="flex flex-wrap items-center gap-2 text-sm font-semibold uppercase tracking-wider text-zinc-500">
                {group.title}
                {group.since && (
                  <Pill className="normal-case tracking-normal bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                    {versionLabel} {group.since}+
                  </Pill>
                )}
                {group.dialects?.map((d) => (
                  <Pill key={d} className={cn("normal-case tracking-normal", dialectStyles[d])}>
                    {d}
                  </Pill>
                ))}
              </h3>
              {group.snippets.length > 0 && (
                <div className={singleColumn ? "space-y-3" : "grid gap-3 lg:grid-cols-2"}>
                  {group.snippets.map((snippet) => (
                    <SnippetCard key={snippet.title + snippet.code} snippet={snippet} versionLabel={versionLabel} />
                  ))}
                </div>
              )}
              {group.tables.map((table, i) => (
                <ReferenceTable key={(table.title ?? "") + i} table={table} thead={tone.thead} />
              ))}
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
