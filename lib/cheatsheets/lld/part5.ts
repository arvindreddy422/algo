import type { CheatSection } from "@/lib/cheatsheets/types";

export const lldSectionsPart5: CheatSection[] = [
  {
    id: "machine",
    title: "13 · Machine coding hot paths",
    added: true,
    intro:
      "Typed, bug-free reference snippets for the most common machine-coding rounds: caches (LRU/LFU), rate limiters, Splitwise, Snake & Ladder, and Task Scheduler.",
    groups: [
      {
        title: "LRU & LFU caches",
        snippets: [
          {
            title: "Card",
            lang: "plaintext",
            code: `Build. Fixed capacity. get and put are O(1). LRU drops least-recently used; LFU drops least-frequently used (tie-broken by LRU).
Skip. Persistence unless asked; mention TTL lazy expiry + min-heap sweeper as extension.
Hot path. OrderedDict (or DLL + dict) for LRU; dict[freq, DLL] + min_freq for O(1) LFU.`,
          },
          {
            title: "LRUCache (OrderedDict + Lock)",
            lang: "python",
            desc: "Say `OrderedDict` first; if banned, write a sentinel doubly-linked list + dict.",
            code: `import threading
from collections import OrderedDict

class LRUCache:
    def __init__(self, cap: int) -> None:
        if cap <= 0:
            raise ValueError("cap must be positive")
        self.cap = cap
        self.data: OrderedDict[object, object] = OrderedDict()
        self._lock = threading.Lock()

    def get(self, key: object) -> object | None:
        with self._lock:
            if key not in self.data:
                return None
            self.data.move_to_end(key)
            return self.data[key]

    def put(self, key: object, value: object) -> None:
        with self._lock:
            if key in self.data:
                self.data.move_to_end(key)
            self.data[key] = value
            if len(self.data) > self.cap:
                self.data.popitem(last=False)`,
          },
          {
            title: "LFUCache (O(1) frequency OrderedDict buckets)",
            lang: "python",
            desc: "Python's `OrderedDict` inside `defaultdict(OrderedDict)` gives an `O(1)` LFU cache in ~25 lines.",
            code: `from collections import OrderedDict, defaultdict

class LFUCache:
    def __init__(self, cap: int) -> None:
        self.cap = cap
        self.vals: dict[object, tuple[object, int]] = {}  # key -> (val, freq)
        self.buckets: dict[int, OrderedDict[object, None]] = defaultdict(OrderedDict)
        self.min_freq = 0

    def _bump(self, key: object) -> object:
        val, freq = self.vals[key]
        del self.buckets[freq][key]
        if freq == self.min_freq and not self.buckets[freq]:
            self.min_freq += 1
        self.vals[key] = (val, freq + 1)
        self.buckets[freq + 1][key] = None
        return val

    def get(self, key: object) -> object | None:
        return self._bump(key) if key in self.vals else None

    def put(self, key: object, val: object) -> None:
        if self.cap <= 0:
            return
        if key in self.vals:
            self.vals[key] = (val, self.vals[key][1])
            self._bump(key)
            return
        if len(self.vals) == self.cap:
            evict_key, _ = self.buckets[self.min_freq].popitem(last=False)
            del self.vals[evict_key]
        self.vals[key] = (val, 1)
        self.buckets[1][key] = None
        self.min_freq = 1`,
          },
        ],
      },
      {
        title: "Rate limiters",
        snippets: [
          {
            title: "TokenBucket & SlidingWindowCounter (thread-safe)",
            lang: "python",
            desc: "Initializes `updated = None` on first call and guards refill+spend with `threading.Lock`.",
            code: `import threading

class TokenBucket:
    def __init__(self, rate: float, burst: int) -> None:
        self.rate = rate
        self.burst = float(burst)
        self.tokens = float(burst)
        self.updated: float | None = None
        self._lock = threading.Lock()

    def allow(self, now: float) -> bool:
        with self._lock:
            if self.updated is None:
                self.updated = now
            elapsed = max(0.0, now - self.updated)
            self.tokens = min(self.burst, self.tokens + elapsed * self.rate)
            self.updated = now
            if self.tokens < 1.0:
                return False
            self.tokens -= 1.0
            return True

class SlidingWindowCounter:
    def __init__(self, limit: int, window_sec: float) -> None:
        self.limit, self.window = limit, window_sec
        self.curr_start: float | None = None
        self.prev_count = self.curr_count = 0
        self._lock = threading.Lock()

    def allow(self, now: float) -> bool:
        with self._lock:
            bucket = int(now // self.window) * self.window
            if self.curr_start is None:
                self.curr_start = bucket
            elif bucket > self.curr_start:
                self.prev_count = self.curr_count if bucket - self.curr_start == self.window else 0
                self.curr_count = 0
                self.curr_start = bucket
            weight = 1.0 - (now - self.curr_start) / self.window
            if self.prev_count * weight + self.curr_count + 1.0 > self.limit:
                return False
            self.curr_count += 1
            return True`,
            note: "Multi-server extension: move `(tokens, updated)` into Redis and execute refill+spend inside one atomic Lua script.",
          },
        ],
      },
      {
        title: "Splitwise & Snake and Ladder",
        snippets: [
          {
            title: "Equal / Percent split + two-pointer settle",
            lang: "python",
            desc: "Integer cents (`divmod`), remainder distributed deterministically so `sum(balances.values()) == 0` always holds.",
            code: `def equal_shares(amount: int, users: list[str]) -> dict[str, int]:
    base, extra = divmod(amount, len(users))
    return {u: base + (1 if i < extra else 0) for i, u in enumerate(users)}

def add_expense(balances: dict[str, int], payer: str, amount: int, shares: dict[str, int]) -> None:
    if sum(shares.values()) != amount:
        raise ValueError("shares must sum to amount")
    for user, share in shares.items():
        balances[user] = balances.get(user, 0) - share
    balances[payer] = balances.get(payer, 0) + amount

def settle(balances: dict[str, int]) -> list[tuple[str, str, int]]:
    debtors = [[u, -b] for u, b in balances.items() if b < 0]
    creditors = [[u, b] for u, b in balances.items() if b > 0]
    i = j = 0
    out: list[tuple[str, str, int]] = []
    while i < len(debtors) and j < len(creditors):
        pay = min(debtors[i][1], creditors[j][1])
        out.append((debtors[i][0], creditors[j][0], pay))
        debtors[i][1] -= pay
        creditors[j][1] -= pay
        if debtors[i][1] == 0: i += 1
        if creditors[j][1] == 0: j += 1
    return out`,
          },
          {
            title: "Delayed TaskScheduler (min-heap + Condition)",
            lang: "python",
            desc: "Sleeps until the earliest `run_at` deadline and wakes immediately if an earlier job is scheduled.",
            code: `import heapq, threading, time
from dataclasses import dataclass, field
from typing import Callable

@dataclass(order=True)
class Task:
    run_at: float
    seq: int
    fn: Callable[[], None] = field(compare=False)
    cancelled: bool = field(default=False, compare=False)

class Scheduler:
    def __init__(self) -> None:
        self._heap: list[Task] = []
        self._seq = 0
        self._cv = threading.Condition()

    def schedule(self, delay: float, fn: Callable[[], None]) -> Task:
        with self._cv:
            self._seq += 1
            t = Task(time.monotonic() + delay, self._seq, fn)
            heapq.heappush(self._heap, t)
            self._cv.notify_all()
            return t

    def pop_ready(self) -> Task:
        with self._cv:
            while True:
                while not self._heap:
                    self._cv.wait()
                head = self._heap[0]
                if head.cancelled:
                    heapq.heappop(self._heap)
                    continue
                wait = head.run_at - time.monotonic()
                if wait <= 0:
                    return heapq.heappop(self._heap)
                self._cv.wait(timeout=wait)`,
          },
        ],
      },
    ],
  },
  {
    id: "concurrency-testing",
    title: "14 · Concurrency, testing & daily Python",
    added: true,
    intro:
      "What separates SDE-1 from SDE-2/3—and keeps daily production Python bug-free: deadlock avoidance, lock striping, optimistic CAS, deterministic clock testing, and Python gotchas.",
    groups: [
      {
        title: "Concurrency toolkit (SDE-2 / SDE-3)",
        snippets: [
          {
            title: "Deadlock-free lock ordering & Lock striping",
            lang: "python",
            desc: "Acquire two entity locks in deterministic `id` order to prevent AB-BA deadlocks; use striped locks to avoid a single global bottleneck.",
            code: `import threading

class Account:
    def __init__(self, aid: int, balance: int) -> None:
        self.id, self.balance = aid, balance
        self.lock = threading.Lock()

def transfer(src: Account, dst: Account, amount: int) -> None:
    if src.id == dst.id or amount <= 0:
        raise ValueError("invalid transfer")
    first, second = (src, dst) if src.id < dst.id else (dst, src)
    with first.lock, second.lock:
        if src.balance < amount:
            raise ValueError("insufficient funds")
        src.balance -= amount
        dst.balance += amount

class StripedLocks:
    def __init__(self, n: int = 64) -> None:
        self._locks = [threading.Lock() for _ in range(n)]

    def for_key(self, key: str) -> threading.Lock:
        return self._locks[hash(key) % len(self._locks)]`,
          },
          {
            title: "Bounded Blocking Queue & Optimistic CAS",
            lang: "python",
            desc: "Use `threading.Condition` (`while` loop, never `if`, to guard against spurious wakeups) and `version` checks for optimistic concurrency.",
            code: `import threading
from collections import deque

class BoundedQueue:
    def __init__(self, cap: int) -> None:
        self._cap = cap
        self._q: deque[object] = deque()
        self._cv = threading.Condition()

    def put(self, item: object) -> None:
        with self._cv:
            while len(self._q) >= self._cap:
                self._cv.wait()
            self._q.append(item)
            self._cv.notify_all()

    def get(self) -> object:
        with self._cv:
            while not self._q:
                self._cv.wait()
            item = self._q.popleft()
            self._cv.notify_all()
            return item

class VersionedRecord:
    def __init__(self, value: str) -> None:
        self.value = value
        self.version = 0

    def compare_and_set(self, expected_ver: int, new_value: str) -> bool:
        if self.version != expected_ver:
            return False
        self.value = new_value
        self.version += 1
        return True`,
          },
        ],
      },
      {
        title: "Testing & Daily Python idioms",
        snippets: [
          {
            title: "FakeClock + ThreadPoolExecutor concurrency test",
            lang: "python",
            desc: "Never call `time.sleep()` in unit tests; inject a `Clock` `Protocol` and test races with `ThreadPoolExecutor`.",
            code: `from concurrent.futures import ThreadPoolExecutor
from typing import Protocol

class Clock(Protocol):
    def now(self) -> float: ...

class FakeClock:
    def __init__(self, t: float = 0.0) -> None:
        self._t = t
    def now(self) -> float:
        return self._t
    def advance(self, sec: float) -> None:
        self._t += sec

def count_winners(claim_fn, threads: int = 16) -> int:
    def attempt(_) -> int:
        return 1 if claim_fn() else 0
    with ThreadPoolExecutor(max_workers=threads) as pool:
        return sum(pool.map(attempt, range(threads)))`,
          },
          {
            title: "Daily Python traps & standard library gems",
            lang: "python",
            desc: "High-leverage idioms for clean production services and bug-free interviews.",
            code: `from functools import lru_cache
from typing import NewType

UserId = NewType("UserId", int)  # static type-checker stops UserId/OrderId swaps

# Trap 1: Late-binding closure in loops -> capture default arg (i=i)
fns = [lambda i=i: i * 2 for i in range(3)]

# Trap 2: Use 'is' ONLY for None/True/False/Enum singletons; use '==' for values
# Trap 3: Avoid dict.get(k) truthiness bugs when value can be 0 or "" -> check 'is None'

@lru_cache(maxsize=256)
def load_config(env: str) -> dict[str, str]:
    return {"env": env}`,
            note: "Know Python's **GIL** nuance for interviews: the GIL serializes CPU-bound bytecode threads (use `multiprocessing` for CPU work), while I/O-bound work (`asyncio` / `threading`) releases the GIL—and **thread locks (`threading.Lock`) are still mandatory** for multi-step check-and-act invariants because context switches happen between bytecodes.",
          },
        ],
        tables: [
          {
            title: "Daily Python & Interview Quick Checks",
            columns: ["Topic", "What to do in daily work & interviews"],
            rows: [
              ["Mutable defaults", "Never `def f(x=[])`; use `x: list | None = None` or `field(default_factory=list)`."],
              ["Money & time", "Integer minor units (`cents`) + currency; `time.monotonic()` for durations/rate limits, UTC `datetime` for wall-clock."],
              ["Lock scope", "Protect in-memory state mutations only; **never** hold `Lock` across HTTP, DB, or `sleep()` calls."],
              ["Unbounded caches", "Cap size (`OrderedDict` LRU) or attach TTL + lazy/sweeper eviction so per-user dicts don't OOM."],
              ["Concurrency vs GIL", "GIL does **not** make compound check-then-act (`if x in d: ...`) atomic across threads—always lock!"],
            ],
          },
        ],
      },
    ],
  },
];
