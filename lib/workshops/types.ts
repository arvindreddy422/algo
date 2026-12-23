export type WorkshopLang =
  | "bash"
  | "yaml"
  | "dockerfile"
  | "json"
  | "python"
  | "go"
  | "ini"
  | "plaintext";

export type TwoPlayerStep = {
  label: string;
  code: string;
  lang?: WorkshopLang;
  note?: string;
};

export type WorkshopBlock =
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | {
      type: "code";
      lang: WorkshopLang;
      label?: string;
      caption?: string;
      code: string;
      expectedOutput?: string;
    }
  | {
      type: "table";
      caption?: string;
      headers: string[];
      rows: string[][];
    }
  | {
      type: "callout";
      tone: "rule" | "trap" | "tip" | "interview";
      title: string;
      text: string;
      items?: string[];
    }
  | {
      type: "twoPlayer";
      scenario: string;
      hostTitle: string;
      hostSteps: TwoPlayerStep[];
      friendTitle: string;
      friendSteps: TwoPlayerStep[];
    };

export type WorkshopSlide = {
  id: string;
  part: string;
  title: string;
  subtitle: string;
  duration: string;
  why: string;
  speakerNotes: string;
  blocks: WorkshopBlock[];
  interviewCheck?: {
    q: string;
    a: string;
  };
};

export type WorkshopTemplate = {
  id: string;
  title: string;
  filename: string;
  category: string;
  desc: string;
  lang: WorkshopLang;
  code: string;
  optionsBreakdown?: {
    key: string;
    meaning: string;
    tip?: string;
  }[];
};

export type WorkshopDeck = {
  slug: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  accent: "orange" | "emerald";
  starterProject?: {
    name: string;
    summary: string;
    files: { path: string; role: string }[];
  };
  slides: WorkshopSlide[];
  templates: WorkshopTemplate[];
  relatedLinks?: { href: string; label: string }[];
};
