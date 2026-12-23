import type { Metadata } from "next";
import { LearnLessonView } from "@/components/learn/LearnLessonView";
import { goLesson } from "@/lib/learn/converted";
import { highlightLearnSections } from "@/lib/learn/highlight";

export const metadata: Metadata = {
  title: "Go Syntax, Concurrency & Production Patterns | DSA Coach",
  description: goLesson.subtitle,
};

export default async function GoGuidePage() {
  const htmlByKey = await highlightLearnSections(goLesson.sections);
  return <LearnLessonView lesson={goLesson} htmlByKey={htmlByKey} />;
}
