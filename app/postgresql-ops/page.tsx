import type { Metadata } from "next";
import { LearnLessonView } from "@/components/learn/LearnLessonView";
import { postgresqlLesson } from "@/lib/learn/converted";
import { highlightLearnSections } from "@/lib/learn/highlight";

export const metadata: Metadata = {
  title: "PostgreSQL Internals, psql & Production Operations | DSA Coach",
  description: postgresqlLesson.subtitle,
};

export default async function PostgresOpsPage() {
  const htmlByKey = await highlightLearnSections(postgresqlLesson.sections);
  return <LearnLessonView lesson={postgresqlLesson} htmlByKey={htmlByKey} />;
}
