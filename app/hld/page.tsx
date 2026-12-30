import Link from "next/link";
import { ArrowRight, BookOpen, ScrollText } from "lucide-react";
import { HLD_PARTS, hldPages, hldPagesInPart } from "@/lib/hld/book";

export const metadata = {
  title: "High-Level Design (HLD) | DSA Coach",
  description:
    "Revamped System Design path combining Hello Interview's 45-min framework & 5 patterns, sys0.in's single-box-to-distributed path, Coder's Gyan math, visual diagrams, and 16 guided problems.",
};

export default function HldCoverPage() {
  const first = hldPages[0];
  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-16">
      <header className="space-y-4 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-orange-700 dark:text-orange-400">
            High-Level Design · sys0 + Hello Interview + Coder&apos;s Gyan
          </span>
          <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500">
            {hldPages.length} chapters · 5 visual diagrams
          </span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
          System Design: Framework, Core Patterns &amp; 16 Guided Architectures
        </h1>
        <p className="max-w-[68ch] text-[15.5px] leading-7 text-zinc-600 dark:text-zinc-300">
          Structured in proper interview order: master the <strong>45-min Delivery Framework &amp; Estimation Math</strong>,
          evolve a single server to 10M users (<strong>sys0 Path</strong>), lock in the <strong>5 Reusable Patterns &amp; Distributed Systems</strong>,
          then sketch and compare 16 real architectures (including AI/LLM Gateways).
        </p>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/hld/${first.slug}`}
            className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-orange-700"
          >
            <BookOpen className="h-4 w-4" aria-hidden />
            Start Chapter 1
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <Link
            href="/cheatsheets/system-design"
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <ScrollText className="h-4 w-4 text-orange-600 dark:text-orange-400" aria-hidden />
            System Design Cheat Sheet
          </Link>
        </div>
      </header>

      <figure className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hld/hld-delivery-framework.jpg"
          alt="45-Minute System Design Delivery Framework"
          className="h-auto w-full bg-white"
        />
        <figcaption className="border-t border-zinc-200 px-4 py-2.5 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          Your 45-minute compass: Scope &amp; Math (0–8m) → Entities &amp; APIs (8–14m) → HLD (14–28m) → Deep Dives (28–45m).
        </figcaption>
      </figure>

      {HLD_PARTS.map((part) => {
        const pages = hldPagesInPart(part.id);
        return (
          <section key={part.id} id={part.id} aria-labelledby={`part-${part.id}`} className="space-y-3">
            <div>
              <h2
                id={`part-${part.id}`}
                className="text-sm font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400"
              >
                {part.title}
              </h2>
              <p className="mt-1 text-[13.5px] leading-6 text-zinc-500 dark:text-zinc-400">{part.desc}</p>
            </div>
            <ol className="space-y-2">
              {pages.map((page) => (
                <li key={page.slug}>
                  <Link
                    href={`/hld/${page.slug}`}
                    className="group flex items-start gap-4 rounded-xl border border-zinc-200/90 bg-white px-4 py-3.5 transition-colors hover:border-orange-400/70 hover:bg-orange-50/30 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-orange-600/60 dark:hover:bg-zinc-900"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-100 font-mono text-xs font-semibold text-zinc-700 group-hover:bg-orange-600 group-hover:text-white dark:bg-zinc-800 dark:text-zinc-200 dark:group-hover:bg-orange-600">
                      {String(page.n).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-semibold text-zinc-950 dark:text-white">{page.title}</span>
                      <span className="mt-0.5 block text-[13.5px] leading-6 text-zinc-600 dark:text-zinc-300">{page.kicker}</span>
                    </span>
                    <ArrowRight
                      className="mt-1 hidden h-4 w-4 shrink-0 text-zinc-300 group-hover:text-orange-600 dark:text-zinc-600 dark:group-hover:text-orange-400 sm:block"
                      aria-hidden
                    />
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        );
      })}
    </div>
  );
}
