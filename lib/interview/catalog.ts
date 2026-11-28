import { Code, type LucideIcon } from "lucide-react";
import { countGoInterviewQuestions, goInterview } from "@/lib/interview/go";
import type { InterviewTrack } from "@/lib/interview/types";

export type InterviewSubject = {
  slug: string;
  title: string;
  blurb: string;
  icon: LucideIcon;
  questionCount: number;
  levelCount: number;
  track: InterviewTrack;
};

export const interviewSubjects: InterviewSubject[] = [
  {
    slug: goInterview.slug,
    title: goInterview.title,
    blurb: goInterview.blurb,
    icon: Code,
    questionCount: countGoInterviewQuestions(),
    levelCount: goInterview.levels.length,
    track: goInterview,
  },
];

export function getInterviewSubject(slug: string) {
  return interviewSubjects.find((s) => s.slug === slug);
}
