export type InterviewQuestion = {
  q: string;
  /** Optional hint for live-coding or predict-output prompts */
  hint?: string;
  /** Optional concise model answer shown inside a collapsed disclosure */
  a?: string;
  /** Optional code/command/YAML snippet shown inside the answer disclosure */
  code?: string;
  /** Language for syntax highlighting (defaults to "go") */
  lang?: string;
};

export type InterviewTopic = {
  id: string;
  title: string;
  questions: InterviewQuestion[];
};

export type InterviewLevel = {
  id: string;
  title: string;
  subtitle: string;
  focus: string;
  topics: InterviewTopic[];
};

export type InterviewTrack = {
  slug: string;
  title: string;
  blurb: string;
  guideHref?: string;
  guideLabel?: string;
  levels: InterviewLevel[];
};
