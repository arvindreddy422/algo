import type { ReactNode } from "react";

const sans = "ui-sans-serif, system-ui, sans-serif";
const mono = "ui-monospace, SFMono-Regular, Menlo, monospace";

export type DsaDiagramId =
  | "stdlib-memory"
  | "sliding-prefix"
  | "monotonic-trace"
  | "binary-search-invariant"
  | "graphs-dsu"
  | "dp-knapsack-lis"
  | "bit-segtree";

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
  tone?: "text" | "muted" | "indigo" | "emerald" | "sky" | "amber" | "rose";
  isMono?: boolean;
}) {
  const fill = {
    text: "fill-zinc-800 dark:fill-zinc-100",
    muted: "fill-zinc-500 dark:fill-zinc-400",
    indigo: "fill-indigo-800 dark:fill-indigo-200",
    emerald: "fill-emerald-800 dark:fill-emerald-200",
    sky: "fill-sky-800 dark:fill-sky-200",
    amber: "fill-amber-900 dark:fill-amber-200",
    rose: "fill-rose-800 dark:fill-rose-200",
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
  tone?: "stone" | "indigo" | "emerald" | "sky" | "amber" | "rose";
}) {
  const cls = {
    stone: "fill-white stroke-zinc-300 dark:fill-zinc-950 dark:stroke-zinc-600",
    indigo: "fill-indigo-50 stroke-indigo-400 dark:fill-indigo-950/50 dark:stroke-indigo-500",
    emerald: "fill-emerald-50 stroke-emerald-400 dark:fill-emerald-950/50 dark:stroke-emerald-500",
    sky: "fill-sky-50 stroke-sky-400 dark:fill-sky-950/50 dark:stroke-sky-500",
    amber: "fill-amber-50 stroke-amber-400 dark:fill-amber-950/50 dark:stroke-amber-500",
    rose: "fill-rose-50 stroke-rose-400 dark:fill-rose-950/50 dark:stroke-rose-500",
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

function StdlibMemorySvg() {
  return (
    <svg viewBox="0 0 780 155" className="h-auto w-full min-w-[640px]" role="img" aria-label="Python 3 deque vs list vs dict vs heapq memory and speed">
      <Box x={12} y={14} w={180} h={126} tone="sky" />
      <T x={102} y={36} bold tone="sky">deque (Doubly Linked)</T>
      <T x={102} y={56} size={10} isMono>appendleft &lt;- [0|1|2] -&gt; append</T>
      <T x={102} y={76} size={10.5} tone="emerald">O(1) BOTH ends</T>
      <T x={102} y={95} size={10} tone="muted">list.pop(0) shifts N items</T>
      <T x={102} y={111} size={10} tone="rose">= O(N) TLE on BFS!</T>
      <T x={102} y={128} size={9.5} tone="muted">Methods: popleft, rotate, maxlen</T>

      <Box x={204} y={14} w={180} h={126} tone="emerald" />
      <T x={294} y={36} bold tone="emerald">Counter (Freq Map)</T>
      <T x={294} y={56} size={10} isMono>Counter(&quot;abracadabra&quot;)</T>
      <T x={294} y={76} size={10.5} tone="emerald">c.most_common(2)</T>
      <T x={294} y={95} size={10} isMono>-&gt; [(&apos;a&apos;,5), (&apos;b&apos;,2)]</T>
      <T x={294} y={112} size={10} tone="muted">c[&apos;missing&apos;] -&gt; 0 (no KeyError)</T>
      <T x={294} y={128} size={9.5} tone="muted">c1 &lt;= c2 checks multiset subset</T>

      <Box x={396} y={14} w={184} h={126} tone="amber" />
      <T x={488} y={36} bold tone="amber">defaultdict vs list[[]]</T>
      <T x={488} y={56} size={10} isMono>adj = defaultdict(list)</T>
      <T x={488} y={76} size={10} tone="muted">Best when keys are strings</T>
      <T x={488} y={92} size={10} tone="muted">(&quot;JFK&quot;) or sparse IDs.</T>
      <T x={488} y={112} size={10} isMono>[[] for _ in range(n)]</T>
      <T x={488} y={128} size={9.5} tone="emerald">Faster for dense 0..n-1 nodes</T>

      <Box x={592} y={14} w={176} h={126} tone="indigo" />
      <T x={680} y={36} bold tone="indigo">Python 3.7+ dict FIFO</T>
      <T x={680} y={56} size={10} tone="muted">Remembers insert order!</T>
      <T x={680} y={76} size={10} isMono>k = next(iter(d))</T>
      <T x={680} y={94} size={10} tone="emerald">Gets oldest key in O(1)</T>
      <T x={680} y={112} size={10} isMono>OrderedDict.move_to_end</T>
      <T x={680} y={128} size={9.5} tone="muted">O(1) LRU cache order update</T>
    </svg>
  );
}

function SlidingPrefixSvg() {
  return (
    <svg viewBox="0 0 760 135" className="h-auto w-full min-w-[640px]" role="img" aria-label="Sliding window vs prefix sum hashmap vs difference array">
      <Box x={12} y={14} w={236} h={106} tone="sky" />
      <T x={130} y={36} bold tone="sky">Variable Sliding Window</T>
      <T x={130} y={56} size={10} isMono>[ L ... valid window ... R ]</T>
      <T x={130} y={76} size={10} tone="muted">Only when shrinking L restores</T>
      <T x={130} y={92} size={10} tone="muted">validity (non-negative values!).</T>
      <T x={130} y={108} size={10} tone="emerald">exact(K) = atMost(K) - atMost(K-1)</T>

      <Box x={262} y={14} w={236} h={106} tone="rose" />
      <T x={380} y={36} bold tone="rose">Prefix Sum + HashMap</T>
      <T x={380} y={56} size={10} isMono>seen = &#123;0: 1&#125;; cur += x</T>
      <T x={380} y={76} size={10} tone="muted">REQUIRED if negatives exist!</T>
      <T x={380} y={92} size={10} tone="muted">Subarray sum [l..r] == k means</T>
      <T x={380} y={108} size={10} isMono>prev_prefix == cur - k</T>

      <Box x={512} y={14} w={236} h={106} tone="emerald" />
      <T x={630} y={36} bold tone="emerald">Difference Array (O(1) Add)</T>
      <T x={630} y={56} size={10} isMono>diff[l] += v; diff[r+1] -= v</T>
      <T x={630} y={76} size={10} tone="muted">Apply Q offline range updates</T>
      <T x={630} y={92} size={10} tone="muted">in O(Q), then prefix-sum once</T>
      <T x={630} y={108} size={10} tone="emerald">in O(N) at the end.</T>
    </svg>
  );
}

function MonotonicTraceSvg() {
  return (
    <svg viewBox="0 0 760 130" className="h-auto w-full min-w-[640px]" role="img" aria-label="Monotonic stack index storing and sliding deque trace">
      <Box x={12} y={14} w={362} h={102} tone="amber" />
      <T x={193} y={36} bold tone="amber">Monotonic Stack Rule: Store INDICES</T>
      <T x={193} y={56} size={10} isMono>heights = [2, 1, 5, 6, 2, 3] + [0]</T>
      <T x={193} y={76} size={10} tone="muted">Pop when new bar &lt; bar[st[-1]]:</T>
      <T x={193} y={94} size={10} isMono>width = i - st[-1] - 1 (left bound!)</T>

      <Box x={386} y={14} w={362} h={102} tone="indigo" />
      <T x={567} y={36} bold tone="indigo">Monotonic Deque (Sliding Max O(N))</T>
      <T x={567} y={56} size={10} tone="muted">1. Drop front if dq[0] &lt;= i - k (expired)</T>
      <T x={567} y={74} size={10} tone="muted">2. Pop back while nums[dq[-1]] &lt;= nums[i]</T>
      <T x={567} y={94} size={10} tone="emerald">Front dq[0] is ALWAYS max of [i-k+1 .. i]</T>
    </svg>
  );
}

function BinarySearchSvg() {
  return (
    <svg viewBox="0 0 760 128" className="h-auto w-full min-w-[640px]" role="img" aria-label="First true vs last true binary search invariants">
      <Box x={12} y={14} w={362} h={100} tone="sky" />
      <T x={193} y={36} bold tone="sky">First True: [ F, F, F, T*, T, T ]</T>
      <T x={193} y={56} size={10.5} isMono>mid = (lo + hi) // 2   # rounds DOWN</T>
      <T x={193} y={74} size={10} isMono>if ok(mid): hi = mid   else: lo = mid + 1</T>
      <T x={193} y={94} size={10} tone="muted">Use for min speed / capacity (Koko, Ship)</T>

      <Box x={386} y={14} w={362} h={100} tone="rose" />
      <T x={567} y={36} bold tone="rose">Last True: [ T, T, T*, F, F, F ]</T>
      <T x={567} y={56} size={10.5} isMono>mid = (lo + hi + 1) // 2  # rounds UP!</T>
      <T x={567} y={74} size={10} isMono>if ok(mid): lo = mid   else: hi = mid - 1</T>
      <T x={567} y={94} size={10} tone="rose">Without +1 on mid, lo+1==hi infinite loops!</T>
    </svg>
  );
}

function GraphsDsuSvg() {
  return (
    <svg viewBox="0 0 760 138" className="h-auto w-full min-w-[640px]" role="img" aria-label="Graph shortest path selection: BFS vs 0-1 BFS vs Dijkstra vs Topo vs DSU">
      <Box x={10} y={14} w={178} h={110} tone="sky" />
      <T x={99} y={36} bold tone="sky">BFS (Unweighted)</T>
      <T x={99} y={56} size={10} isMono>deque + mark ON ENQUEUE</T>
      <T x={99} y={76} size={10} tone="muted">Never mark on popleft()!</T>
      <T x={99} y={94} size={10} tone="muted">Multi-source: push all</T>
      <T x={99} y={110} size={10} tone="muted">sources at dist=0 first.</T>

      <Box x={198} y={14} w={178} h={110} tone="emerald" />
      <T x={287} y={36} bold tone="emerald">0-1 BFS (w in 0,1)</T>
      <T x={287} y={56} size={10} isMono>w=0 -&gt; appendleft(v)</T>
      <T x={287} y={74} size={10} isMono>w=1 -&gt; append(v)</T>
      <T x={287} y={94} size={10} tone="emerald">O(V+E) no heap needed!</T>
      <T x={287} y={110} size={9.5} tone="muted">(Free edge vs paid edge)</T>

      <Box x={386} y={14} w={178} h={110} tone="amber" />
      <T x={475} y={36} bold tone="amber">Dijkstra (w &gt;= 0)</T>
      <T x={475} y={56} size={10} isMono>if d &gt; dist[u]: continue</T>
      <T x={475} y={76} size={10} tone="muted">Lazy stale-entry skip</T>
      <T x={475} y={94} size={10} tone="muted">O((V+E) log V) with</T>
      <T x={475} y={110} size={10} tone="rose">NO negative edges!</T>

      <Box x={574} y={14} w={176} h={110} tone="indigo" />
      <T x={662} y={36} bold tone="indigo">DSU &amp; Topo Sort</T>
      <T x={662} y={56} size={10} tone="muted">Kahn: indeg==0 queue</T>
      <T x={662} y={74} size={10} isMono>len(order) &lt; n =&gt; cycle</T>
      <T x={662} y={94} size={10} tone="muted">DSU: iterative halving</T>
      <T x={662} y={110} size={10} tone="emerald">O(alpha(N)) connectivity</T>
    </svg>
  );
}

function DpKnapsackLisSvg() {
  return (
    <svg viewBox="0 0 760 128" className="h-auto w-full min-w-[640px]" role="img" aria-label="0/1 knapsack backward loop vs unbounded forward loop vs O(N log N) LIS">
      <Box x={12} y={14} w={236} h={100} tone="rose" />
      <T x={130} y={36} bold tone="rose">0/1 Knapsack (Once)</T>
      <T x={130} y={56} size={10} isMono>for c in range(cap, w-1, -1):</T>
      <T x={130} y={76} size={10} tone="muted">Iterate capacity BACKWARD</T>
      <T x={130} y={94} size={10} tone="muted">so item cannot reuse itself</T>

      <Box x={262} y={14} w={236} h={100} tone="emerald" />
      <T x={380} y={36} bold tone="emerald">Unbounded (Infinite Coins)</T>
      <T x={380} y={56} size={10} isMono>for c in range(coin, amt+1):</T>
      <T x={380} y={76} size={10} tone="muted">Iterate capacity FORWARD</T>
      <T x={380} y={94} size={10} tone="muted">Outer=coins (Combs) vs amt (Perms)</T>

      <Box x={512} y={14} w={236} h={100} tone="sky" />
      <T x={630} y={36} bold tone="sky">O(N log N) LIS Tails</T>
      <T x={630} y={56} size={10} isMono>idx = bisect_left(tails, x)</T>
      <T x={630} y={76} size={10} tone="muted">tails[i] = smallest tail of len i+1</T>
      <T x={630} y={94} size={10} tone="muted">Note: tails != actual LIS seq!</T>
    </svg>
  );
}

function BitSegtreeSvg() {
  return (
    <svg viewBox="0 0 760 128" className="h-auto w-full min-w-[640px]" role="img" aria-label="Fenwick BIT vs Iterative Segment Tree layout">
      <Box x={12} y={14} w={362} h={100} tone="indigo" />
      <T x={193} y={36} bold tone="indigo">Fenwick BIT (1-Indexed, O(log N))</T>
      <T x={193} y={56} size={10} isMono>Update: while i &lt;= n: bit[i]+=d; i += i &amp; -i</T>
      <T x={193} y={76} size={10} isMono>Prefix: while i &gt; 0:  s+=bit[i];   i -= i &amp; -i</T>
      <T x={193} y={96} size={10} tone="muted">3x faster than SegTree for invertible ops (+, XOR)</T>

      <Box x={386} y={14} w={362} h={100} tone="amber" />
      <T x={567} y={36} bold tone="amber">Iterative Segment Tree (2*N Array)</T>
      <T x={567} y={56} size={10} isMono>Leaves: t[n .. 2n-1] | Parents: t[i] = f(2i, 2i+1)</T>
      <T x={567} y={76} size={10} isMono>Query [l, r]: l+=n, r+=n+1, climb //= 2</T>
      <T x={567} y={96} size={10} tone="emerald">Handles non-invertible min/max/gcd with zero recursion!</T>
    </svg>
  );
}

const renderers: Record<DsaDiagramId, () => ReactNode> = {
  "stdlib-memory": StdlibMemorySvg,
  "sliding-prefix": SlidingPrefixSvg,
  "monotonic-trace": MonotonicTraceSvg,
  "binary-search-invariant": BinarySearchSvg,
  "graphs-dsu": GraphsDsuSvg,
  "dp-knapsack-lis": DpKnapsackLisSvg,
  "bit-segtree": BitSegtreeSvg,
};

export function DsaDiagram({ id, caption }: { id: DsaDiagramId; caption: string }) {
  const Chart = renderers[id];
  return (
    <Frame caption={caption}>
      <Chart />
    </Frame>
  );
}
