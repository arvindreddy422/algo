import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Map } from "lucide-react";
import { MindRoadmap } from "@/components/mind/MindRoadmap";
import { getSessionUser } from "@/lib/sessionUser";

export const metadata = {
  title: "Roadmap | Mind",
  description:
    "Admin hypnosis and mind practice roadmap — courses, books, daily drills, food, and lifestyle with working links.",
};

export default async function MindRoadmapPage() {
  const me = await getSessionUser();
  if (!me) redirect("/login");
  if (me.role !== "admin") redirect("/notes");

  return (
    <div className="space-y-10 pb-10">
      <header className="overflow-hidden rounded-3xl border border-teal-200 bg-gradient-to-br from-teal-50 via-white to-white p-6 shadow-sm dark:border-teal-900 dark:from-teal-950/50 dark:via-zinc-950 dark:to-zinc-950 sm:p-8">
        <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-teal-700 dark:text-teal-300">
          <Map className="h-4 w-4" />
          Mind · roadmap · admin
        </p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-zinc-950 dark:text-white">
          Hypnosis & mind practice path
        </h1>
        <p className="mt-3 max-w-3xl text-lg leading-8 text-zinc-600 dark:text-zinc-300">
          Ordered path from science briefing → free course → books beside practice → 21-day streak → food, sleep,
          movement, and optional certification. Every resource links to a live page.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/mind"
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Library
          </Link>
          <a
            href="#learn-skill"
            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
          >
            Jump to main course phase
          </a>
        </div>
      </header>

      <MindRoadmap />
    </div>
  );
}
