import type { Metadata } from "next";
import { QuestionBank } from "@/components/interview/QuestionBank";
import { countGoInterviewQuestions, goInterview } from "@/lib/interview/go";

export const metadata: Metadata = {
  title: "Golang Interview Questions | DSA Coach",
  description: goInterview.blurb,
};

export default function GoInterviewPage() {
  return <QuestionBank track={goInterview} questionCount={countGoInterviewQuestions()} />;
}
