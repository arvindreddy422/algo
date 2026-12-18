import type { LldPage } from "./types";

export const craftPages: LldPage[] = [
  {
    n: 19,
    slug: "failures",
    part: "craft",
    title: "Cents, and an exception for a broken rule",
    kicker: "Domain code raises. The driver prints. A float is the wrong type for money.",
    level: "core",
    sources: [
      { label: "decimal — docs, when the unit is not a cent", href: "https://docs.python.org/3/library/decimal.html" },
      { label: "Built-in exceptions — docs", href: "https://docs.python.org/3/library/exceptions.html" },
    ],
    blocks: [
      {
        type: "p",
        text: "A machine-coding round is graded on the run. Print statements inside Lot.park mix the rule with the demo. Raise a small error. Let main catch it and print the sentence the human sees.",
      },
      {
        type: "py",
        caption: "Integer cents. Decimal is the alternative when the problem states a currency with a fraction that is not a hundredth. Never a binary float for a balance.",
        code: `class ParkingError(Exception):
    pass

class LotFull(ParkingError):
    pass

class BadTicket(ParkingError):
    pass

def fee_cents(entered, left, per_hour):
    minutes = left - entered
    if minutes < 0:
        raise ValueError("clock went backwards")
    hours = max(1, (minutes + 59) // 60)
    return hours * per_hour`,
      },
      {
        type: "callout",
        tone: "rule",
        title: "None is for a miss, not for a lie",
        text: "park returns None when the lot is full only if you document that. Raising LotFull is clearer once the driver must tell the two cases apart: full, versus a bad ticket at the exit. Pick one style and keep it. This section raises for a broken rule and returns None for “no free spot” on the short cheat-sheet cuts.",
      },
    ],
  },
  {
    n: 20,
    slug: "one-lock",
    part: "craft",
    title: "One lock around check and act",
    kicker: "Two threads can both see the same spot free. The lock makes the scan and the take one step.",
    level: "core",
    sources: [
      { label: "threading.Lock — docs", href: "https://docs.python.org/3/library/threading.html#lock-objects" },
      { label: "Parking lot, the race — codefarm", href: "https://codefarm.in/guides/lld/06-lld-interview-problems" },
    ],
    blocks: [
      {
        type: "p",
        text: "The bug is always the same shape. Read “is it free,” then write “it is mine,” with a gap in between. A second caller does the same read. Seats, spots, inventory, and a withdraw from a balance all have this gap. Hold one lock from the check through the write.",
      },
      {
        type: "py",
        caption: "A coarse lock around a handful of list operations is the right first design. Finer locks, per floor or per seat row, are a follow-up you name and do not build unless they ask.",
        code: `import threading

class Lot:
    def __init__(self, floors):
        self.floors = floors
        self._lock = threading.Lock()

    def park(self, size, now):
        with self._lock:
            for fi, floor in enumerate(self.floors):
                for si, spot in enumerate(floor):
                    if spot.take(size):
                        return Ticket(fi, si, size, now)
            raise LotFull()`,
      },
      {
        type: "ul",
        items: [
          "The same lock guards leave, so two exits cannot charge one ticket.",
          "Do not call out to a payment network while holding the lock. Take the spot, release the lock, then charge. If the charge fails, a compensating leave runs.",
          "Inject the clock. Tests pass now. They do not sleep.",
          "Say this if they ask about many app servers: the lock is in-process. A second process needs a database row lock or a compare-and-set on the seat.",
        ],
      },
      {
        type: "h",
        text: "Beyond one global lock: Deadlocks, Striping, Condition, and CAS",
      },
      {
        type: "figure",
        id: "striped_locks",
        caption: "Start with one coarse lock. When hot-key contention is the follow-up, stripe across N locks by hash(key) % N or lock per entity in a deterministic order.",
      },
      {
        type: "py",
        caption: "Four concurrency tools you get asked at mid/senior LLD: (1) Lock ordering to prevent deadlocks, (2) Striped locks, (3) Condition variable for blocking queues, and (4) Optimistic version CAS.",
        code: `import threading
from collections import deque

# 1. Deadlock-free transfer: always acquire locks in sorted account id order
class Account:
    def __init__(self, aid: int, balance: int) -> None:
        self.id = aid
        self.balance = balance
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

# 2. Lock Striping: bounded lock table for disjoint keys (e.g., RateLimiter)
class StripedLocks:
    def __init__(self, stripes: int = 64) -> None:
        self._locks = [threading.Lock() for _ in range(stripes)]

    def for_key(self, key: str) -> threading.Lock:
        return self._locks[hash(key) % len(self._locks)]

# 3. Bounded Blocking Queue using threading.Condition (Producer / Consumer)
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
            return item`,
      },
      {
        type: "callout",
        tone: "say",
        title: "The sentence",
        text: "park holds one lock around the duplicate check, the scan, and the take. For two-entity transfers I order locks by ID to prevent deadlocks. For high-QPS per-key maps I stripe locks. For worker queues I wait on a Condition instead of busy-polling.",
      },
    ],
  },
  {
    n: 21,
    slug: "driver",
    part: "craft",
    title: "A driver that shows three flows",
    kicker: "Happy path, the rejection, and one extension. Run it before you add the fourth feature.",
    level: "core",
    sources: [{ label: "Working beats complete — ByteAtlas", href: "https://byteatlas.app/low-level-design/how-to-approach-an-lld-interview" }],
    blocks: [
      {
        type: "p",
        text: "Machine coding wants a main you can run in front of them. Three prints are enough: a car gets a ticket, a second car is refused or a too-big vehicle is refused, and leave frees the spot so the next car fits. Name the classes above this function. Do not start with the driver and discover the model at the end.",
      },
      {
        type: "py",
        caption: "Self-contained runnable driver with Spot, Ticket, Lot (including leave), and HourlyFee—happy path, LotFull rejection, and exit fee calculation.",
        code: `import threading
from dataclasses import dataclass

class LotFull(Exception): pass
class BadTicket(Exception): pass

@dataclass(frozen=True, slots=True)
class Ticket:
    id: int
    floor: int
    spot_idx: int
    size: int
    entered: int

class Spot:
    def __init__(self, size: int) -> None:
        self.size = size
        self.occupied = False

    def take(self, size: int) -> bool:
        if self.occupied or self.size < size:
            return False
        self.occupied = True
        return True

    def release(self) -> None:
        self.occupied = False

class HourlyFee:
    def __init__(self, per_hour: int) -> None:
        self.per_hour = per_hour

    def price(self, entered: int, left: int) -> int:
        hours = max(1, (left - entered + 59) // 60)
        return hours * self.per_hour

class Lot:
    def __init__(self, floors: list[list[Spot]], fee: HourlyFee) -> None:
        self.floors = floors
        self.fee = fee
        self._lock = threading.Lock()
        self._active: dict[int, Ticket] = {}
        self._next_id = 1

    def park(self, size: int, now: int) -> Ticket:
        with self._lock:
            for fi, floor in enumerate(self.floors):
                for si, spot in enumerate(floor):
                    if spot.take(size):
                        t = Ticket(self._next_id, fi, si, size, now)
                        self._next_id += 1
                        self._active[t.id] = t
                        return t
            raise LotFull("no available spot")

    def leave(self, ticket_id: int, now: int) -> int:
        with self._lock:
            t = self._active.pop(ticket_id, None)
            if t is None:
                raise BadTicket(f"unknown ticket {ticket_id}")
            self.floors[t.floor][t.spot_idx].release()
        return self.fee.price(t.entered, now)

def main() -> None:
    lot = Lot([[Spot(size=2)]], HourlyFee(per_hour=100))
    t = lot.park(size=2, now=0)
    print("parked", t.floor, t.spot_idx)
    try:
        lot.park(size=2, now=1)
    except LotFull:
        print("full")
    print("fee", lot.leave(t.id, now=90))

if __name__ == "__main__":
    main()`,
      },
      {
        type: "callout",
        tone: "rule",
        title: "Order of work",
        text: "Spot and Lot first, with park and leave. Then the driver. Then the fee strategy. Then the lock, once two gates are in the requirements. Each step still runs.",
      },
    ],
  },
  {
    n: 22,
    slug: "testing-and-wiring",
    part: "craft",
    title: "Clocks, fakes, and concurrency tests",
    kicker: "Never call time.sleep() in an LLD test. Inject a FakeClock and stress locks with ThreadPoolExecutor.",
    level: "core",
    sources: [
      { label: "unittest — docs", href: "https://docs.python.org/3/library/unittest.html" },
      { label: "concurrent.futures — docs", href: "https://docs.python.org/3/library/concurrent.futures.html" },
    ],
    blocks: [
      {
        type: "p",
        text: "In a 90-minute machine-coding round, testing time-dependent logic (rate limiters, seat hold TTLs, parking durations, caches) with `time.sleep()` makes tests slow and flaky. Define a 1-method `Clock` `Protocol`, inject `SystemClock` in production, and advance `FakeClock.advance(seconds)` deterministically in tests.",
      },
      {
        type: "py",
        caption: "Deterministic time testing + a 20-thread stress test proving only 1 thread claims the last seat.",
        code: `import unittest
from concurrent.futures import ThreadPoolExecutor
from typing import Protocol

class Clock(Protocol):
    def now(self) -> float: ...

class FakeClock:
    def __init__(self, t: float = 0.0) -> None:
        self._t = t

    def now(self) -> float:
        return self._t

    def advance(self, seconds: float) -> None:
        self._t += seconds

# Prove mutual exclusion under real threads
def stress_last_slot(claim_fn, workers: int = 20) -> int:
    def try_claim(_):
        try:
            claim_fn()
            return 1
        except Exception:
            return 0
    with ThreadPoolExecutor(max_workers=workers) as pool:
        return sum(pool.map(try_claim, range(workers)))`,
      },
      {
        type: "callout",
        tone: "say",
        title: "Clean module layout for machine coding",
        text: "Split cleanly if files are allowed: `models.py` (Entities/Value Objects/Exceptions), `strategies.py` (Protocols + implementations), `service.py` (locks + orchestration), and `test_app.py` / `main.py` (wiring + assertions).",
      },
    ],
  },
];
