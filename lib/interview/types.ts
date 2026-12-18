export type InterviewQuestion = {
  q: string;
  /** Optional hint for live-coding or predict-output prompts */
  hint?: string;
  /** Optional concise model answer shown inside a collapsed disclosure */
  a?: string;
  /** Optional Go code snippet shown inside the answer disclosure */
  code?: string;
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
  levels: InterviewLevel[];
};
