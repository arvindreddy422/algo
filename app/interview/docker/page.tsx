import type { Metadata } from "next";
import { QuestionBank } from "@/components/interview/QuestionBank";
import { countTrackQuestions } from "@/lib/interview/catalog";
import { dockerInterview } from "@/lib/interview/docker";

export const metadata: Metadata = {
  title: "Docker Interview Questions | DSA Coach",
  description: dockerInterview.blurb,
};

export default function DockerInterviewPage() {
  return (
    <QuestionBank
      track={dockerInterview}
      questionCount={countTrackQuestions(dockerInterview)}
    />
  );
}
