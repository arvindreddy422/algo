import type { Metadata } from "next";
import { LearnLessonView } from "@/components/learn/LearnLessonView";
import { handsOnLabsLesson } from "@/lib/learn/hands-on-labs";
import { highlightLearnSections } from "@/lib/learn/highlight";

export const metadata: Metadata = {
  title: "Live Docker, Protobuf & AWS EKS Labs | DSA Coach",
  description: handsOnLabsLesson.subtitle,
};

export default async function HandsOnLabsPage() {
  const htmlByKey = await highlightLearnSections(handsOnLabsLesson.sections);
  return <LearnLessonView lesson={handsOnLabsLesson} htmlByKey={htmlByKey} />;
}
