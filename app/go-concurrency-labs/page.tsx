import type { Metadata } from "next";
import { LearnLessonView } from "@/components/learn/LearnLessonView";
import { goConcurrencyLabsLesson } from "@/lib/learn/go-concurrency-labs";
import { highlightLearnSections } from "@/lib/learn/highlight";

export const metadata: Metadata = {
  title: "Go Concurrency & Runtime Simulations | DSA Coach",
  description: goConcurrencyLabsLesson.subtitle,
};

export default async function GoConcurrencyLabsPage() {
  const htmlByKey = await highlightLearnSections(goConcurrencyLabsLesson.sections);
  return <LearnLessonView lesson={goConcurrencyLabsLesson} htmlByKey={htmlByKey} />;
}
