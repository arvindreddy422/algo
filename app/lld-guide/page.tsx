import type { Metadata } from "next";
import { LearnLessonView } from "@/components/learn/LearnLessonView";
import { lldLesson } from "@/lib/learn/converted";
import { highlightLearnSections } from "@/lib/learn/highlight";

export const metadata: Metadata = {
  title: "Python LLD & Machine Coding Patterns | DSA Coach",
  description: lldLesson.subtitle,
};

export default async function LldGuidePage() {
  const htmlByKey = await highlightLearnSections(lldLesson.sections);
  return <LearnLessonView lesson={lldLesson} htmlByKey={htmlByKey} />;
}
