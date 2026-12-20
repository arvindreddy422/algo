import type { ReactNode } from "react";

const sans = "ui-sans-serif, system-ui, sans-serif";
const mono = "ui-monospace, SFMono-Regular, Menlo, monospace";

function T({
  x,
  y,
  children,
  size = 11.5,
  bold = false,
  anchor = "middle",
  tone = "text",
  isMono = false,
}: {
  x: number;
  y: number;
  children: ReactNode;
  size?: number;
  bold?: boolean;
  anchor?: "start" | "middle" | "end";
  tone?: "text" | "muted" | "sky" | "emerald" | "amber" | "rose" | "indigo";
  isMono?: boolean;
}) {
  const fill = {
    text: "fill-zinc-800 dark:fill-zinc-100",
    muted: "fill-zinc-500 dark:fill-zinc-400",
    sky: "fill-sky-800 dark:fill-sky-200",
    emerald: "fill-emerald-800 dark:fill-emerald-200",
    amber: "fill-amber-900 dark:fill-amber-200",
    rose: "fill-rose-800 dark:fill-rose-200",
    indigo: "fill-indigo-800 dark:fill-indigo-200",
  }[tone];

  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontSize={size}
      fontWeight={bold ? 650 : 500}
      fontFamily={isMono ? mono : sans}
      className={fill}
    >
      {children}
    </text>
  );
}

function Box({
  x,
  y,
  w,
  h,
  tone = "stone",
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  tone?: "stone" | "sky" | "emerald" | "amber" | "rose" | "indigo";
}) {
  const cls = {
    stone: "fill-white stroke-zinc-300 dark:fill-zinc-950 dark:stroke-zinc-600",
    sky: "fill-sky-50 stroke-sky-400 dark:fill-sky-950/50 dark:stroke-sky-500",
    emerald: "fill-emerald-50 stroke-emerald-400 dark:fill-emerald-950/50 dark:stroke-emerald-500",
    amber: "fill-amber-50 stroke-amber-400 dark:fill-amber-950/50 dark:stroke-amber-500",
    rose: "fill-rose-50 stroke-rose-400 dark:fill-rose-950/50 dark:stroke-rose-500",
    indigo: "fill-indigo-50 stroke-indigo-400 dark:fill-indigo-950/50 dark:stroke-indigo-500",
  }[tone];
  return <rect x={x} y={y} width={w} height={h} rx={8} className={cls} strokeWidth={1.5} />;
}

function Frame({ children, caption }: { children: ReactNode; caption: string }) {
  return (
    <figure className="my-3 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50/70 dark:border-zinc-800 dark:bg-zinc-900/60">
      <div className="overflow-x-auto px-2 py-3 sm:px-4">{children}</div>
      <figcaption className="border-t border-zinc-200 px-4 py-2 text-[12.5px] leading-5 text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
        {caption}
      </figcaption>
    </figure>
  );
}

export type DbDiagramId =
  | "execution-order"
  | "joins-nulls"
  | "window-frames"
  | "islands-retention"
  | "mvcc-locks"
  | "five-phase-flow";

function ExecutionOrderSvg() {
  const steps = [
    { label: "1. FROM / JOIN", sub: "pick rows", tone: "sky" as const },
    { label: "2. WHERE", sub: "filter rows", tone: "amber" as const },
    { label: "3. GROUP BY", sub: "form buckets", tone: "emerald" as const },
    { label: "4. HAVING", sub: "filter groups", tone: "rose" as const },
    { label: "5. WINDOW", sub: "OVER (...)", tone: "indigo" as const },
    { label: "6. SELECT", sub: "project cols", tone: "sky" as const },
    { label: "7. ORDER/LIMIT", sub: "sort & slice", tone: "stone" as const },
  ];
  return (
    <svg viewBox="0 0 760 88" className="h-auto w-full min-w-[640px]" role="img" aria-label="PostgreSQL logical SQL execution order">
      <defs>
        <marker id="db-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" className="fill-zinc-400 dark:fill-zinc-500" />
        </marker>
      </defs>
      {steps.map((s, i) => {
        const x = 8 + i * 107;
        return (
          <g key={s.label}>
            <Box x={x} y={14} w={94} h={56} tone={s.tone} />
            <T x={x + 47} y={37} size={10.5} bold tone={s.tone === "stone" ? "text" : s.tone}>{s.label}</T>
            <T x={x + 47} y={54} size={9.5} tone="muted">{s.sub}</T>
            {i < steps.length - 1 && (
              <line x1={x + 94} y1={42} x2={x + 107} y2={42} className="stroke-zinc-400 dark:stroke-zinc-500" strokeWidth={1.4} markerEnd="url(#db-arrow)" />
            )}
          </g>
        );
      })}
    </svg>
  );
}

function JoinsNullsSvg() {
  return (
    <svg viewBox="0 0 740 120" className="h-auto w-full min-w-[620px]" role="img" aria-label="INNER JOIN vs LEFT JOIN vs Anti-Join NOT EXISTS">
      <Box x={14} y={14} w={224} h={92} tone="sky" />
      <T x={126} y={38} bold tone="sky">INNER JOIN (A ∩ B)</T>
      <T x={126} y={58} size={10.5} tone="muted">Only matched pairs.</T>
      <T x={126} y={76} size={10.5} tone="muted">Fan-out multiplies if</T>
      <T x={126} y={92} size={10.5} tone="muted">B has N child rows.</T>

      <Box x={258} y={14} w={224} h={92} tone="emerald" />
      <T x={370} y={38} bold tone="emerald">LEFT JOIN (All A)</T>
      <T x={370} y={58} size={10.5} tone="muted">All rows from A; NULL B if none.</T>
      <T x={370} y={76} size={10.5} tone="rose">TRAP: Filter B in ON,</T>
      <T x={370} y={92} size={10.5} tone="rose">NOT in WHERE!</T>

      <Box x={502} y={14} w={224} h={92} tone="amber" />
      <T x={614} y={38} bold tone="amber">ANTI-JOIN (A - B)</T>
      <T x={614} y={58} size={10.5} isMono>WHERE NOT EXISTS (...)</T>
      <T x={614} y={76} size={10.5} tone="muted">Safe even with NULLs!</T>
      <T x={614} y={92} size={10.5} tone="rose">Avoid NOT IN (nullable)</T>
    </svg>
  );
}

function WindowFramesSvg() {
  return (
    <svg viewBox="0 0 740 120" className="h-auto w-full min-w-[620px]" role="img" aria-label="Window function default RANGE frame vs ROWS BETWEEN frame">
      <Box x={14} y={14} w={346} h={92} tone="rose" />
      <T x={187} y={36} bold tone="rose">Default Frame When ORDER BY Exists</T>
      <T x={187} y={56} size={10.5} isMono>RANGE BETWEEN UNBOUNDED PRECEDING</T>
      <T x={187} y={72} size={10.5} isMono>AND CURRENT ROW</T>
      <T x={187} y={92} size={10.5} tone="rose">LAST_VALUE stops at current row (not partition end!)</T>

      <Box x={380} y={14} w={346} h={92} tone="emerald" />
      <T x={553} y={36} bold tone="emerald">Explicit Partition / Sliding Frame</T>
      <T x={553} y={56} size={10.5} isMono>ROWS BETWEEN 6 PRECEDING AND CURRENT ROW</T>
      <T x={553} y={72} size={10.5} isMono>ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING</T>
      <T x={553} y={92} size={10.5} tone="emerald">Exact 7-row sliding sum &amp; true partition LAST_VALUE</T>
    </svg>
  );
}

function IslandsRetentionSvg() {
  return (
    <svg viewBox="0 0 740 112" className="h-auto w-full min-w-[620px]" role="img" aria-label="Gaps and islands date minus row_number streak grouping">
      <Box x={14} y={14} w={346} h={84} tone="indigo" />
      <T x={187} y={36} bold tone="indigo">Streaks: d - ROW_NUMBER() = Constant grp</T>
      <T x={187} y={56} size={10.5} isMono>Jan-01 - 1 = Dec-31  |  Jan-02 - 2 = Dec-31</T>
      <T x={187} y={74} size={10.5} isMono>Jan-05 - 3 = Jan-02  &lt;- gap starts new island!</T>

      <Box x={380} y={14} w={346} h={84} tone="sky" />
      <T x={553} y={36} bold tone="sky">Sessions: LAG() + Running SUM(is_new)</T>
      <T x={553} y={56} size={10.5} tone="muted">1. Gap &gt; 30m -&gt; flag = 1, else 0</T>
      <T x={553} y={74} size={10.5} isMono>2. SUM(flag) OVER (ORDER BY ts) = session_id</T>
    </svg>
  );
}

function MvccLocksSvg() {
  return (
    <svg viewBox="0 0 740 120" className="h-auto w-full min-w-[620px]" role="img" aria-label="PostgreSQL Heap, Composite Index, MVCC and FIFO Lock Queue">
      <Box x={14} y={14} w={224} h={92} tone="emerald" />
      <T x={126} y={36} bold tone="emerald">Composite Index Order</T>
      <T x={126} y={56} size={10.5} isMono>(eq_col, sort_or_range)</T>
      <T x={126} y={74} size={10.5} isMono>INCLUDE (payload_col)</T>
      <T x={126} y={92} size={10} tone="muted">Index Only Scan if VM clean</T>

      <Box x={258} y={14} w={224} h={92} tone="sky" />
      <T x={370} y={36} bold tone="sky">MVCC Tuple Versions</T>
      <T x={370} y={56} size={10.5} tone="muted">UPDATE inserts new ctid;</T>
      <T x={370} y={74} size={10.5} tone="muted">Readers never block writers.</T>
      <T x={370} y={92} size={10} tone="rose">Autovacuum clears dead rows</T>

      <Box x={502} y={14} w={224} h={92} tone="amber" />
      <T x={614} y={36} bold tone="amber">Safe Prod DDL &amp; Queues</T>
      <T x={614} y={56} size={10.5} isMono>SET lock_timeout = &apos;2s&apos;;</T>
      <T x={614} y={74} size={10.5} isMono>CREATE INDEX CONCURRENTLY</T>
      <T x={614} y={92} size={10.5} isMono>FOR UPDATE SKIP LOCKED</T>
    </svg>
  );
}

function FivePhaseFlowSvg() {
  const phases = [
    { n: "Phase 1 · Wks 1–2", title: "SQL & Schemas", sub: "Queries, FKs, NUMERIC", tone: "sky" as const },
    { n: "Phase 2", title: "Indexes & Plans", sub: "B-Tree, EXPLAIN, Sargable", tone: "emerald" as const },
    { n: "Phase 3", title: "TX & MVCC", sub: "Locks, WAL, Vacuum", tone: "amber" as const },
    { n: "Phase 4", title: "App & Migrations", sub: "N+1, Pools, CONCURRENTLY", tone: "indigo" as const },
    { n: "Phase 5", title: "Scale & Triage", sub: "Replicas, PITR, Drills", tone: "rose" as const },
  ];
  return (
    <svg viewBox="0 0 760 100" className="h-auto w-full min-w-[640px]" role="img" aria-label="5-Phase PostgreSQL Study Order">
      <defs>
        <marker id="db-flow-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" className="fill-zinc-400 dark:fill-zinc-500" />
        </marker>
      </defs>
      {phases.map((p, i) => {
        const x = 10 + i * 150;
        return (
          <g key={p.title}>
            <Box x={x} y={14} w={134} h={72} tone={p.tone} />
            <T x={x + 67} y={32} size={9.5} bold tone={p.tone}>{p.n}</T>
            <T x={x + 67} y={50} size={11.5} bold>{p.title}</T>
            <T x={x + 67} y={68} size={9.5} tone="muted">{p.sub}</T>
            {i < phases.length - 1 && (
              <line x1={x + 134} y1={50} x2={x + 150} y2={50} className="stroke-zinc-400 dark:stroke-zinc-500" strokeWidth={1.5} markerEnd="url(#db-flow-arrow)" />
            )}
          </g>
        );
      })}
    </svg>
  );
}

const renderers: Record<DbDiagramId, () => ReactNode> = {
  "execution-order": ExecutionOrderSvg,
  "joins-nulls": JoinsNullsSvg,
  "window-frames": WindowFramesSvg,
  "islands-retention": IslandsRetentionSvg,
  "mvcc-locks": MvccLocksSvg,
  "five-phase-flow": FivePhaseFlowSvg,
};

export function DbDiagram({ id, caption }: { id: DbDiagramId; caption: string }) {
  const Chart = renderers[id];
  return (
    <Frame caption={caption}>
      <Chart />
    </Frame>
  );
}
