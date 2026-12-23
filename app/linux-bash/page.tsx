import type { Metadata } from "next";
import { LearnLessonView } from "@/components/learn/LearnLessonView";
import { linuxBashLesson } from "@/lib/learn/linux-bash";
import { highlightLearnSections } from "@/lib/learn/highlight";

export const metadata: Metadata = {
  title: "Linux & Bash: Server Triage, Pipes & Safe Scripting | DSA Coach",
  description: linuxBashLesson.subtitle,
};

export default async function LinuxBashPage() {
  const htmlByKey = await highlightLearnSections(linuxBashLesson.sections);
  return <LearnLessonView lesson={linuxBashLesson} htmlByKey={htmlByKey} />;
}
