import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, type LucideIcon } from "lucide-react";
import { CheatSheetView } from "@/components/cheatsheet/CheatSheetView";
import { GoMarkdown } from "@/components/golang/Markdown";
import { readGuide, renderSections } from "@/lib/cheatsheets/render";
import type { CheatSheet } from "@/lib/cheatsheets/types";

type Accent = "sky" | "indigo" | "orange" | "emerald" | "cyan";

const tones: Record<Accent, { header: string; eyebrow: string; link: string }> = {
  orange: {
    header: "border-orange-200 from-orange-50 dark:border-orange-900 dark:from-orange-950/50",
    eyebrow: "text-orange-700 dark:text-orange-300",
    link: "border-orange-300 text-orange-800 hover:bg-orange-100 dark:border-orange-800 dark:text-orange-200 dark:hover:bg-orange-950/50",
  },
  emerald: {
    header: "border-emerald-200 from-emerald-50 dark:border-emerald-900 dark:from-emerald-950/50",
    eyebrow: "text-emerald-700 dark:text-emerald-300",
    link: "border-emerald-300 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:text-emerald-200 dark:hover:bg-emerald-950/50",
  },
  sky: {
    header: "border-sky-200 from-sky-50 dark:border-sky-900 dark:from-sky-950/50",
    eyebrow: "text-sky-700 dark:text-sky-300",
    link: "border-sky-300 text-sky-800 hover:bg-sky-100 dark:border-sky-800 dark:text-sky-200 dark:hover:bg-sky-950/50",
  },
  indigo: {
    header: "border-indigo-200 from-indigo-50 dark:border-indigo-900 dark:from-indigo-950/50",
    eyebrow: "text-indigo-700 dark:text-indigo-300",
    link: "border-indigo-300 text-indigo-800 hover:bg-indigo-100 dark:border-indigo-800 dark:text-indigo-200 dark:hover:bg-indigo-950/50",
  },
  cyan: {
    header: "border-cyan-200 from-cyan-50 dark:border-cyan-900 dark:from-cyan-950/50",
    eyebrow: "text-cyan-700 dark:text-cyan-300",
    link: "border-cyan-300 text-cyan-800 hover:bg-cyan-100 dark:border-cyan-800 dark:text-cyan-200 dark:hover:bg-cyan-950/50",
  },
};

export async function CheatSheetPage({
  sheet,
  accent,
  icon: Icon,
  eyebrow = "Cheat sheet",
  placeholder,
  versions,
  versionLabel,
  related,
  tools,
  singleColumn = false,
  fullWidth = false,
}: {
  sheet: CheatSheet;
  accent: Accent;
  icon?: LucideIcon;
  eyebrow?: string;
  placeholder?: string;
  versions?: number[];
  versionLabel?: string;
  related?: { href: string; label: string };
  tools?: ReactNode;
  singleColumn?: boolean;
  fullWidth?: boolean;
}) {
  const sections = await renderSections(sheet);
  const guide = readGuide(sheet);
  const tone = tones[accent];

  const snippetCount = sheet.sections.reduce((n, s) => n + s.groups.reduce((m, g) => m + g.snippets.length, 0), 0);
  const addedCount = sheet.sections.reduce(
    (n, s) => n + s.groups.reduce((m, g) => m + g.snippets.filter((sn) => s.added || sn.added).length, 0),
    0
  );

  return (
    <div className={fullWidth ? "w-full min-w-0 space-y-8 pb-16" : singleColumn ? "mx-auto max-w-4xl min-w-0 space-y-8 pb-16" : "min-w-0 space-y-8 pb-16"}>
      <header className={`rounded-3xl border bg-gradient-to-br via-white to-white p-6 shadow-sm dark:via-zinc-950 dark:to-zinc-950 sm:p-8 ${tone.header}`}>
        <p className={`text-sm font-semibold uppercase tracking-[0.18em] ${tone.eyebrow}`}>{eyebrow}</p>
        <h1 className="mt-2 flex items-center gap-3 text-4xl font-semibold tracking-tight text-zinc-950 dark:text-white">
          {Icon && <Icon className={`h-8 w-8 shrink-0 ${tone.eyebrow}`} />}
          {sheet.title}
        </h1>
        <p className={fullWidth ? "mt-3 text-lg leading-8 text-zinc-600 dark:text-zinc-300" : "mt-3 max-w-3xl text-lg leading-8 text-zinc-600 dark:text-zinc-300"}>{sheet.subtitle}</p>
        <p className="mt-3 text-sm text-zinc-500">
          {sheet.sections.length} sections · {snippetCount} snippets
          {addedCount > 0 ? ` · ${addedCount} added beyond the original` : ""}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {guide && (
            <a href="#guide" className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${tone.link}`}>
              <BookOpen className="h-4 w-4" />
              Concepts & FAQ
            </a>
          )}
          {related && (
            <Link href={related.href} className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${tone.link}`}>
              {related.label}
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </header>

      {tools}

      <CheatSheetView
        sections={sections}
        accent={accent}
        placeholder={placeholder}
        versions={versions}
        versionLabel={versionLabel}
        singleColumn={singleColumn}
        fullWidth={fullWidth}
      />

      {guide && (
        <section id="guide" className="scroll-mt-6 border-t border-zinc-200 pt-10 dark:border-zinc-800">
          <GoMarkdown markdown={guide} />
        </section>
      )}
    </div>
  );
}
