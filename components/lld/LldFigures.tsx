import type { ReactNode } from "react";
import type { FigureId } from "@/lib/lld/types";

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
  tone?: "text" | "muted" | "amber" | "emerald" | "sky" | "rose";
}) {
  const fill = {
    text: "fill-zinc-800 dark:fill-zinc-100",
    muted: "fill-stone-500 dark:fill-zinc-400",
    amber: "fill-amber-900 dark:fill-amber-200",
    emerald: "fill-emerald-800 dark:fill-emerald-200",
    sky: "fill-sky-800 dark:fill-sky-200",
    rose: "fill-rose-800 dark:fill-rose-200",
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
  tone = "stone",
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  tone?: "stone" | "amber" | "emerald" | "sky" | "rose";
}) {
  const cls = {
    stone: "fill-white stroke-stone-300 dark:fill-zinc-950 dark:stroke-zinc-600",
    amber: "fill-amber-50 stroke-amber-400 dark:fill-amber-950/50 dark:stroke-amber-500",
    emerald: "fill-emerald-50 stroke-emerald-400 dark:fill-emerald-950/50 dark:stroke-emerald-500",
    sky: "fill-sky-50 stroke-sky-400 dark:fill-sky-950/50 dark:stroke-sky-500",
    rose: "fill-rose-50 stroke-rose-400 dark:fill-rose-950/50 dark:stroke-rose-500",
  }[tone];
  return <rect x={x} y={y} width={w} height={h} rx={8} className={cls} strokeWidth={1.5} />;
}

function Frame({ children, caption }: { children: ReactNode; caption: string }) {
  return (
    <figure className="my-5 overflow-hidden rounded-xl border border-stone-200 bg-stone-50/70 dark:border-zinc-800 dark:bg-zinc-900/60">
      <div className="overflow-x-auto px-2 py-3 sm:px-4">{children}</div>
      <figcaption className="border-t border-stone-200 px-4 py-2.5 text-[13px] leading-5 text-stone-500 dark:border-zinc-800 dark:text-zinc-400">
        {caption}
      </figcaption>
    </figure>
  );
}

function Composition() {
  return (
    <svg viewBox="0 0 720 190" className="h-auto w-full min-w-[640px]" role="img" aria-label="Inheritance hierarchy explosion versus composition">
      <Panel x={20} y={22} w={320} h={144} tone="rose" />
      <T x={180} y={48} anchor="middle" bold tone="rose">
        Inheritance: 2 x 2 = 4+ subclasses
      </T>
      <T x={180} y={78} anchor="middle" size={12} tone="rose">
        HourlyCarLot, FlatCarLot
      </T>
      <T x={180} y={102} anchor="middle" size={12} tone="rose">
        HourlyEvLot, FlatEvLot ...
      </T>
      <T x={180} y={136} anchor="middle" size={11} tone="muted">
        Every new axis multiplies classes
      </T>
      <Panel x={380} y={22} w={320} h={144} tone="emerald" />
      <T x={540} y={48} anchor="middle" bold tone="emerald">
        Composition: Lot delegates behavior
      </T>
      <Panel x={404} y={66} w={128} h={52} tone="stone" />
      <T x={468} y={96} anchor="middle" size={12} bold>
        ParkingLot
      </T>
      <Panel x={560} y={62} w={122} h={30} tone="amber" />
      <T x={621} y={81} anchor="middle" size={11} bold tone="amber">
        FeeStrategy
      </T>
      <Panel x={560} y={100} w={122} h={30} tone="sky" />
      <T x={621} y={119} anchor="middle" size={11} bold tone="sky">
        SpotStrategy
      </T>
      <path d="M532 82 L560 77 M532 104 L560 115" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth={1.5} />
      <T x={540} y={150} anchor="middle" size={11} tone="muted">
        Add a new fee or strategy independently
      </T>
    </svg>
  );
}

function StrategyDispatch() {
  return (
    <svg viewBox="0 0 720 186" className="h-auto w-full min-w-[640px]" role="img" aria-label="Checkout depends on a Protocol while concrete gateways stay isolated">
      <Panel x={24} y={46} w={184} h={92} tone="amber" />
      <T x={116} y={78} anchor="middle" bold tone="amber">
        Checkout (policy)
      </T>
      <T x={116} y={102} anchor="middle" size={11} tone="amber">
        calls gateway.charge()
      </T>
      <T x={116} y={120} anchor="middle" size={11} tone="muted">
        never imports Stripe
      </T>
      <path d="M208 92 L268 92" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth={1.5} />
      <Panel x={268} y={46} w={172} h={92} tone="stone" />
      <T x={354} y={78} anchor="middle" bold>
        PaymentGateway
      </T>
      <T x={354} y={102} anchor="middle" size={11} tone="muted">
        Protocol / ABC
      </T>
      <T x={354} y={120} anchor="middle" size={11} tone="muted">
        charge(cents) → Receipt
      </T>
      <path d="M440 76 L496 46 M440 92 L496 92 M440 108 L496 138" className="stroke-stone-400" fill="none" strokeWidth={1.5} />
      <Panel x={496} y={24} w={196} h={38} tone="emerald" />
      <T x={594} y={48} anchor="middle" size={12} bold tone="emerald">
        StripeAdapter (prod)
      </T>
      <Panel x={496} y={73} w={196} h={38} tone="sky" />
      <T x={594} y={97} anchor="middle" size={12} bold tone="sky">
        RazorpayAdapter (prod)
      </T>
      <Panel x={496} y={122} w={196} h={38} tone="amber" />
      <T x={594} y={146} anchor="middle" size={12} bold tone="amber">
        FakeGateway (tests)
      </T>
    </svg>
  );
}

function StateMachine() {
  const nodes = [
    { x: 24, label: "IDLE", sub: "insert_coin →", tone: "stone" as const },
    { x: 200, label: "HAS_MONEY", sub: "select_item →", tone: "amber" as const },
    { x: 376, label: "DISPENSING", sub: "dispense →", tone: "emerald" as const },
    { x: 552, label: "SOLD_OUT", sub: "restock → IDLE", tone: "rose" as const },
  ];
  return (
    <svg viewBox="0 0 720 164" className="h-auto w-full min-w-[640px]" role="img" aria-label="State pattern transitions for a vending machine">
      {nodes.map((n, i) => (
        <g key={n.label}>
          <Panel x={n.x} y={32} w={144} h={84} tone={n.tone} />
          <T x={n.x + 72} y={66} anchor="middle" bold tone={n.tone === "stone" ? "text" : n.tone}>
            {n.label}
          </T>
          <T x={n.x + 72} y={92} anchor="middle" size={11} tone="muted">
            {n.sub}
          </T>
          {i < 2 ? <path d={`M${n.x + 144} 74 L${n.x + 176} 74`} className="stroke-stone-400" strokeWidth={1.5} /> : null}
        </g>
      ))}
      <T x={360} y={144} anchor="middle" size={11} tone="muted">
        Illegal transitions (e.g., dispense while IDLE) raise immediately inside the current state object.
      </T>
    </svg>
  );
}

function StripedLocks() {
  return (
    <svg viewBox="0 0 720 184" className="h-auto w-full min-w-[640px]" role="img" aria-label="Global lock blocks unrelated keys while striped locks parallelize across buckets">
      <Panel x={20} y={24} w={310} h={136} tone="rose" />
      <T x={175} y={50} anchor="middle" bold tone="rose">
        Global Lock (coarse)
      </T>
      <T x={175} y={82} anchor="middle" size={12} tone="rose">
        user_1 and user_2 serialize
      </T>
      <T x={175} y={104} anchor="middle" size={12} tone="rose">
        on one shared mutex
      </T>
      <T x={175} y={134} anchor="middle" size={11} tone="muted">
        Simple, safe for low contention
      </T>
      <Panel x={360} y={24} w={340} h={136} tone="emerald" />
      <T x={530} y={50} anchor="middle" bold tone="emerald">
        Lock Striping (hash(key) % N)
      </T>
      {[0, 1, 2, 3].map((b) => (
        <g key={b}>
          <Panel x={380 + b * 76} y={68} w={68} h={52} tone="stone" />
          <T x={414 + b * 76} y={98} anchor="middle" size={11} bold>
            {`lock[${b}]`}
          </T>
        </g>
      ))}
      <T x={530} y={144} anchor="middle" size={11} tone="muted">
        Bounded memory, parallel across disjoint keys
      </T>
    </svg>
  );
}

function RateLimiters() {
  return (
    <svg viewBox="0 0 720 184" className="h-auto w-full min-w-[640px]" role="img" aria-label="Token bucket burst smoothing versus sliding window counter">
      <Panel x={20} y={24} w={325} h={136} tone="amber" />
      <T x={182} y={50} anchor="middle" bold tone="amber">
        Token Bucket
      </T>
      <T x={182} y={80} anchor="middle" size={12} tone="amber">
        Refills at rate r, capped at burst B
      </T>
      <T x={182} y={104} anchor="middle" size={12} tone="amber">
        O(1) state: (tokens, last_ts)
      </T>
      <T x={182} y={134} anchor="middle" size={11} tone="muted">
        Allows controlled bursts; cheap in Redis/RAM
      </T>
      <Panel x={375} y={24} w={325} h={136} tone="sky" />
      <T x={537} y={50} anchor="middle" bold tone="sky">
        Sliding Window Counter
      </T>
      <T x={537} y={80} anchor="middle" size={12} tone="sky">
        prev_count * overlap + curr_count
      </T>
      <T x={537} y={104} anchor="middle" size={12} tone="sky">
        O(1) state: 2 counters + window_start
      </T>
      <T x={537} y={134} anchor="middle" size={11} tone="muted">
        Avoids fixed-window 2x boundary spikes
      </T>
    </svg>
  );
}

function PubSub() {
  return (
    <svg viewBox="0 0 720 188" className="h-auto w-full min-w-[640px]" role="img" aria-label="Pub/Sub topic partitions and independent consumer group offsets">
      <Panel x={20} y={54} w={132} h={76} tone="amber" />
      <T x={86} y={88} anchor="middle" bold tone="amber">
        Producer
      </T>
      <T x={86} y={110} anchor="middle" size={11} tone="amber">
        publish(key, msg)
      </T>
      <path d="M152 92 L204 58 M152 92 L204 126" className="stroke-stone-400" fill="none" strokeWidth={1.5} />
      <Panel x={204} y={26} w={224} h={58} tone="stone" />
      <T x={316} y={50} anchor="middle" size={12} bold>
        Partition 0: [0] [1] [2]
      </T>
      <T x={316} y={70} anchor="middle" size={11} tone="muted">
        ordered per partition key
      </T>
      <Panel x={204} y={98} w={224} h={58} tone="stone" />
      <T x={316} y={122} anchor="middle" size={12} bold>
        Partition 1: [0] [1]
      </T>
      <T x={316} y={142} anchor="middle" size={11} tone="muted">
        append-only log
      </T>
      <path d="M428 55 L484 55 M428 127 L484 127" className="stroke-emerald-500" fill="none" strokeWidth={1.5} />
      <Panel x={484} y={26} w={216} h={58} tone="emerald" />
      <T x={592} y={50} anchor="middle" size={12} bold tone="emerald">
        Group: Billing (offset=2)
      </T>
      <T x={592} y={70} anchor="middle" size={11} tone="emerald">
        independent cursor + ack
      </T>
      <Panel x={484} y={98} w={216} h={58} tone="sky" />
      <T x={592} y={122} anchor="middle" size={12} bold tone="sky">
        Group: Analytics (offset=1)
      </T>
      <T x={592} y={142} anchor="middle" size={11} tone="sky">
        reads same log independently
      </T>
    </svg>
  );
}

const DRAW: Record<FigureId, () => ReactNode> = {
  composition: Composition,
  strategy: StrategyDispatch,
  state: StateMachine,
  striped_locks: StripedLocks,
  rate_limiters: RateLimiters,
  pubsub: PubSub,
};

export function LldFigure({ id, caption }: { id: FigureId; caption: string }) {
  const Draw = DRAW[id];
  return (
    <Frame caption={caption}>
      <Draw />
    </Frame>
  );
}
