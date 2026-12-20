import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HLD_PARTS, hldPages, hldPagesInPart } from "@/lib/hld/book";

export const metadata = {
  title: "High-level design (HLD) | DSA Coach",
  description:
    "System Design Book inspired by Alex Xu Vol 1 & Vol 2, ByteByteGo, and Hello Interview: fundamentals, estimation, 1-to-10M progressive anchor scaling, delivery framework, and 15 practice systems with diagrams.",
};

export default function HldCoverPage() {
  const first = hldPages[0];
  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-16">
      <header className="space-y-3 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-orange-700 dark:text-orange-400">
            High-level design · Vol 1 &amp; Vol 2 + ByteByteGo + Hello Interview
          </span>
          <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500">{hldPages.length} pages</span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
          From fundamentals &amp; 1-server math to distributed system architectures
        </h1>
        <p className="max-w-[68ch] text-[15px] leading-6 text-zinc-600 dark:text-zinc-300">
          Follow the exact progression that makes system design click: start with networking, latency numbers, and core
          building blocks; layer components onto one running anchor product from 1 user to 10M users; master the
          45-minute delivery framework; then practice 15 Vol 1, Vol 2, and Startup architectures with hidden solutions
          you only reveal after sketching your own.
        </p>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/hld/${first.slug}`}
            className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-orange-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/60"
          >
            Start page 1
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <Link
            href="/cheatsheets/system-design"
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-900"
          >
            HLD Quick Cheat Sheet
          </Link>
        </div>
      </header>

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
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{part.desc}</p>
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
