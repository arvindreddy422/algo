export type MindKind =
  | "course"
  | "book"
  | "lecture"
  | "research"
  | "program"
  | "training"
  | "food"
  | "exercise";

export type MindTopic =
  | "subconscious"
  | "hypnosis"
  | "meditation"
  | "neuroscience"
  | "habits"
  | "focus"
  | "nutrition"
  | "wellbeing"
  | "learning"
  | "movement";

export type EvidenceLevel = "strong" | "moderate" | "classic" | "popular";

export type MindResource = {
  id: string;
  title: string;
  blurb: string;
  kind: MindKind;
  topics: MindTopic[];
  author?: string;
  org?: string;
  year?: number;
  evidence: EvidenceLevel;
  cost: "free" | "paid" | "mixed";
  url: string;
  why: string;
  tags: string[];
};
