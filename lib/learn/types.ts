export type LearnLang =
  | "yaml"
  | "json"
  | "bash"
  | "dockerfile"
  | "go"
  | "python"
  | "plaintext";

export type LearnBlock =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | {
      type: "code";
      lang: LearnLang;
      label?: string;
      caption?: string;
      code: string;
    }
  | {
      type: "table";
      caption?: string;
      headers: string[];
      rows: string[][];
    }
  | {
      type: "callout";
      tone: "rule" | "trap" | "tip" | "checkpoint";
      title: string;
      text: string;
      items?: string[];
    };

export type LearnSection = {
  id: string;
  title: string;
  summary: string;
  blocks: LearnBlock[];
};

export type LearnLesson = {
  slug: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  accent: "indigo" | "cyan" | "emerald";
  readTime: string;
  objectives: string[];
  sections: LearnSection[];
  prev?: { href: string; label: string };
  next?: { href: string; label: string };
};
