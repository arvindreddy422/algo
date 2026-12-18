import type { LucideIcon } from "lucide-react";

export const PHASES = ["Problem", "Workable fix", "Still costly", "Better fix", "Optimal"] as const;

export type Phase = (typeof PHASES)[number];

export type InterviewBar = "sde1" | "sde2";

/** One step in the study order: problem, a fix that works, the cost that remains, then a stronger fix. */
export type Rung = {
  phase: Phase;
  title: string;
  body: string;
  sql?: string;
  /** What you still pay once this rung is as far as the ladder goes. Set on the optimal rung. */
  tradeoff?: string;
  /** The interview level that should be able to stop here and defend the choice. */
  bar?: InterviewBar;
};

export type Concept = {
  id: string;
  title: string;
  /** One sentence a candidate can say: this exists because of this situation. */
  because: string;
  rungs: Rung[];
  expect: {
    sde1: string;
    sde2: string;
  };
};

export type DbTopic = {
  n: number;
  slug: string;
  short: string;
  title: string;
  blurb: string;
  /** What the screenshot curriculum expects, in interview language. */
  sde1: string;
  sde2: string;
  icon: LucideIcon;
  concepts: Concept[];
};
