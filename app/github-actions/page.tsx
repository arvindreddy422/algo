import type { Metadata } from "next";
import { LearnLessonView } from "@/components/learn/LearnLessonView";
import { githubActionsLesson } from "@/lib/learn/github-actions";
import { highlightLearnSections } from "@/lib/learn/highlight";

export const metadata: Metadata = {
  title: "GitHub Actions Deep Dive | DSA Coach",
  description: githubActionsLesson.subtitle,
};

export default async function GitHubActionsPage() {
  const htmlByKey = await highlightLearnSections(githubActionsLesson.sections);
  return <LearnLessonView lesson={githubActionsLesson} htmlByKey={htmlByKey} />;
}
