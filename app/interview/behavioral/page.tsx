import type { Metadata } from "next";
import { QuestionBank } from "@/components/interview/QuestionBank";
import { behavioralInterview } from "@/lib/interview/behavioral";
import { countTrackQuestions } from "@/lib/interview/catalog";

export const metadata: Metadata = {
  title: "Behavioral & Leadership (STAR + LPs) | DSA Coach",
  description: behavioralInterview.blurb,
};

export default function BehavioralInterviewPage() {
  return (
    <QuestionBank
      track={behavioralInterview}
      questionCount={countTrackQuestions(behavioralInterview)}
    />
  );
}
