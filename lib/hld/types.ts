export type HldPartId =
  | "foundations"
  | "evolution"
  | "framework"
  | "vol1-classics"
  | "vol2-scale";

export type HldFigureId =
  | "scale-evolution"
  | "consistent-ring"
  | "cache-guards"
  | "hybrid-fanout"
  | "chat-gateway"
  | "outbox-payment"
  | "ticketmaster-hold"
  | "spatial-grid"
  | "video-dag"
  | "job-scheduler";

export type HldBlock =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "table"; caption?: string; headers: string[]; rows: string[][] }
  | { type: "code"; lang: "sql" | "go" | "python" | "yaml" | "plaintext"; label?: string; caption?: string; code: string }
  | { type: "figure"; id: HldFigureId; caption: string }
  | { type: "img"; src: string; alt: string; caption: string }
  | { type: "callout"; tone: "rule" | "trap" | "say"; title: string; text: string }
  | { type: "qa"; level: "sde1" | "sde2"; q: string; a: string; code?: string }
  | {
      type: "problem";
      scale: string;
      roles: string;
      requirements: string[];
      thinkFirst: string[];
      math: string;
      figure?: { id: HldFigureId; caption: string };
      image?: { src: string; alt: string; caption: string };
      apiAndSchema?: string;
      deepDives: { title: string; why: string }[];
      tradeoffs: string[];
    };

export type HldPage = {
  n: number;
  slug: string;
  part: HldPartId;
  title: string;
  kicker: string;
  sourceRef?: string;
  blocks: HldBlock[];
};

export const HLD_PARTS: { id: HldPartId; title: string; desc: string }[] = [
  {
    id: "foundations",
    title: "Part 1 · Foundations, Numbers & Building Blocks",
    desc: "Alex Xu Vol 1 Ch. 2 + Hello Interview core primitives: networking, OS reality, back-of-the-envelope math, caching failure modes, consistent hashing, and messaging.",
  },
  {
    id: "evolution",
    title: "Part 2 · Progressive Anchor: 1 User to 10M Users",
    desc: "Alex Xu Vol 1 Ch. 1 method: evolve ONE real system layer-by-layer only when the previous bottleneck genuinely breaks.",
  },
  {
    id: "framework",
    title: "Part 3 · 45-Minute Interview Delivery Framework",
    desc: "Alex Xu Vol 1 Ch. 3 + Hello Interview rubric: clarify requirements, lock math upfront, draw core boxes, and nail SDE-1/SDE-2 deep dives.",
  },
  {
    id: "vol1-classics",
    title: "Part 4 · Vol 1 & Hello Interview Core Systems (Practice & Compare)",
    desc: "Think & sketch first, then reveal reference architectures, math, APIs, and why each choice beats alternatives.",
  },
  {
    id: "vol2-scale",
    title: "Part 5 · Vol 2, Startups & Backend Scale Systems (Practice & Compare)",
    desc: "Spatial grids, ledgers, flash-sale concurrency, distributed schedulers, video pipelines, metrics TSDB, and heavy hitters.",
  },
];
