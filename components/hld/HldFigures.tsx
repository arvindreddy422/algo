import type { ReactNode } from "react";
import type { HldFigureId } from "@/lib/hld/types";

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
  tone?: "text" | "muted" | "orange" | "emerald" | "sky" | "rose" | "indigo";
  isMono?: boolean;
}) {
  const fill = {
    text: "fill-zinc-800 dark:fill-zinc-100",
    muted: "fill-zinc-500 dark:fill-zinc-400",
    orange: "fill-orange-800 dark:fill-orange-200",
    emerald: "fill-emerald-800 dark:fill-emerald-200",
    sky: "fill-sky-800 dark:fill-sky-200",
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
  dashed = false,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  tone?: "stone" | "orange" | "emerald" | "sky" | "rose" | "indigo";
  dashed?: boolean;
}) {
  const cls = {
    stone: "fill-white stroke-zinc-300 dark:fill-zinc-950 dark:stroke-zinc-600",
    orange: "fill-orange-50 stroke-orange-400 dark:fill-orange-950/50 dark:stroke-orange-500",
    emerald: "fill-emerald-50 stroke-emerald-400 dark:fill-emerald-950/50 dark:stroke-emerald-500",
    sky: "fill-sky-50 stroke-sky-400 dark:fill-sky-950/50 dark:stroke-sky-500",
    rose: "fill-rose-50 stroke-rose-400 dark:fill-rose-950/50 dark:stroke-rose-500",
    indigo: "fill-indigo-50 stroke-indigo-400 dark:fill-indigo-950/50 dark:stroke-indigo-500",
  }[tone];
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={8}
      className={cls}
      strokeWidth={1.5}
      strokeDasharray={dashed ? "5 4" : undefined}
    />
  );
}

function Arrow({ x1, y1, x2, y2, label }: { x1: number; y1: number; x2: number; y2: number; label?: string }) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        className="stroke-zinc-400 dark:stroke-zinc-500"
        strokeWidth={1.5}
        markerEnd="url(#hld-arrow)"
      />
      {label && (
        <T x={mx} y={my - 5} size={10} tone="muted">
          {label}
        </T>
      )}
    </g>
  );
}

function Frame({ children, caption }: { children: ReactNode; caption: string }) {
  return (
    <figure className="my-5 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50/70 dark:border-zinc-800 dark:bg-zinc-900/60">
      <div className="overflow-x-auto px-2 py-3 sm:px-4">{children}</div>
      <figcaption className="border-t border-zinc-200 px-4 py-2.5 text-[13px] leading-5 text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
        {caption}
      </figcaption>
    </figure>
  );
}

function ScaleEvolutionSvg() {
  return (
    <svg viewBox="0 0 760 240" className="h-auto w-full min-w-[660px]" role="img" aria-label="Progressive scaling from single server to distributed architecture">
      <defs>
        <marker id="hld-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" className="fill-zinc-400 dark:fill-zinc-500" />
        </marker>
      </defs>

      <Box x={14} y={88} w={74} h={58} tone="stone" />
      <T x={51} y={113} bold>Client</T>
      <T x={51} y={130} size={10} tone="muted">Web / App</T>

      <Box x={128} y={24} w={92} h={46} tone="sky" />
      <T x={174} y={45} bold tone="sky">CDN / DNS</T>
      <T x={174} y={60} size={10} tone="sky">Static + Edge</T>

      <Box x={128} y={92} w={92} h={52} tone="orange" />
      <T x={174} y={114} bold tone="orange">L7 LB + RL</T>
      <T x={174} y={131} size={10} tone="orange">TLS + Rate Limit</T>

      <Box x={262} y={76} w={118} h={84} tone="indigo" />
      <T x={321} y={102} bold tone="indigo">Stateless APIs</T>
      <T x={321} y={120} size={10} tone="indigo">Auto-scaled Pods</T>
      <T x={321} y={138} size={10} tone="muted">Go / FastAPI</T>

      <Box x={428} y={18} w={128} h={56} tone="rose" />
      <T x={492} y={42} bold tone="rose">Redis Cluster</T>
      <T x={492} y={58} size={10} tone="rose">Cache + Sessions + RL</T>

      <Box x={428} y={92} w={128} h={64} tone="emerald" />
      <T x={492} y={116} bold tone="emerald">PostgreSQL</T>
      <T x={492} y={134} size={10} tone="emerald">Primary + Read Replicas</T>

      <Box x={428} y={174} w={128} h={48} tone="stone" dashed />
      <T x={492} y={196} bold>Kafka + Outbox</T>
      <T x={492} y={211} size={10} tone="muted">Async Event Bus</T>

      <Box x={604} y={92} w={140} h={56} tone="sky" />
      <T x={674} y={115} bold tone="sky">S3 + Search / OLAP</T>
      <T x={674} y={132} size={10} tone="sky">Media + Derived Index</T>

      <Box x={604} y={172} w={140} h={50} tone="orange" />
      <T x={674} y={194} bold tone="orange">Async Workers</T>
      <T x={674} y={209} size={10} tone="orange">Fanout / Email / Retry</T>

      <Arrow x1={88} y1={105} x2={128} y2={52} />
      <Arrow x1={88} y1={118} x2={128} y2={118} />
      <Arrow x1={220} y1={118} x2={262} y2={118} />
      <Arrow x1={380} y1={95} x2={428} y2={48} label="hit?" />
      <Arrow x1={380} y1={118} x2={428} y2={124} label="ACID" />
      <Arrow x1={380} y1={142} x2={428} y2={196} label="async" />
      <Arrow x1={556} y1={124} x2={604} y2={120} />
      <Arrow x1={556} y1={198} x2={604} y2={198} />
    </svg>
  );
}

function ConsistentRingSvg() {
  return (
    <svg viewBox="0 0 720 210" className="h-auto w-full min-w-[620px]" role="img" aria-label="Consistent hashing ring with virtual nodes">
      <circle cx={190} cy={106} r={76} fill="none" className="stroke-zinc-300 dark:stroke-zinc-600" strokeWidth={2} />
      <T x={190} y={102} bold>0 .. 2^32 - 1</T>
      <T x={190} y={118} size={10} tone="muted">Hash Ring</T>

      <circle cx={190} cy={30} r={9} className="fill-sky-500" />
      <T x={190} y={16} size={10} bold tone="sky">A#1</T>
      <circle cx={266} cy={106} r={9} className="fill-emerald-500" />
      <T x={294} y={110} size={10} bold tone="emerald">B#1</T>
      <circle cx={190} cy={182} r={9} className="fill-orange-500" />
      <T x={190} y={200} size={10} bold tone="orange">C#1</T>
      <circle cx={114} cy={106} r={9} className="fill-sky-500" />
      <T x={86} y={110} size={10} bold tone="sky">A#2</T>
      <circle cx={244} cy={52} r={6} className="fill-rose-500" />
      <T x={274} y={48} size={10} bold tone="rose">Key k</T>

      <Box x={360} y={26} w={338} h={158} tone="stone" />
      <T x={529} y={50} bold>Why Virtual Nodes (100–200/server) Matter</T>
      <T x={378} y={76} anchor="start" size={11} tone="muted">1. Modulo hashing (hash(k) % N) moves ~90% keys on resize.</T>
      <T x={378} y={98} anchor="start" size={11} tone="muted">2. Ring moves only K / N keys (walk clockwise to next vnode).</T>
      <T x={378} y={120} anchor="start" size={11} tone="muted">3. Vnodes eliminate hot key imbalance when N is small.</T>
      <T x={378} y={142} anchor="start" size={11} tone="muted">4. Weighted vnodes scale heterogeneous hardware smoothly.</T>
      <T x={378} y={166} anchor="start" size={10.5} tone="rose">Note: hot single key still needs L1 cache or key#0..k splitting.</T>
    </svg>
  );
}

function CacheGuardsSvg() {
  return (
    <svg viewBox="0 0 740 190" className="h-auto w-full min-w-[640px]" role="img" aria-label="4 cache failure modes and guards">
      <Box x={16} y={24} w={165} h={142} tone="rose" />
      <T x={98} y={48} bold tone="rose">1. Stampede</T>
      <T x={98} y={68} size={10.5} tone="muted">1 hot key expires;</T>
      <T x={98} y={84} size={10.5} tone="muted">5k misses hit DB</T>
      <Box x={30} y={104} w={137} h={46} tone="stone" />
      <T x={98} y={124} size={10.5} bold>singleflight +</T>
      <T x={98} y={139} size={10.5} tone="emerald">probabilistic refresh</T>

      <Box x={198} y={24} w={165} h={142} tone="orange" />
      <T x={280} y={48} bold tone="orange">2. Penetration</T>
      <T x={280} y={68} size={10.5} tone="muted">Missing IDs miss</T>
      <T x={280} y={84} size={10.5} tone="muted">cache every request</T>
      <Box x={212} y={104} w={137} h={46} tone="stone" />
      <T x={280} y={124} size={10.5} bold>Bloom Filter +</T>
      <T x={280} y={139} size={10.5} tone="emerald">cache NULL (60s)</T>

      <Box x={380} y={24} w={165} h={142} tone="sky" />
      <T x={462} y={48} bold tone="sky">3. Avalanche</T>
      <T x={462} y={68} size={10.5} tone="muted">Batch TTLs expire</T>
      <T x={462} y={84} size={10.5} tone="muted">at exact same sec</T>
      <Box x={394} y={104} w={137} h={46} tone="stone" />
      <T x={462} y={124} size={10.5} bold>Random Jitter TTL</T>
      <T x={462} y={139} size={10.5} tone="emerald">+ circuit breaker</T>

      <Box x={562} y={24} w={162} h={142} tone="indigo" />
      <T x={643} y={48} bold tone="indigo">4. Hot Key</T>
      <T x={643} y={68} size={10.5} tone="muted">1 celebrity key melts</T>
      <T x={643} y={84} size={10.5} tone="muted">one Redis shard</T>
      <Box x={576} y={104} w={134} h={46} tone="stone" />
      <T x={643} y={124} size={10.5} bold>Local L1 Cache (2s)</T>
      <T x={643} y={139} size={10.5} tone="emerald">+ key#0..N salting</T>
    </svg>
  );
}

function HybridFanoutSvg() {
  return (
    <svg viewBox="0 0 740 190" className="h-auto w-full min-w-[640px]" role="img" aria-label="Hybrid Push and Pull News Feed Fanout">
      <defs>
        <marker id="hld-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" className="fill-zinc-400 dark:fill-zinc-500" />
        </marker>
      </defs>
      <Box x={20} y={66} w={110} h={56} tone="orange" />
      <T x={75} y={90} bold tone="orange">New Post</T>
      <T x={75} y={107} size={10} tone="muted">DB + S3 CDN</T>

      <Box x={180} y={22} w={196} h={64} tone="emerald" />
      <T x={278} y={44} bold tone="emerald">Normal (&lt;10k followers)</T>
      <T x={278} y={62} size={10.5} tone="emerald">Push via Kafka -&gt; Redis Feeds</T>

      <Box x={180} y={108} w={196} h={64} tone="rose" />
      <T x={278} y={130} bold tone="rose">Celebrity (&gt;=10k followers)</T>
      <T x={278} y={148} size={10.5} tone="rose">Skip push! Store Author Cache</T>

      <Box x={440} y={56} w={132} h={78} tone="indigo" />
      <T x={506} y={84} bold tone="indigo">Feed Read API</T>
      <T x={506} y={102} size={10} tone="indigo">K-way Merge +</T>
      <T x={506} y={117} size={10} tone="indigo">Hydrate Posts</T>

      <Box x={614} y={66} w={106} h={56} tone="sky" />
      <T x={667} y={91} bold tone="sky">Timeline</T>
      <T x={667} y={107} size={10} tone="muted">Cursor Page</T>

      <Arrow x1={130} y1={84} x2={180} y2={56} />
      <Arrow x1={130} y1={106} x2={180} y2={138} />
      <Arrow x1={376} y1={56} x2={440} y2={82} />
      <Arrow x1={376} y1={138} x2={440} y2={108} />
      <Arrow x1={572} y1={94} x2={614} y2={94} />
    </svg>
  );
}

function ChatGatewaySvg() {
  return (
    <svg viewBox="0 0 740 190" className="h-auto w-full min-w-[640px]" role="img" aria-label="WebSocket chat gateway and cross-server message routing">
      <defs>
        <marker id="hld-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" className="fill-zinc-400 dark:fill-zinc-500" />
        </marker>
      </defs>
      <Box x={16} y={30} w={86} h={50} tone="stone" />
      <T x={59} y={53} bold>User A</T>
      <T x={59} y={68} size={10} tone="muted">WebSocket</T>

      <Box x={16} y={114} w={86} h={50} tone="stone" />
      <T x={59} y={137} bold>User B</T>
      <T x={59} y={152} size={10} tone="muted">Offline / WS</T>

      <Box x={144} y={24} w={132} h={62} tone="sky" />
      <T x={210} y={49} bold tone="sky">WS Gateway 1</T>
      <T x={210} y={66} size={10} tone="muted">Stateful TCP Conn</T>

      <Box x={144} y={108} w={132} h={62} tone="sky" />
      <T x={210} y={133} bold tone="sky">WS Gateway 2</T>
      <T x={210} y={150} size={10} tone="muted">Stateful TCP Conn</T>

      <Box x={338} y={22} w={162} h={62} tone="rose" />
      <T x={419} y={46} bold tone="rose">Redis Presence</T>
      <T x={419} y={63} size={10} tone="rose">user_id -&gt; gw_host</T>

      <Box x={338} y={108} w={162} h={62} tone="emerald" />
      <T x={419} y={132} bold tone="emerald">Message Store</T>
      <T x={419} y={149} size={10} tone="emerald">Snowflake ID Ordering</T>

      <Box x={556} y={66} w={164} h={62} tone="orange" />
      <T x={638} y={90} bold tone="orange">APNs / FCM Push</T>
      <T x={638} y={107} size={10} tone="orange">If User B Offline</T>

      <Arrow x1={102} y1={55} x2={144} y2={55} />
      <Arrow x1={144} y1={139} x2={102} y2={139} />
      <Arrow x1={276} y1={53} x2={338} y2={53} label="lookup" />
      <Arrow x1={276} y1={72} x2={338} y2={132} label="persist" />
      <Arrow x1={338} y1={72} x2={276} y2={128} label="route" />
      <Arrow x1={500} y1={130} x2={556} y2={102} />
    </svg>
  );
}

function OutboxPaymentSvg() {
  return (
    <svg viewBox="0 0 740 190" className="h-auto w-full min-w-[640px]" role="img" aria-label="Idempotent checkout with Transactional Outbox and double-entry ledger">
      <defs>
        <marker id="hld-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" className="fill-zinc-400 dark:fill-zinc-500" />
        </marker>
      </defs>
      <Box x={14} y={68} w={104} h={56} tone="stone" />
      <T x={66} y={91} bold>Client</T>
      <T x={66} y={107} size={10} tone="muted">Idempotency-Key</T>

      <Box x={156} y={32} w={184} h={124} tone="emerald" />
      <T x={248} y={54} bold tone="emerald">Single PostgreSQL TX</T>
      <Box x={170} y={68} w={156} h={34} tone="stone" />
      <T x={248} y={89} size={11}>Orders + Ledger Entries</T>
      <Box x={170} y={110} w={156} h={34} tone="stone" />
      <T x={248} y={131} size={11}>Outbox Events Table</T>

      <Box x={392} y={68} w={132} h={56} tone="orange" />
      <T x={458} y={91} bold tone="orange">CDC / Relay</T>
      <T x={458} y={107} size={10} tone="orange">Kafka At-Least-Once</T>

      <Box x={574} y={32} w={146} h={54} tone="sky" />
      <T x={647} y={54} bold tone="sky">Payment Worker</T>
      <T x={647} y={70} size={10} tone="sky">Stripe / PSP Charge</T>

      <Box x={574} y={104} w={146} h={54} tone="indigo" />
      <T x={647} y={126} bold tone="indigo">Webhook Sync</T>
      <T x={647} y={142} size={10} tone="indigo">Dedup processed_events</T>

      <Arrow x1={118} y1={96} x2={156} y2={96} />
      <Arrow x1={340} y1={126} x2={392} y2={98} />
      <Arrow x1={524} y1={84} x2={574} y2={62} />
      <Arrow x1={574} y1={132} x2={340} y2={88} label="settle" />
    </svg>
  );
}

function TicketmasterHoldSvg() {
  return (
    <svg viewBox="0 0 740 180" className="h-auto w-full min-w-[640px]" role="img" aria-label="Ticketmaster virtual waiting room and Redis seat reservation with Postgres commit">
      <defs>
        <marker id="hld-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" className="fill-zinc-400 dark:fill-zinc-500" />
        </marker>
      </defs>
      <Box x={16} y={60} w={144} h={60} tone="orange" />
      <T x={88} y={84} bold tone="orange">Waiting Queue</T>
      <T x={88} y={102} size={10} tone="orange">Rate-paced entry</T>

      <Box x={208} y={60} w={156} h={60} tone="rose" />
      <T x={286} y={84} bold tone="rose">Redis Seat Hold</T>
      <T x={286} y={102} size={10} tone="rose">SET NX EX 600 (10m)</T>

      <Box x={412} y={60} w={156} h={60} tone="emerald" />
      <T x={490} y={84} bold tone="emerald">Checkout + PSP</T>
      <T x={490} y={102} size={10} tone="emerald">Idempotent Payment</T>

      <Box x={612} y={60} w={112} h={60} tone="sky" />
      <T x={668} y={84} bold tone="sky">Postgres</T>
      <T x={668} y={102} size={10} tone="sky">Final Commit</T>

      <Arrow x1={160} y1={90} x2={208} y2={90} />
      <Arrow x1={364} y1={90} x2={412} y2={90} />
      <Arrow x1={568} y1={90} x2={612} y2={90} />
    </svg>
  );
}

function SpatialGridSvg() {
  return (
    <svg viewBox="0 0 740 180" className="h-auto w-full min-w-[640px]" role="img" aria-label="Geohash / H3 Spatial Grid for Proximity and Ride Dispatch">
      <defs>
        <marker id="hld-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" className="fill-zinc-400 dark:fill-zinc-500" />
        </marker>
      </defs>
      <Box x={18} y={24} w={150} h={132} tone="sky" />
      <T x={93} y={48} bold tone="sky">9 Neighbor Cells</T>
      <T x={93} y={72} size={10.5} isMono>geohash / H3</T>
      <T x={93} y={96} size={10} tone="muted">Center + 8 adjacent</T>
      <T x={93} y={114} size={10} tone="muted">avoids boundary edge</T>
      <T x={93} y={132} size={10} tone="muted">miss bugs</T>

      <Box x={224} y={56} w={180} h={66} tone="rose" />
      <T x={314} y={81} bold tone="rose">Redis Spatial Index</T>
      <T x={314} y={99} size={10} tone="rose">Driver ping TTL 15s (GEO)</T>

      <Box x={460} y={56} w={258} h={66} tone="emerald" />
      <T x={589} y={81} bold tone="emerald">Postgres + PostGIS / Dispatch</T>
      <T x={589} y={99} size={10} tone="emerald">Durable businesses + Atomic Offer</T>

      <Arrow x1={168} y1={89} x2={224} y2={89} />
      <Arrow x1={404} y1={89} x2={460} y2={89} />
    </svg>
  );
}

function VideoDagSvg() {
  return (
    <svg viewBox="0 0 740 180" className="h-auto w-full min-w-[640px]" role="img" aria-label="Video upload to DAG chunking, transcoding workers, and HLS CDN">
      <defs>
        <marker id="hld-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" className="fill-zinc-400 dark:fill-zinc-500" />
        </marker>
      </defs>
      <Box x={16} y={60} w={144} h={60} tone="stone" />
      <T x={88} y={84} bold>Pre-Signed S3</T>
      <T x={88} y={102} size={10} tone="muted">Chunked upload</T>

      <Box x={208} y={60} w={156} h={60} tone="orange" />
      <T x={286} y={84} bold tone="orange">GOP Splitter DAG</T>
      <T x={286} y={102} size={10} tone="orange">4s video segments</T>

      <Box x={412} y={60} w={156} h={60} tone="indigo" />
      <T x={490} y={84} bold tone="indigo">GPU Workers</T>
      <T x={490} y={102} size={10} tone="indigo">1080p/720p/360p HLS</T>

      <Box x={612} y={60} w={112} h={60} tone="sky" />
      <T x={668} y={84} bold tone="sky">Edge CDN</T>
      <T x={668} y={102} size={10} tone="sky">Adaptive Bitrate</T>

      <Arrow x1={160} y1={90} x2={208} y2={90} />
      <Arrow x1={364} y1={90} x2={412} y2={90} />
      <Arrow x1={568} y1={90} x2={612} y2={90} />
    </svg>
  );
}

function JobSchedulerSvg() {
  return (
    <svg viewBox="0 0 740 180" className="h-auto w-full min-w-[640px]" role="img" aria-label="Distributed job scheduler with partitioned timing buckets and SKIP LOCKED">
      <defs>
        <marker id="hld-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" className="fill-zinc-400 dark:fill-zinc-500" />
        </marker>
      </defs>
      <Box x={16} y={60} w={152} h={60} tone="emerald" />
      <T x={92} y={84} bold tone="emerald">Postgres Jobs DB</T>
      <T x={92} y={102} size={10} tone="emerald">Partitioned by run_at</T>

      <Box x={216} y={60} w={162} h={60} tone="orange" />
      <T x={297} y={84} bold tone="orange">Timing Poller</T>
      <T x={297} y={102} size={10} tone="orange">SKIP LOCKED / Kafka</T>

      <Box x={426} y={60} w={150} h={60} tone="indigo" />
      <T x={501} y={84} bold tone="indigo">Worker Fleet</T>
      <T x={501} y={102} size={10} tone="indigo">Heartbeat + Lease TTL</T>

      <Box x={622} y={60} w={102} h={60} tone="rose" />
      <T x={673} y={84} bold tone="rose">DLQ</T>
      <T x={673} y={102} size={10} tone="rose">Max Retries</T>

      <Arrow x1={168} y1={90} x2={216} y2={90} />
      <Arrow x1={378} y1={90} x2={426} y2={90} />
      <Arrow x1={576} y1={90} x2={622} y2={90} />
    </svg>
  );
}

const renderers: Record<HldFigureId, () => ReactNode> = {
  "scale-evolution": ScaleEvolutionSvg,
  "consistent-ring": ConsistentRingSvg,
  "cache-guards": CacheGuardsSvg,
  "hybrid-fanout": HybridFanoutSvg,
  "chat-gateway": ChatGatewaySvg,
  "outbox-payment": OutboxPaymentSvg,
  "ticketmaster-hold": TicketmasterHoldSvg,
  "spatial-grid": SpatialGridSvg,
  "video-dag": VideoDagSvg,
  "job-scheduler": JobSchedulerSvg,
};

export function HldFigure({ id, caption }: { id: HldFigureId; caption: string }) {
  const Chart = renderers[id];
  return (
    <Frame caption={caption}>
      <Chart />
    </Frame>
  );
}
