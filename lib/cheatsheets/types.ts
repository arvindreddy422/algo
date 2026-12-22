import type { DsaDiagramId } from "@/components/dsa/DsaDiagrams";

export type SnippetLang =
  | "bash"
  | "plaintext"
  | "sql"
  | "yaml"
  | "ini"
  | "python"
  | "javascript"
  | "go"
  | "java"
  | "php"
  | "dockerfile"
  | "json";

export type Dialect = "STD" | "MySQL" | "PG" | "SQL Server" | "SQLite";

export type Snippet = {
  title: string;
  code: string;
  lang?: SnippetLang;
  desc?: string;
  output?: string;
  note?: string;
  warn?: string;
  tag?: string;
  added?: boolean;
  since?: number;
  selfHosted?: boolean;
};

export type RefTable = {
  title?: string;
  columns: string[];
  rows: string[][];
  added?: boolean;
};

export type SnippetGroup = {
  title: string;
  snippets: Snippet[];
  dialects?: Dialect[];
  tables?: RefTable[];
  since?: number;
};

export type CheatSection = {
  id: string;
  title: string;
  intro?: string;
  diagram?: { id: DsaDiagramId; caption: string };
  image?: { src: string; alt: string; caption: string };
  quick?: [task: string, command: string][];
  groups: SnippetGroup[];
  added?: boolean;
};

export type CheatSheet = {
  slug: string;
  title: string;
  subtitle: string;
  guideFile: string;
  sections: CheatSection[];
};

export type RenderedSnippet = Snippet & { html: string };
export type RenderedGroup = Omit<SnippetGroup, "snippets"> & { snippets: RenderedSnippet[] };
export type RenderedSection = Omit<CheatSection, "groups"> & { groups: RenderedGroup[] };
