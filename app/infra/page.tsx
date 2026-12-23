import type { Metadata } from "next";
import { LearnLessonView } from "@/components/learn/LearnLessonView";
import { infraLesson } from "@/lib/learn/infra";
import { highlightLearnSections } from "@/lib/learn/highlight";

export const metadata: Metadata = {
  title: "Infra, Observability & Production Craft | DSA Coach",
  description: infraLesson.subtitle,
};

export default async function InfraPage() {
  const htmlByKey = await highlightLearnSections(infraLesson.sections);
  return <LearnLessonView lesson={infraLesson} htmlByKey={htmlByKey} />;
}
