import type { ConfidenceLevel, Difficulty, ProblemStatus } from "@/types";

export type PracticeTrack = "lld" | "go";

export type PracticeTier = "Beginner" | "Intermediate" | "Advanced" | "Capstone";

export type PracticeReferenceKind =
  | "Pattern"
  | "Concurrency"
  | "Guide"
  | "Solution"
  | "Architecture";

export type PracticeReference = {
  title: string;
  href: string;
  kind: PracticeReferenceKind;
  note?: string;
};

export type PracticeHint = {
  level: number;
  title: string;
  content: string;
};

export type InterviewDialogueTurn = {
  question: string;
  answer: string;
};

export type PracticeCodeBundle = {
  dirName: string;
  testCmd: string;
  solutionCode: string;
  testCode: string;
  prodReference?: string;
};

export type PracticeProblem = {
  number: number;
  slug: string;
  track: PracticeTrack;
  title: string;
  tier: PracticeTier;
  domain?: string;
  difficulty: Difficulty;
  timeboxMinutes: number;
  topics: string[];
  summary: string;
  verbalPitch?: string;
  openingPrompt: string;
  generalConversation: InterviewDialogueTurn[];
  functionalRequirements: string[];
  nonFunctionalRequirements: string[];
  outOfScope: string[];
  followUps: string[];
  theoryUnlocked?: InterviewDialogueTurn[];
  buildChecklist?: string[];
  hints: PracticeHint[];
  useChecklist: string[];
  avoidChecklist: string[];
  references: PracticeReference[];
};

export type PracticeNotesPayload = {
  observations: string;
  approach: string;
  whatToUse: string;
  whatToAvoid: string;
  sketch: string;
};

export type PracticeProgressRecord = PracticeNotesPayload & {
  track: PracticeTrack;
  slug: string;
  status: ProblemStatus;
  attempts: number;
  solveTime: number;
  solvedAt: string | null;
  reviewDate: string | null;
  confidence: ConfidenceLevel | null;
};

export type PracticeProblemWithProgress = PracticeProblem & {
  progress: PracticeProgressRecord;
};
