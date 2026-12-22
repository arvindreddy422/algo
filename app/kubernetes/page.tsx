import type { Metadata } from "next";
import { LearnLessonView } from "@/components/learn/LearnLessonView";
import { kubernetesLesson } from "@/lib/learn/kubernetes";
import { highlightLearnSections } from "@/lib/learn/highlight";

export const metadata: Metadata = {
  title: "Kubernetes (Practical Backend Basics) | DSA Coach",
  description: kubernetesLesson.subtitle,
};

export default async function KubernetesPage() {
  const htmlByKey = await highlightLearnSections(kubernetesLesson.sections);
  return <LearnLessonView lesson={kubernetesLesson} htmlByKey={htmlByKey} />;
}
