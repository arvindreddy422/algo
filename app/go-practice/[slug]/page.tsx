import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPracticeProblemProgress } from "@/app/actions/practice";
import { PracticeProblemSolver } from "@/components/practice/PracticeProblemSolver";
import { getGoCodeBundle } from "@/lib/practice/go-code";
import { getGoProblemBySlug, GO_PRACTICE_PROBLEMS } from "@/lib/practice/go-problems";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const problem = getGoProblemBySlug(slug);
  if (!problem) return { title: "Problem Not Found | Go Coding Arena" };
  return {
    title: `${problem.title} · Go Coding Arena | DSA Coach`,
    description: problem.summary,
  };
}

export default async function GoProblemSolverPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const problem = getGoProblemBySlug(slug);
  if (!problem) notFound();

  const progress = await getPracticeProblemProgress("go", slug);
  const codeBundle = getGoCodeBundle(problem.slug);
  const idx = GO_PRACTICE_PROBLEMS.findIndex((p) => p.slug === slug);
  const nextProblem =
    idx >= 0 && idx + 1 < GO_PRACTICE_PROBLEMS.length ? GO_PRACTICE_PROBLEMS[idx + 1] : null;

  return (
    <PracticeProblemSolver
      key={problem.slug}
      problem={problem}
      initialProgress={progress}
      codeBundle={codeBundle}
      backHref="/go-practice"
      backLabel="Back to Go Coding Arena"
      nextProblemSlug={nextProblem?.slug ?? null}
      nextProblemTitle={nextProblem ? `#${nextProblem.number} ${nextProblem.title}` : null}
    />
  );
}
