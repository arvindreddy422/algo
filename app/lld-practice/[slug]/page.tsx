import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPracticeProblemProgress } from "@/app/actions/practice";
import { PracticeProblemSolver } from "@/components/practice/PracticeProblemSolver";
import { getLldProblemBySlug, LLD_PRACTICE_PROBLEMS } from "@/lib/practice/lld-problems";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const problem = getLldProblemBySlug(slug);
  if (!problem) return { title: "Problem Not Found | LLD Practice" };
  return {
    title: `${problem.title} · LLD Practice | DSA Coach`,
    description: problem.summary,
  };
}

export default async function LldProblemSolverPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const problem = getLldProblemBySlug(slug);
  if (!problem) notFound();

  const progress = await getPracticeProblemProgress("lld", slug);
  const idx = LLD_PRACTICE_PROBLEMS.findIndex((p) => p.slug === slug);
  const nextProblem =
    idx >= 0 && idx + 1 < LLD_PRACTICE_PROBLEMS.length ? LLD_PRACTICE_PROBLEMS[idx + 1] : null;

  return (
    <PracticeProblemSolver
      key={problem.slug}
      problem={problem}
      initialProgress={progress}
      backHref="/lld-practice"
      backLabel="Back to LLD Practice Arena"
      nextProblemSlug={nextProblem?.slug ?? null}
      nextProblemTitle={nextProblem ? `#${nextProblem.number} ${nextProblem.title}` : null}
    />
  );
}
