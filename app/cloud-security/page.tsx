import type { Metadata } from "next";
import { LearnLessonView } from "@/components/learn/LearnLessonView";
import { cloudSecurityLesson } from "@/lib/learn/cloud-security";
import { highlightLearnSections } from "@/lib/learn/highlight";

export const metadata: Metadata = {
  title: "Cloud Security, IAM, Workload Identity & Terraform | DSA Coach",
  description: cloudSecurityLesson.subtitle,
};

export default async function CloudSecurityPage() {
  const htmlByKey = await highlightLearnSections(cloudSecurityLesson.sections);
  return <LearnLessonView lesson={cloudSecurityLesson} htmlByKey={htmlByKey} />;
}
