export type LadderTierId =
  | "tier-1-warmup"
  | "tier-2-structure"
  | "tier-3-concurrency"
  | "tier-4-transactions"
  | "tier-5-workflows"
  | "tier-6-capstone";

export type LadderTier = {
  id: LadderTierId;
  badge: string;
  title: string;
  subtitle: string;
  targetRoles: string;
};

export type MachineCodingProblem = {
  n: number;
  id: string;
  tier: LadderTierId;
  title: string;
  levelTag: string;
  askedAt: string;
  timebox: string;
  compoundsFrom: string;
  unlocksNext: string;
  skills: string[];
  replacesClones: string[];
  prompt: string;
  dailyWorkLink: string;
  fileTree: string;
  fileRoles: { file: string; responsibility: string }[];
  termsAndMethods: {
    term: string;
    kind: "Class / Model" | "Protocol / ABC" | "Method / Signature" | "Error / Rule";
    purpose: string;
  }[];
  codeCaption: string;
  code: string;
  testIdeas: string[];
  interviewFollowUps: string[];
};

export type CoveringArchetypeRow = {
  archetype: string;
  ladderProblemId: string;
  ladderTitle: string;
  sources: string;
  clonesCovered: string;
  coreSkillUnlocked: string;
};

export type CodeReviewDrill = {
  id: string;
  title: string;
  domain: string;
  severity: "Critical · Race / Money" | "High · Security / Auth" | "High · Reliability / Deadlock" | "Medium · Design / Performance";
  prContext: string;
  buggyCode: string;
  lang: "python" | "go";
  reviewPrompt: string;
  bugs: string[];
  fixedCode: string;
};
