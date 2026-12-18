import type { ReactNode } from "react";
import type { FigureId } from "@/lib/internals/types";

const sans = "ui-sans-serif, system-ui, sans-serif";

function T({
  x,
  y,
  children,
  size = 12,
  bold = false,
  anchor = "start",
  tone = "text",
}: {
  x: number;
  y: number;
  children: ReactNode;
  size?: number;
  bold?: boolean;
  anchor?: "start" | "middle" | "end";
  tone?: "text" | "muted" | "sky" | "emerald" | "amber";
}) {
  const fill = {
    text: "fill-zinc-800 dark:fill-zinc-100",
    muted: "fill-zinc-500 dark:fill-zinc-400",
    sky: "fill-sky-800 dark:fill-sky-200",
    emerald: "fill-emerald-800 dark:fill-emerald-200",
    amber: "fill-amber-800 dark:fill-amber-200",
  }[tone];
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontSize={size}
      fontWeight={bold ? 650 : 500}
      fontFamily={sans}
      className={fill}
    >
      {children}
    </text>
  );
}

function Panel({
  x,
  y,
  w,
  h,
  tone = "zinc",
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  tone?: "zinc" | "sky" | "emerald" | "amber" | "violet";
}) {
  const cls = {
    zinc: "fill-white stroke-zinc-300 dark:fill-zinc-950 dark:stroke-zinc-600",
    sky: "fill-sky-50 stroke-sky-400 dark:fill-sky-950/60 dark:stroke-sky-500",
    emerald: "fill-emerald-50 stroke-emerald-400 dark:fill-emerald-950/50 dark:stroke-emerald-500",
    amber: "fill-amber-50 stroke-amber-400 dark:fill-amber-950/50 dark:stroke-amber-500",
    violet: "fill-violet-50 stroke-violet-400 dark:fill-violet-950/50 dark:stroke-violet-500",
  }[tone];
  return <rect x={x} y={y} width={w} height={h} rx={8} className={cls} strokeWidth={1.5} />;
}

function Frame({ children, caption }: { children: ReactNode; caption: string }) {
  return (
    <figure className="my-5 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/60">
      <div className="overflow-x-auto px-2 py-3 sm:px-4">{children}</div>
      <figcaption className="border-t border-zinc-200 px-4 py-2.5 text-[13px] leading-5 text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
        {caption}
      </figcaption>
    </figure>
  );
}

function Heap() {
  return (
    <svg viewBox="0 0 720 196" className="h-auto w-full min-w-[640px]" role="img" aria-label="A slotted heap page">
      <Panel x={16} y={16} w={688} h={164} />
      <rect x={28} y={28} width={664} height={28} rx={6} className="fill-zinc-200 dark:fill-zinc-800" />
      <T x={40} y={47} bold>
        page header · 8 kB · lower 32 and upper 32 bound the free space
      </T>
      {[
        ["lp0", 28],
        ["lp1", 92],
        ["lp2", 156],
        ["lp3", 220],
      ].map(([label, x]) => (
        <g key={label}>
          <Panel x={Number(x)} y={68} w={56} h={28} tone="sky" />
          <T x={Number(x) + 28} y={86} anchor="middle" size={11} tone="sky" bold>
            {label}
          </T>
        </g>
      ))}
      <T x={300} y={86} tone="muted">
        item pointers
      </T>
      <T x={360} y={124} anchor="middle" tone="muted">
        free space
      </T>
      <Panel x={470} y={104} w={210} h={28} tone="emerald" />
      <T x={575} y={122} anchor="middle" size={11} tone="emerald" bold>
        tuple · ctid (0, 3)
      </T>
      <Panel x={520} y={140} w={160} h={26} tone="emerald" />
      <T x={600} y={157} anchor="middle" size={11} tone="emerald" bold>
        tuple · ctid (0, 1)
      </T>
      <T x={40} y={164} size={11} tone="muted">
        Pointers grow forward. Tuples grow backward. A ctid is (block, offset).
      </T>
    </svg>
  );
}

function Buffer() {
  return (
    <svg viewBox="0 0 720 210" className="h-auto w-full min-w-[640px]" role="img" aria-label="Buffer pool between a backend and disk">
      <Panel x={16} y={28} w={150} h={150} tone="sky" />
      <T x={91} y={52} anchor="middle" bold tone="sky">
        backend
      </T>
      <T x={91} y={78} anchor="middle" size={11} tone="sky">
        wants page 42
      </T>
      <T x={91} y={110} anchor="middle" size={11} tone="emerald">
        hit: already
      </T>
      <T x={91} y={128} anchor="middle" size={11} tone="emerald">
        in the pool
      </T>
      <T x={91} y={154} anchor="middle" size={11} tone="amber">
        miss: read
      </T>
      <Panel x={230} y={16} w={260} h={178} />
      <T x={360} y={40} anchor="middle" bold>
        shared_buffers
      </T>
      {[
        ["p.7", "zinc"],
        ["p.42", "emerald"],
        ["p.9", "zinc"],
        ["p.18", "amber"],
        ["dirty", "amber"],
        ["p.3", "zinc"],
      ].map(([label, tone], i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const px = 248 + col * 74;
        const py = 56 + row * 58;
        return (
          <g key={`${label}-${i}`}>
            <Panel x={px} y={py} w={66} h={44} tone={tone === "emerald" ? "emerald" : tone === "amber" ? "amber" : "zinc"} />
            <T x={px + 33} y={py + 27} anchor="middle" size={12} bold>
              {label as string}
            </T>
          </g>
        );
      })}
      <Panel x={540} y={28} w={164} h={150} />
      <T x={622} y={56} anchor="middle" bold>
        table file
      </T>
      <T x={622} y={86} anchor="middle" size={11} tone="muted">
        8 kB pages
      </T>
      <T x={622} y={116} anchor="middle" size={11} tone="muted">
        on disk
      </T>
      <T x={622} y={150} anchor="middle" size={11} tone="amber">
        dirty pages
      </T>
      <T x={622} y={166} anchor="middle" size={11} tone="amber">
        written later
      </T>
    </svg>
  );
}

function Btree() {
  return (
    <svg viewBox="0 0 720 250" className="h-auto w-full min-w-[680px]" role="img" aria-label="B+ tree with linked leaves pointing at heap ctids">
      <Panel x={290} y={12} w={140} h={36} tone="sky" />
      <T x={360} y={35} anchor="middle" bold tone="sky">
        40 · 80
      </T>
      <path d="M330 48 L160 78 M360 48 L360 78 M390 48 L560 78" className="stroke-zinc-400 dark:stroke-zinc-500" fill="none" strokeWidth={1.5} />
      {[
        [70, "10 · 25"],
        [290, "40 · 60"],
        [510, "80 · 95"],
      ].map(([x, label]) => (
        <g key={label as string}>
          <Panel x={Number(x)} y={78} w={140} h={32} tone="sky" />
          <T x={Number(x) + 70} y={99} anchor="middle" bold tone="sky">
            {label as string}
          </T>
        </g>
      ))}
      <path d="M110 110 L110 142 M360 110 L360 142 M580 110 L580 142" className="stroke-zinc-400 dark:stroke-zinc-500" fill="none" strokeWidth={1.5} />
      {[
        [24, "10, 18, 25"],
        [252, "40, 51, 60"],
        [480, "80, 88, 95"],
      ].map(([x, label], i) => (
        <g key={label as string}>
          <Panel x={Number(x)} y={142} w={196} h={64} tone="emerald" />
          <T x={Number(x) + 98} y={164} anchor="middle" bold tone="emerald">
            {label as string}
          </T>
          <T x={Number(x) + 98} y={186} anchor="middle" size={11} tone="emerald">
            each key → heap ctid
          </T>
          {i < 2 ? (
            <path
              d={`M${Number(x) + 196} 174 L${Number(x) + 228} 174`}
              className="stroke-emerald-600 dark:stroke-emerald-400"
              strokeWidth={1.5}
              markerEnd="url(#arr)"
            />
          ) : null}
        </g>
      ))}
      <defs>
        <marker id="arr" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0 0 L6 3 L0 6" className="fill-emerald-600 dark:fill-emerald-400" />
        </marker>
      </defs>
      <T x={360} y={232} anchor="middle" tone="muted">
        Internal pages hold separators. Every row key lives in a leaf. Leaves link to the next leaf.
      </T>
    </svg>
  );
}

function Composite() {
  const rows = [
    ["1", "Jan 02", "contiguous"],
    ["1", "Jan 18", "contiguous"],
    ["1", "Feb 04", "contiguous"],
    ["2", "Jan 03", "next user"],
    ["2", "Mar 09", "next user"],
    ["8", "Jan 01", "scattered if you seek by month"],
  ];
  return (
    <svg viewBox="0 0 720 250" className="h-auto w-full min-w-[640px]" role="img" aria-label="Composite index ordered by user then date">
      <T x={24} y={28} bold>
        Index on (user_id, created_at)
      </T>
      <T x={430} y={28} bold tone="muted">
        user_id = 1 is one slice
      </T>
      {rows.map((row, i) => {
        const y = 44 + i * 30;
        const tone = i < 3 ? "emerald" : "zinc";
        return (
          <g key={row[1] + row[0]}>
            <Panel x={24} y={y} w={672} h={26} tone={tone} />
            <T x={48} y={y + 18} size={12} bold={i < 3} tone={i < 3 ? "emerald" : "text"}>
              {`user ${row[0]}`}
            </T>
            <T x={160} y={y + 18} size={12}>
              {row[1]}
            </T>
            <T x={280} y={y + 18} size={12} tone="muted">
              {row[2]}
            </T>
          </g>
        );
      })}
    </svg>
  );
}

function Covering() {
  return (
    <svg viewBox="0 0 720 200" className="h-auto w-full min-w-[640px]" role="img" aria-label="Index-only scan versus a heap fetch">
      <Panel x={24} y={36} w={300} h={130} tone="emerald" />
      <T x={174} y={62} anchor="middle" bold tone="emerald">
        index-only scan
      </T>
      <T x={174} y={90} anchor="middle" size={12} tone="emerald">
        leaf has user_id, created_at, status
      </T>
      <T x={174} y={114} anchor="middle" size={12} tone="emerald">
        visibility map says the heap page
      </T>
      <T x={174} y={134} anchor="middle" size={12} tone="emerald">
        is all-visible
      </T>
      <Panel x={380} y={36} w={316} h={130} tone="amber" />
      <T x={538} y={62} anchor="middle" bold tone="amber">
        index scan + heap fetch
      </T>
      <T x={538} y={90} anchor="middle" size={12} tone="amber">
        leaf points at a ctid
      </T>
      <T x={538} y={114} anchor="middle" size={12} tone="amber">
        page was updated, so the bit is clear
      </T>
      <T x={538} y={134} anchor="middle" size={12} tone="amber">
        Postgres opens the heap tuple
      </T>
      <T x={24} y={28} tone="muted" size={12}>
        Same index. The visibility map decides whether the heap is touched.
      </T>
    </svg>
  );
}

function Plan() {
  return (
    <svg viewBox="0 0 720 220" className="h-auto w-full min-w-[640px]" role="img" aria-label="A query plan tree">
      <Panel x={230} y={16} w={260} h={48} tone="violet" />
      <T x={360} y={36} anchor="middle" bold>
        Limit
      </T>
      <T x={360} y={54} anchor="middle" size={11} tone="muted">
        actual rows = 50
      </T>
      <path d="M360 64 L360 88" className="stroke-zinc-400" strokeWidth={1.5} />
      <Panel x={190} y={88} w={340} h={48} tone="sky" />
      <T x={360} y={108} anchor="middle" bold tone="sky">
        Index Scan on orders_user_status_created
      </T>
      <T x={360} y={126} anchor="middle" size={11} tone="sky">
        user_id = 42 AND status = paid
      </T>
      <path d="M250 136 L140 164 M470 136 L580 164" className="stroke-zinc-400" fill="none" strokeWidth={1.5} />
      <Panel x={36} y={164} w={210} h={40} tone="emerald" />
      <T x={141} y={188} anchor="middle" size={12} bold tone="emerald">
        Index Cond
      </T>
      <Panel x={470} y={164} w={214} h={40} />
      <T x={577} y={188} anchor="middle" size={12} bold>
        Heap Fetch if needed
      </T>
    </svg>
  );
}

function Snapshot() {
  const rows = [
    { y: 48, label: "xmin 100 · xmax 0", note: "committed insert", tone: "emerald" as const, see: "visible" },
    { y: 92, label: "xmin 101 · xmax 0", note: "101 still in progress", tone: "amber" as const, see: "hidden" },
    { y: 136, label: "xmin 90 · xmax 100", note: "deleted by a commit we can see", tone: "zinc" as const, see: "hidden" },
  ];
  return (
    <svg viewBox="0 0 720 210" className="h-auto w-full min-w-[640px]" role="img" aria-label="A snapshot deciding which row versions are visible">
      <T x={24} y={28} bold>
        Our snapshot: in-progress xids include 101. 100 has committed.
      </T>
      {rows.map((row) => (
        <g key={row.label}>
          <Panel x={24} y={row.y} w={470} h={36} tone={row.tone} />
          <T x={40} y={row.y + 23} bold tone={row.tone === "zinc" ? "text" : row.tone}>
            {row.label}
          </T>
          <T x={510} y={row.y + 16} size={12}>
            {row.note}
          </T>
          <T x={510} y={row.y + 32} size={12} bold tone={row.see === "visible" ? "emerald" : "muted"}>
            {row.see}
          </T>
        </g>
      ))}
    </svg>
  );
}

function Locks() {
  return (
    <svg viewBox="0 0 720 180" className="h-auto w-full min-w-[640px]" role="img" aria-label="A plain select proceeds while a second for-update waits">
      <Panel x={24} y={24} w={210} h={132} tone="emerald" />
      <T x={129} y={52} anchor="middle" bold tone="emerald">
        Session A
      </T>
      <T x={129} y={80} anchor="middle" size={12} tone="emerald">
        SELECT … FOR UPDATE
      </T>
      <T x={129} y={104} anchor="middle" size={12} tone="emerald">
        holds the row
      </T>
      <T x={129} y={128} anchor="middle" size={12} tone="emerald">
        until COMMIT
      </T>
      <Panel x={254} y={24} w={210} h={132} tone="amber" />
      <T x={359} y={52} anchor="middle" bold tone="amber">
        Session B
      </T>
      <T x={359} y={80} anchor="middle" size={12} tone="amber">
        SELECT … FOR UPDATE
      </T>
      <T x={359} y={104} anchor="middle" size={12} tone="amber">
        waits on that row
      </T>
      <T x={359} y={128} anchor="middle" size={12} tone="amber">
        or SKIP LOCKED
      </T>
      <Panel x={484} y={24} w={212} h={132} tone="sky" />
      <T x={590} y={52} anchor="middle" bold tone="sky">
        Session C
      </T>
      <T x={590} y={80} anchor="middle" size={12} tone="sky">
        plain SELECT
      </T>
      <T x={590} y={104} anchor="middle" size={12} tone="sky">
        reads the snapshot
      </T>
      <T x={590} y={128} anchor="middle" size={12} tone="sky">
        does not wait
      </T>
    </svg>
  );
}

function Queue() {
  const jobs = [
    { id: "job 10", state: "running · worker A", tone: "amber" as const },
    { id: "job 11", state: "queued · worker B claims it", tone: "emerald" as const },
    { id: "job 12", state: "queued · still free", tone: "sky" as const },
  ];
  return (
    <svg viewBox="0 0 720 168" className="h-auto w-full min-w-[640px]" role="img" aria-label="Skip locked lets the next worker take the next free job">
      <T x={24} y={28} bold>
        SELECT … FOR UPDATE SKIP LOCKED
      </T>
      {jobs.map((job, i) => (
        <g key={job.id}>
          <Panel x={24 + i * 230} y={48} w={214} h={88} tone={job.tone} />
          <T x={131 + i * 230} y={84} anchor="middle" bold tone={job.tone === "amber" ? "amber" : job.tone}>
            {job.id}
          </T>
          <T x={131 + i * 230} y={108} anchor="middle" size={12}>
            {job.state}
          </T>
        </g>
      ))}
    </svg>
  );
}

function Wal() {
  return (
    <svg viewBox="0 0 720 168" className="h-auto w-full min-w-[680px]" role="img" aria-label="Commit returns after the WAL flush, before data pages are written">
      {[
        [16, "1", "client", "COMMIT"],
        [160, "2", "WAL", "flush record"],
        [304, "3", "clog", "xid committed"],
        [448, "4", "client", "ok"],
        [592, "5", "heap", "written later"],
      ].map(([x, n, title, sub], i) => (
        <g key={title as string}>
          <Panel x={Number(x)} y={36} w={120} h={96} tone={i === 4 ? "amber" : i === 1 ? "emerald" : "sky"} />
          <T x={Number(x) + 60} y={64} anchor="middle" bold>
            {`${n}. ${title}`}
          </T>
          <T x={Number(x) + 60} y={92} anchor="middle" size={12}>
            {sub as string}
          </T>
          {i < 4 ? (
            <path d={`M${Number(x) + 120} 84 L${Number(x) + 156} 84`} className="stroke-zinc-400" strokeWidth={1.5} />
          ) : null}
        </g>
      ))}
    </svg>
  );
}

function Hot() {
  return (
    <svg viewBox="0 0 720 190" className="h-auto w-full min-w-[640px]" role="img" aria-label="A HOT chain stays on one heap page and keeps the old index entry">
      <Panel x={24} y={28} w={200} h={130} tone="sky" />
      <T x={124} y={56} anchor="middle" bold tone="sky">
        index leaf
      </T>
      <T x={124} y={84} anchor="middle" size={12} tone="sky">
        key → ctid (0, 1)
      </T>
      <T x={124} y={112} anchor="middle" size={12} tone="sky">
        unchanged, because
      </T>
      <T x={124} y={132} anchor="middle" size={12} tone="sky">
        indexed columns stayed
      </T>
      <path d="M224 93 L300 93" className="stroke-sky-500" strokeWidth={1.5} />
      <Panel x={300} y={28} w={396} h={130} />
      <T x={498} y={52} anchor="middle" bold>
        same heap page
      </T>
      <Panel x={320} y={70} w={110} h={64} tone="zinc" />
      <T x={375} y={98} anchor="middle" size={12} bold>
        lp1 redirect
      </T>
      <T x={375} y={118} anchor="middle" size={11} tone="muted">
        old version
      </T>
      <path d="M430 102 L470 102" className="stroke-emerald-500" strokeWidth={1.5} />
      <Panel x={470} y={70} w={200} h={64} tone="emerald" />
      <T x={570} y={98} anchor="middle" size={12} bold tone="emerald">
        new tuple
      </T>
      <T x={570} y={118} anchor="middle" size={11} tone="emerald">
        status changed, key did not
      </T>
    </svg>
  );
}

function Pool() {
  return (
    <svg viewBox="0 0 720 200" className="h-auto w-full min-w-[640px]" role="img" aria-label="Many application pools collapsed through PgBouncer">
      <Panel x={20} y={24} w={250} h={152} tone="amber" />
      <T x={145} y={52} anchor="middle" bold tone="amber">
        20 app processes
      </T>
      <T x={145} y={80} anchor="middle" size={12} tone="amber">
        pool of 20 each
      </T>
      <T x={145} y={108} anchor="middle" size={12} tone="amber">
        400 server connections
      </T>
      <T x={145} y={140} anchor="middle" size={12} tone="amber">
        backends fight for 8 cores
      </T>
      <T x={310} y={100} anchor="middle" bold>
        →
      </T>
      <Panel x={360} y={24} w={340} h={152} tone="emerald" />
      <T x={530} y={52} anchor="middle" bold tone="emerald">
        PgBouncer, transaction mode
      </T>
      <T x={530} y={80} anchor="middle" size={12} tone="emerald">
        apps keep their client sockets
      </T>
      <T x={530} y={108} anchor="middle" size={12} tone="emerald">
        Postgres sees ~16 active backends
      </T>
      <T x={530} y={140} anchor="middle" size={12} tone="emerald">
        extra work waits in the bouncer
      </T>
    </svg>
  );
}

function Lsm() {
  return (
    <svg viewBox="0 0 720 210" className="h-auto w-full min-w-[640px]" role="img" aria-label="B+ tree updates a page in place, an LSM appends and compacts">
      <Panel x={20} y={24} w={330} h={166} tone="sky" />
      <T x={185} y={50} anchor="middle" bold tone="sky">
        B+ tree
      </T>
      <T x={185} y={78} anchor="middle" size={12} tone="sky">
        update rewrites a leaf page
      </T>
      <T x={185} y={102} anchor="middle" size={12} tone="sky">
        point reads and range scans are local
      </T>
      <T x={185} y={126} anchor="middle" size={12} tone="sky">
        Postgres heap + nbtree, InnoDB
      </T>
      <T x={185} y={160} anchor="middle" size={12} tone="muted">
        random page writes
      </T>
      <Panel x={370} y={24} w={330} h={166} tone="emerald" />
      <T x={535} y={50} anchor="middle" bold tone="emerald">
        LSM
      </T>
      <T x={535} y={78} anchor="middle" size={12} tone="emerald">
        writes land in a memtable
      </T>
      <T x={535} y={102} anchor="middle" size={12} tone="emerald">
        flush to sorted runs, then compact
      </T>
      <T x={535} y={126} anchor="middle" size={12} tone="emerald">
        RocksDB, Cassandra, Cockroach
      </T>
      <T x={535} y={160} anchor="middle" size={12} tone="muted">
        sequential writes, read amplification
      </T>
    </svg>
  );
}

function ClockSweep() {
  const frames = [
    { x: 24, slot: "frame 0", page: "p.12", usage: "usage=2", pin: "pin=0", tone: "sky" as const, note: "pass: dec → 1" },
    { x: 194, slot: "frame 1", page: "p.42", usage: "usage=1", pin: "pin=1", tone: "emerald" as const, note: "skip: pinned" },
    { x: 364, slot: "frame 2", page: "p.09", usage: "usage=0", pin: "pin=0", tone: "amber" as const, note: "victim → evict" },
    { x: 534, slot: "frame 3", page: "p.18", usage: "usage=3", pin: "pin=0", tone: "zinc" as const, note: "hot page" },
  ];
  return (
    <svg viewBox="0 0 720 198" className="h-auto w-full min-w-[640px]" role="img" aria-label="Clock-sweep buffer pool eviction scanning frames">
      <T x={24} y={28} bold>
        Clock-sweep eviction hand (nextVictim scans circularly)
      </T>
      {frames.map((f) => (
        <g key={f.slot}>
          <Panel x={f.x} y={44} w={156} h={108} tone={f.tone} />
          <T x={f.x + 78} y={66} anchor="middle" size={11} tone="muted">
            {f.slot}
          </T>
          <T x={f.x + 78} y={88} anchor="middle" bold tone={f.tone === "zinc" ? "text" : f.tone}>
            {f.page}
          </T>
          <T x={f.x + 78} y={110} anchor="middle" size={11}>
            {`${f.usage} · ${f.pin}`}
          </T>
          <T x={f.x + 78} y={134} anchor="middle" size={11} bold tone={f.tone === "amber" ? "amber" : "muted"}>
            {f.note}
          </T>
        </g>
      ))}
      <T x={360} y={178} anchor="middle" size={11} tone="muted">
        Pin keeps a page in place while used. A buffer hit bumps usage_count (capped at 5). Hand decrements unpinned usage until 0.
      </T>
    </svg>
  );
}

function InnodbVsPg() {
  return (
    <svg viewBox="0 0 720 214" className="h-auto w-full min-w-[640px]" role="img" aria-label="InnoDB clustered index versus PostgreSQL heap plus secondary index ctid">
      <Panel x={20} y={20} w={330} h={172} tone="sky" />
      <T x={185} y={46} anchor="middle" bold tone="sky">
        InnoDB (Clustered PK)
      </T>
      <Panel x={44} y={62} w={282} h={42} tone="zinc" />
      <T x={185} y={88} anchor="middle" size={12} bold>
        PK B+ tree leaf holds full row
      </T>
      <Panel x={44} y={118} w={282} h={56} tone="amber" />
      <T x={185} y={142} anchor="middle" size={12} bold tone="amber">
        Secondary index leaf → PK value
      </T>
      <T x={185} y={162} anchor="middle" size={11} tone="amber">
        2 tree descents; wide PK bloats every index
      </T>

      <Panel x={370} y={20} w={330} h={172} tone="emerald" />
      <T x={535} y={46} anchor="middle" bold tone="emerald">
        PostgreSQL (Heap + ctid)
      </T>
      <Panel x={394} y={62} w={282} h={42} tone="zinc" />
      <T x={535} y={88} anchor="middle" size={12} bold>
        Heap 8 kB pages hold tuples (unordered)
      </T>
      <Panel x={394} y={118} w={282} h={56} tone="emerald" />
      <T x={535} y={142} anchor="middle" size={12} bold tone="emerald">
        Every index leaf (incl. PK) → ctid
      </T>
      <T x={535} y={162} anchor="middle" size={11} tone="emerald">
        1 tree descent + heap fetch; non-HOT updates edit all indexes
      </T>
    </svg>
  );
}

function LockQueue() {
  return (
    <svg viewBox="0 0 720 184" className="h-auto w-full min-w-[640px]" role="img" aria-label="ALTER TABLE waiting behind a long SELECT blocks all incoming SELECTs">
      <Panel x={20} y={28} w={200} h={112} tone="sky" />
      <T x={120} y={56} anchor="middle" bold tone="sky">
        1. Long report SELECT
      </T>
      <T x={120} y={82} anchor="middle" size={11} tone="sky">
        holds ACCESS SHARE
      </T>
      <T x={120} y={102} anchor="middle" size={11} tone="sky">
        runs for 45 seconds
      </T>
      <Panel x={256} y={28} w={208} h={112} tone="amber" />
      <T x={360} y={56} anchor="middle" bold tone="amber">
        2. ALTER TABLE migration
      </T>
      <T x={360} y={82} anchor="middle" size={11} tone="amber">
        wants ACCESS EXCLUSIVE
      </T>
      <T x={360} y={102} anchor="middle" size={11} tone="amber">
        waits in lock queue
      </T>
      <Panel x={500} y={28} w={200} h={112} tone="violet" />
      <T x={600} y={56} anchor="middle" bold>
        3. All app SELECTs
      </T>
      <T x={600} y={82} anchor="middle" size={11}>
        want ACCESS SHARE
      </T>
      <T x={600} y={102} anchor="middle" size={11}>
        queue BEHIND the ALTER!
      </T>
      <T x={360} y={166} anchor="middle" size={11} tone="muted">
        Requests wait in FIFO order behind conflicting waiters. Set lock_timeout on DDL so the migration fails fast instead of piling up traffic.
      </T>
    </svg>
  );
}

function WalGroupCommit() {
  return (
    <svg viewBox="0 0 720 190" className="h-auto w-full min-w-[640px]" role="img" aria-label="Group commit batches concurrent transactions into a single WAL fsync">
      <Panel x={20} y={24} w={196} h={38} tone="sky" />
      <T x={118} y={48} anchor="middle" size={12} bold tone="sky">
        Tx 101 COMMIT (LSN 1/A0)
      </T>
      <Panel x={20} y={72} w={196} h={38} tone="sky" />
      <T x={118} y={96} anchor="middle" size={12} bold tone="sky">
        Tx 102 COMMIT (LSN 1/B8)
      </T>
      <Panel x={20} y={120} w={196} h={38} tone="sky" />
      <T x={118} y={144} anchor="middle" size={12} bold tone="sky">
        Tx 103 COMMIT (LSN 1/D4)
      </T>
      <path d="M216 43 L276 91 M216 91 L276 91 M216 139 L276 91" className="stroke-zinc-400" fill="none" strokeWidth={1.5} />
      <Panel x={276} y={42} w={184} h={98} tone="emerald" />
      <T x={368} y={74} anchor="middle" bold tone="emerald">
        WAL buffer flush
      </T>
      <T x={368} y={98} anchor="middle" size={12} tone="emerald">
        1 sequential fsync
      </T>
      <T x={368} y={118} anchor="middle" size={11} tone="emerald">
        flushes up to LSN 1/D4
      </T>
      <path d="M460 91 L504 91" className="stroke-emerald-500" strokeWidth={1.5} />
      <Panel x={504} y={42} w={196} h={98} tone="zinc" />
      <T x={602} y={74} anchor="middle" bold>
        All 3 wake up
      </T>
      <T x={602} y={98} anchor="middle" size={12} tone="muted">
        Tx 101, 102, 103 return OK
      </T>
      <T x={602} y={118} anchor="middle" size={11} tone="muted">
        1 disk sync, 3 commits
      </T>
      <T x={360} y={176} anchor="middle" size={11} tone="muted">
        Group commit amortizes fsync latency across concurrent writers without relaxing durability.
      </T>
    </svg>
  );
}

const DRAW: Record<FigureId, () => ReactNode> = {
  heap: Heap,
  buffer: Buffer,
  btree: Btree,
  composite: Composite,
  covering: Covering,
  plan: Plan,
  snapshot: Snapshot,
  locks: Locks,
  queue: Queue,
  wal: Wal,
  hot: Hot,
  pool: Pool,
  lsm: Lsm,
  clock_sweep: ClockSweep,
  innodb_vs_pg: InnodbVsPg,
  lock_queue: LockQueue,
  wal_group_commit: WalGroupCommit,
};

export function InternalsFigure({ id, caption }: { id: FigureId; caption: string }) {
  const Draw = DRAW[id];
  return (
    <Frame caption={caption}>
      <Draw />
    </Frame>
  );
}
