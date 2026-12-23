import type { DsaDiagramId } from "@/components/dsa/DsaDiagrams";

export type LearnLang =
  | "yaml"
  | "json"
  | "bash"
  | "dockerfile"
  | "go"
  | "python"
  | "sql"
  | "ini"
  | "javascript"
  | "java"
  | "php"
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
      output?: string;
      note?: string;
      warn?: string;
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
    }
  | {
      type: "img";
      src: string;
      alt: string;
      caption: string;
    }
  | {
      type: "diagram";
      id: DsaDiagramId;
      caption: string;
    }
  | {
      type: "qa";
      q: string;
      a: string;
      code?: string;
      lang?: LearnLang;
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
  accent: "indigo" | "cyan" | "emerald" | "sky" | "orange" | "amber";
  readTime: string;
  objectives: string[];
  heroImage?: {
    src: string;
    alt: string;
    caption: string;
  };
  sections: LearnSection[];
  prev?: { href: string; label: string };
  next?: { href: string; label: string };
  relatedLinks?: { href: string; label: string }[];
};
