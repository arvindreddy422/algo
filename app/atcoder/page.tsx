import type { Metadata } from "next";
import { LearnLessonView } from "@/components/learn/LearnLessonView";
import { atcoderLesson } from "@/lib/learn/converted";
import { highlightLearnSections } from "@/lib/learn/highlight";

export const metadata: Metadata = {
  title: "AtCoder & Natural DSA Practice Playbook | DSA Coach",
  description: atcoderLesson.subtitle,
};

export default async function AtCoderPage() {
  const htmlByKey = await highlightLearnSections(atcoderLesson.sections);
  return <LearnLessonView lesson={atcoderLesson} htmlByKey={htmlByKey} />;
}
