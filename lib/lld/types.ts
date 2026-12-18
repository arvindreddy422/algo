export const PARTS = [
  { id: "round", title: "The round", short: "Round" },
  { id: "python", title: "Python objects", short: "Python" },
  { id: "solid", title: "SOLID", short: "SOLID" },
  { id: "patterns", title: "Patterns", short: "Patterns" },
  { id: "craft", title: "Machine coding", short: "Craft" },
  { id: "classics", title: "Foundation systems", short: "Classics" },
  { id: "products", title: "Systems they ask next", short: "Systems" },
  { id: "room", title: "In the room", short: "Room" },
] as const;

export type PartId = (typeof PARTS)[number]["id"];

export type Level = "foundation" | "core" | "advanced" | "interview";

export type FigureId =
  | "composition"
  | "strategy"
  | "state"
  | "striped_locks"
  | "rate_limiters"
  | "pubsub";

export type Block =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "py"; code: string; caption?: string }
  | { type: "pre"; code: string; caption?: string }
  | { type: "figure"; id: FigureId; caption: string }
  | { type: "callout"; tone: "rule" | "trap" | "say"; title: string; text: string }
  | { type: "table"; caption?: string; headers: string[]; rows: string[][] }
  | { type: "reveal"; title: string; intro?: string; py?: string; text: string };

export type Source = { label: string; href: string };

export type LldPage = {
  n: number;
  slug: string;
  part: PartId;
  title: string;
  kicker: string;
  level: Level;
  blocks: Block[];
  sources: Source[];
};
