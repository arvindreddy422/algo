import type { Metadata } from "next";
import { LearnLessonView } from "@/components/learn/LearnLessonView";
import { pythonDsaLesson } from "@/lib/learn/converted";
import { highlightLearnSections } from "@/lib/learn/highlight";

export const metadata: Metadata = {
  title: "Python 3 DSA Weapons & Pattern Playbook | DSA Coach",
  description: pythonDsaLesson.subtitle,
};

export default async function PythonDsaPage() {
  const htmlByKey = await highlightLearnSections(pythonDsaLesson.sections);
  return <LearnLessonView lesson={pythonDsaLesson} htmlByKey={htmlByKey} />;
}
