import type { Metadata } from "next";
import { QuestionBank } from "@/components/interview/QuestionBank";
import { countTrackQuestions } from "@/lib/interview/catalog";
import { githubActionsInterview } from "@/lib/interview/github-actions";

export const metadata: Metadata = {
  title: "GitHub Actions Interview Questions | DSA Coach",
  description: githubActionsInterview.blurb,
};

export default function GitHubActionsInterviewPage() {
  return (
    <QuestionBank
      track={githubActionsInterview}
      questionCount={countTrackQuestions(githubActionsInterview)}
    />
  );
}
