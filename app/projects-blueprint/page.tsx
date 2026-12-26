import type { Metadata } from "next";
import { LearnLessonView } from "@/components/learn/LearnLessonView";
import { highlightLearnSections } from "@/lib/learn/highlight";
import { projectsBlueprintLesson } from "@/lib/learn/projects-blueprint";

export const metadata: Metadata = {
  title: "Flagship Go + K8s Projects (sentinel-gw & Security Controller) | DSA Coach",
  description: projectsBlueprintLesson.subtitle,
};

export default async function ProjectsBlueprintPage() {
  const htmlByKey = await highlightLearnSections(projectsBlueprintLesson.sections);
  return <LearnLessonView lesson={projectsBlueprintLesson} htmlByKey={htmlByKey} />;
}
