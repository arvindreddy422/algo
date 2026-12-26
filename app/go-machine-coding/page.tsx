import type { Metadata } from "next";
import { LearnLessonView } from "@/components/learn/LearnLessonView";
import { goMachineCodingLesson } from "@/lib/learn/go-machine-coding";
import { highlightLearnSections } from "@/lib/learn/highlight";

export const metadata: Metadata = {
  title: "Go Machine Coding Ladder (10 Runnable Drills) | DSA Coach",
  description: goMachineCodingLesson.subtitle,
};

export default async function GoMachineCodingPage() {
  const htmlByKey = await highlightLearnSections(goMachineCodingLesson.sections);
  return <LearnLessonView lesson={goMachineCodingLesson} htmlByKey={htmlByKey} />;
}
