import type { Metadata } from "next";
import { LearnLessonView } from "@/components/learn/LearnLessonView";
import { goK8sRoadmapLesson } from "@/lib/learn/go-k8s-roadmap";
import { highlightLearnSections } from "@/lib/learn/highlight";

export const metadata: Metadata = {
  title: "Go + Kubernetes 3-Month Intensive Roadmap | DSA Coach",
  description: goK8sRoadmapLesson.subtitle,
};

export default async function GoK8sRoadmapPage() {
  const htmlByKey = await highlightLearnSections(goK8sRoadmapLesson.sections);
  return <LearnLessonView lesson={goK8sRoadmapLesson} htmlByKey={htmlByKey} />;
}
