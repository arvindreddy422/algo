import type { Metadata } from "next";
import { QuestionBank } from "@/components/interview/QuestionBank";
import { countTrackQuestions } from "@/lib/interview/catalog";
import { gitInterview } from "@/lib/interview/git";

export const metadata: Metadata = {
  title: "Git Interview Questions | DSA Coach",
  description: gitInterview.blurb,
};

export default function GitInterviewPage() {
  return <QuestionBank track={gitInterview} questionCount={countTrackQuestions(gitInterview)} />;
}
