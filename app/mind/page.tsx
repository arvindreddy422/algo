import Link from "next/link";
import { redirect } from "next/navigation";
import { Brain, Map } from "lucide-react";
import { MindLibrary } from "@/components/mind/MindLibrary";
import { mindStats } from "@/lib/mind/catalog";
import { getSessionUser } from "@/lib/sessionUser";

export const metadata = {
  title: "Mind | DSA Coach",
  description:
    "Admin library of courses, books, lectures, research, programs, food, and exercises for the mind and subconscious.",
};

export default async function MindPage() {
  const me = await getSessionUser();
  if (!me) redirect("/login");
  if (me.role !== "admin") redirect("/notes");

  const { total, byKind } = mindStats();

  return (
    <div className="space-y-10 pb-10">
      <header className="overflow-hidden rounded-3xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-white p-6 shadow-sm dark:border-teal-900 dark:from-teal-950/50 dark:via-zinc-950 dark:to-zinc-950 sm:p-8">
        <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-teal-700 dark:text-teal-300">
          <Brain className="h-4 w-4" />
          Mind · admin · {total} resources
        </p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-zinc-950 dark:text-white">
          Train the mind, on purpose
        </h1>
        <p className="mt-3 max-w-3xl text-lg leading-8 text-zinc-600 dark:text-zinc-300">
          Curated courses, books, lectures, research, hypnosis training, meditation programs, brain food, and
          daily exercises — subconscious rewiring, attention control, and clinical sources side by side. Filter by
          type or topic; open a link when you are ready to go deep.
        </p>
        <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {(
            [
              ["Courses", byKind.course],
              ["Books", byKind.book],
              ["Lectures", byKind.lecture],
              ["Research", byKind.research],
              ["Programs", byKind.program],
              ["Training", byKind.training],
              ["Food", byKind.food],
              ["Exercises", byKind.exercise],
            ] as const
          ).map(([label, count]) => (
            <div
              key={label}
              className="rounded-2xl border border-teal-100 bg-white/80 px-3 py-3 dark:border-teal-900/60 dark:bg-zinc-950/60"
            >
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-teal-700/80 dark:text-teal-300/80">
                {label}
              </dt>
              <dd className="mt-1 text-2xl font-semibold tabular-nums text-zinc-950 dark:text-white">{count}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 max-w-3xl text-sm leading-6 text-zinc-500">
          Evidence tags are intentional: classics and popular subconscious books are listed for practice lineage,
          while Yale, MBSR, APA, NEJM, and Huberman/Spiegel pieces keep the science honest. This is study material,
          not medical advice.
        </p>
        <Link
          href="/mind/roadmap"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-teal-700"
        >
          <Map className="h-4 w-4" />
          Open practice roadmap
        </Link>
      </header>

      <MindLibrary />
    </div>
  );
}
