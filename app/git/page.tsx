import type { Metadata } from "next";
import { LearnLessonView } from "@/components/learn/LearnLessonView";
import { gitLesson } from "@/lib/learn/git";
import { highlightLearnSections } from "@/lib/learn/highlight";

export const metadata: Metadata = {
  title: "Git: Three Trees, Rebase & Safe Recovery | DSA Coach",
  description: gitLesson.subtitle,
};

export default async function GitPage() {
  const htmlByKey = await highlightLearnSections(gitLesson.sections);
  return <LearnLessonView lesson={gitLesson} htmlByKey={htmlByKey} />;
}
