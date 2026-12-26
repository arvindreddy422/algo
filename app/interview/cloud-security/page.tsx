import type { Metadata } from "next";
import { QuestionBank } from "@/components/interview/QuestionBank";
import { countTrackQuestions } from "@/lib/interview/catalog";
import { cloudSecurityInterview } from "@/lib/interview/cloud-security";

export const metadata: Metadata = {
  title: "Cloud Security, IAM & Terraform Interview Questions | DSA Coach",
  description: cloudSecurityInterview.blurb,
};

export default function CloudSecurityInterviewPage() {
  return (
    <QuestionBank
      track={cloudSecurityInterview}
      questionCount={countTrackQuestions(cloudSecurityInterview)}
    />
  );
}
