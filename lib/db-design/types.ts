import type { PartId } from "./outline";

export type Level = "foundation" | "core" | "advanced" | "practice";

export type Block =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "sql"; code: string; caption?: string }
  | { type: "py"; code: string; caption?: string }
  | { type: "callout"; tone: "rule" | "trap" | "say"; title: string; text: string }
  | { type: "table"; caption?: string; headers: string[]; rows: string[][] }
  | { type: "reveal"; title: string; intro?: string; sql?: string; py?: string; text: string };

export type Source = { label: string; href: string };

export type DesignPage = {
  n: number;
  slug: string;
  part: PartId;
  title: string;
  kicker: string;
  level: Level;
  blocks: Block[];
  sources: Source[];
};
