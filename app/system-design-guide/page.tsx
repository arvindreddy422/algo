import type { Metadata } from "next";
import { LearnLessonView } from "@/components/learn/LearnLessonView";
import { systemDesignLesson } from "@/lib/learn/converted";
import { highlightLearnSections } from "@/lib/learn/highlight";

export const metadata: Metadata = {
  title: "System Design Foundations & Building Blocks | DSA Coach",
  description: systemDesignLesson.subtitle,
};

export default async function SystemDesignGuidePage() {
  const htmlByKey = await highlightLearnSections(systemDesignLesson.sections);
  return <LearnLessonView lesson={systemDesignLesson} htmlByKey={htmlByKey} />;
}
