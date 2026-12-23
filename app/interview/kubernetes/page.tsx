import type { Metadata } from "next";
import { QuestionBank } from "@/components/interview/QuestionBank";
import { countTrackQuestions } from "@/lib/interview/catalog";
import { kubernetesInterview } from "@/lib/interview/kubernetes";

export const metadata: Metadata = {
  title: "Kubernetes Interview Questions | DSA Coach",
  description: kubernetesInterview.blurb,
};

export default function KubernetesInterviewPage() {
  return (
    <QuestionBank
      track={kubernetesInterview}
      questionCount={countTrackQuestions(kubernetesInterview)}
    />
  );
}
