import type { Metadata } from "next";
import { QuestionBank } from "@/components/interview/QuestionBank";
import { countDbInterviewQuestions, dbInterview } from "@/lib/interview/databases";

export const metadata: Metadata = {
  title: "SQL, DBMS & PostgreSQL Interviews | DSA Coach",
  description: dbInterview.blurb,
};

export default function DatabaseInterviewPage() {
  return <QuestionBank track={dbInterview} questionCount={countDbInterviewQuestions()} />;
}
