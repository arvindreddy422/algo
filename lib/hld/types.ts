export type HldPartId =
  | "framework"
  | "foundations"
  | "patterns"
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
    id: "framework",
    title: "Part 1 · Delivery Framework & Estimation Math (Start Here)",
    desc: "Hello Interview 45-min clock + Coder's Gyan 4-step process: clarify FR/NFRs, calculate QPS/Storage/Bandwidth, and structure your round.",
  },
  {
    id: "foundations",
    title: "Part 2 · sys0 Foundations: 1 Box to 10M Users",
    desc: "Networking & L4/L7 LBs, then evolve ONE system step-by-step: Single Box -> Cache/CDN/Replicas -> Queues/Outbox/Multi-AZ.",
  },
  {
    id: "patterns",
    title: "Part 3 · Hello Interview 5 Patterns & Distributed Systems",
    desc: "Reusable patterns (Reads, Writes, Real-Time Push, Contention, Async Jobs) + CAP/Quorum, Raft, Sharding, Saga & Classic Algorithms.",
  },
  {
    id: "vol1-classics",
    title: "Part 4 · Core Systems Practice (Sketch First -> Compare)",
    desc: "Rate Limiter, Consistent Hashing KV, Unique ID, TinyURL, Web Crawler, Notifications, News Feed, and Real-Time Chat.",
  },
  {
    id: "vol2-scale",
    title: "Part 5 · Scale, Backend & AI Systems (Sketch First -> Compare)",
    desc: "Typeahead, Video VOD, Uber/Yelp Spatial Dispatch, Double-Entry Ledger, Ticketmaster, Job Scheduler, Metrics TSDB, and AI/LLM Gateway.",
  },
];
