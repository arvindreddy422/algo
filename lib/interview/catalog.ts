import { Boxes, Code, Container, GitBranch, ShieldCheck, Users, Workflow, type LucideIcon } from "lucide-react";
import { behavioralInterview } from "@/lib/interview/behavioral";
import { cloudSecurityInterview } from "@/lib/interview/cloud-security";
import { dockerInterview } from "@/lib/interview/docker";
import { gitInterview } from "@/lib/interview/git";
import { githubActionsInterview } from "@/lib/interview/github-actions";
import { countGoInterviewQuestions, goInterview } from "@/lib/interview/go";
import { kubernetesInterview } from "@/lib/interview/kubernetes";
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

export function countTrackQuestions(track: InterviewTrack) {
  return track.levels.reduce(
    (sum, level) => sum + level.topics.reduce((tSum, topic) => tSum + topic.questions.length, 0),
    0
  );
}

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
  {
    slug: gitInterview.slug,
    title: gitInterview.title,
    blurb: gitInterview.blurb,
    icon: GitBranch,
    questionCount: countTrackQuestions(gitInterview),
    levelCount: gitInterview.levels.length,
    track: gitInterview,
  },
  {
    slug: githubActionsInterview.slug,
    title: githubActionsInterview.title,
    blurb: githubActionsInterview.blurb,
    icon: Workflow,
    questionCount: countTrackQuestions(githubActionsInterview),
    levelCount: githubActionsInterview.levels.length,
    track: githubActionsInterview,
  },
  {
    slug: kubernetesInterview.slug,
    title: kubernetesInterview.title,
    blurb: kubernetesInterview.blurb,
    icon: Boxes,
    questionCount: countTrackQuestions(kubernetesInterview),
    levelCount: kubernetesInterview.levels.length,
    track: kubernetesInterview,
  },
  {
    slug: cloudSecurityInterview.slug,
    title: cloudSecurityInterview.title,
    blurb: cloudSecurityInterview.blurb,
    icon: ShieldCheck,
    questionCount: countTrackQuestions(cloudSecurityInterview),
    levelCount: cloudSecurityInterview.levels.length,
    track: cloudSecurityInterview,
  },
  {
    slug: dockerInterview.slug,
    title: dockerInterview.title,
    blurb: dockerInterview.blurb,
    icon: Container,
    questionCount: countTrackQuestions(dockerInterview),
    levelCount: dockerInterview.levels.length,
    track: dockerInterview,
  },
  {
    slug: behavioralInterview.slug,
    title: behavioralInterview.title,
    blurb: behavioralInterview.blurb,
    icon: Users,
    questionCount: countTrackQuestions(behavioralInterview),
    levelCount: behavioralInterview.levels.length,
    track: behavioralInterview,
  },
];

export function getInterviewSubject(slug: string) {
  return interviewSubjects.find((s) => s.slug === slug);
}
