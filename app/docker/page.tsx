import type { Metadata } from "next";
import { LearnLessonView } from "@/components/learn/LearnLessonView";
import { dockerLesson } from "@/lib/learn/docker";
import { highlightLearnSections } from "@/lib/learn/highlight";

export const metadata: Metadata = {
  title: "Docker & Containers | DSA Coach",
  description: dockerLesson.subtitle,
};

export default async function DockerPage() {
  const htmlByKey = await highlightLearnSections(dockerLesson.sections);
  return <LearnLessonView lesson={dockerLesson} htmlByKey={htmlByKey} />;
}
