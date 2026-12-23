import type { Metadata } from "next";
import { LearnLessonView } from "@/components/learn/LearnLessonView";
import { sqlLesson } from "@/lib/learn/converted";
import { highlightLearnSections } from "@/lib/learn/highlight";

export const metadata: Metadata = {
  title: "PostgreSQL SQL: Execution Order to Query Tuning | DSA Coach",
  description: sqlLesson.subtitle,
};

export default async function SqlGuidePage() {
  const htmlByKey = await highlightLearnSections(sqlLesson.sections);
  return <LearnLessonView lesson={sqlLesson} htmlByKey={htmlByKey} />;
}
