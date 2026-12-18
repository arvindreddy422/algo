import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LldSheetView } from "@/components/cheatsheet/LldSheetView";
import { lldSheet } from "@/lib/cheatsheets/lld";
import { renderSections } from "@/lib/cheatsheets/render";

export const metadata: Metadata = {
  title: "Python LLD Cheat Sheet | DSA Coach",
  description: lldSheet.subtitle,
};

export default async function LldCheatSheetPage() {
  const sections = await renderSections(lldSheet);
  const snippetCount = lldSheet.sections.reduce((n, section) => n + section.groups.reduce((m, group) => m + group.snippets.length, 0), 0);

  return (
    <div className="min-w-0 space-y-8 pb-16">
      <header className="border-b border-stone-200 pb-6 dark:border-zinc-800">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-800 dark:text-amber-400">
          Cheat sheet · Python
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-4xl">{lldSheet.title}</h1>
        <p className="mt-3 max-w-3xl text-[16px] leading-7 text-zinc-600 dark:text-zinc-300">{lldSheet.subtitle}</p>
        <p className="mt-2 text-sm text-stone-500 dark:text-zinc-500">
          {lldSheet.sections.length} sections · {snippetCount} snippets
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href="/lld"
            className="inline-flex items-center gap-2 rounded-lg bg-amber-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-amber-800"
          >
            Study path
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/pdfs?file=python-lld-daily-revision.pdf"
            className="inline-flex items-center gap-2 rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium text-stone-800 transition-colors hover:bg-stone-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-900"
          >
            PDF notes
          </Link>
        </div>
      </header>
      <LldSheetView sections={sections} />
    </div>
  );
}
