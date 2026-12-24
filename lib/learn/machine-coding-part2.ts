import type { MachineCodingProblem } from "./machine-coding-types";

export const ladderProblemsPart2: MachineCodingProblem[] = [
  {
    n: 9,
    id: "seat-booking-holds",
    tier: "tier-4-transactions",
    title: "Ticket Booking & Seat Hold Engine (Deadlock-Free Locks)",
    levelTag: "Advanced · State Machine + Locks",
    askedAt: "BookMyShow · PracHub · Uber · Airbnb",
    timebox: "60–90 min",
    compoundsFrom: "Problems 1, 7 & 8 (idempotency + TTL expiry + multi-key locks)",
    unlocksNext: "Sorted lock acquisition (`sorted(seat_ids)`), lazy TTL hold release, and finite-state transitions.",
    skills: ["Sorted Lock Ordering", "State Machine", "Lazy Hold Expiry", "Atomic Multi-Seat"],
    replacesClones: ["BookMyShow / Movie Seats", "Hotel Room Booking", "Airline Reservations", "Meeting Room Scheduler"],
    prompt:
      "Design a Show/Flight Seat Booking service where users `hold_seats(show_id, user_id, seat_ids, ttl_s)` and `confirm_booking(hold_id, idempotency_key)`. Holds expire lazily after `ttl_s` without background threads, and concurrent overlapping seat requests must never deadlock or double-book.",
    dailyWorkLink:
      "Directly mirrors Ticketmaster/IRCTC seat holds, inventory reservations, and Postgres `SELECT ... FOR UPDATE ORDER BY id` deadlock prevention.",
    fileTree: `booking/
├── errors.py        # SeatUnavailable, HoldExpired, UnauthorizedConfirm
├── models.py        # SeatStatus(Enum), Seat, Hold, Booking
├── show_service.py  # ShowBookingService (sorted per-seat locks + lazy expiry)
└── test_booking.py  # Concurrent overlapping holds + TTL expiry tests`,
    fileRoles: [
      { file: "models.py", responsibility: "`SeatStatus` (`AVAILABLE`, `HELD`, `BOOKED`), `Hold`, and immutable `Booking`." },
      { file: "show_service.py", responsibility: "Acquires seat locks in canonical `sorted(seat_ids)` order and releases all on failure." },
    ],
    termsAndMethods: [
      { term: "sorted(set(seat_ids))", kind: "Error / Rule", purpose: "Breaks circular-wait deadlock when User A requests `[S2, S1]` and User B requests `[S1, S2]`." },
      { term: "hold_seats(user, seat_ids, ttl_s)", kind: "Method / Signature", purpose: "Reclaims expired holds lazily, checks all seats `AVAILABLE`, marks `HELD` atomically." },
      { term: "confirm_booking(hold_id, user, idem_key)", kind: "Method / Signature", purpose: "Verifies ownership, non-expiry, idempotency, and flips `HELD -> BOOKED`." },
    ],
    codeCaption: "Zero deadlocks via `ExitStack` + `sorted(seat_ids)` lock ordering and lazy hold expiry.",
    code: `import threading, time
from collections.abc import Callable
from contextlib import ExitStack
from dataclasses import dataclass
from enum import Enum

class SeatUnavailable(Exception): ...
class HoldExpired(Exception): ...

class SeatStatus(Enum):
    AVAILABLE = "available"
    HELD = "held"
    BOOKED = "booked"

@dataclass
class Seat:
    seat_id: str
    status: SeatStatus = SeatStatus.AVAILABLE
    hold_id: str | None = None
    hold_until: float = 0.0

class BookingService:
    def __init__(self, seat_ids: list[str], clock: Callable[[], float] = time.monotonic) -> None:
        self._clock = clock
        self._seats = {sid: Seat(sid) for sid in seat_ids}
        self._locks = {sid: threading.Lock() for sid in seat_ids}
        self._holds: dict[str, tuple[str, list[str], float]] = {}

    def hold_seats(self, user_id: str, seat_ids: list[str], ttl_s: float) -> str:
        ordered = sorted(set(seat_ids))
        now = self._clock()
        with ExitStack() as stack:
            for sid in ordered:
                stack.enter_context(self._locks[sid])
            for sid in ordered:
                s = self._seats[sid]
                if s.status is SeatStatus.HELD and now >= s.hold_until:
                    s.status, s.hold_id, s.hold_until = SeatStatus.AVAILABLE, None, 0.0
                if s.status is not SeatStatus.AVAILABLE:
                    raise SeatUnavailable(sid)
            hid = f"hold_{len(self._holds) + 1}"
            exp = now + ttl_s
            for sid in ordered:
                s = self._seats[sid]
                s.status, s.hold_id, s.hold_until = SeatStatus.HELD, hid, exp
            self._holds[hid] = (user_id, ordered, exp)
            return hid`,
    testIdeas: [
      "Request `[A2, A1]` when `A1` is already booked -> raises `SeatUnavailable` and does NOT leave `A2` held!",
      "Two threads requesting `[A1, A2]` and `[A2, A1]` 1,000 times finish cleanly with zero deadlocks.",
    ],
    interviewFollowUps: [
      "How does this translate to PostgreSQL? (`SELECT * FROM seats WHERE id = ANY($1) ORDER BY id FOR UPDATE` inside a short transaction, plus Redis `SET NX EX` for soft holds.)",
    ],
  },
  {
    n: 10,
    id: "expense-splitter",
    tier: "tier-4-transactions",
    title: "Expense Splitter (Splitwise + Debt Simplification)",
    levelTag: "Advanced · Domain Math + Strategy",
    askedAt: "Rippling · PhonePe · CRED · LLDMastery",
    timebox: "60–90 min",
    compoundsFrom: "Problems 1 & 4 (integer-cent math + Strategy Pattern)",
    unlocksNext: "Remainder-safe cent splitting, pairwise vs net-balance ledgers, and greedy min-cash-flow heap matching.",
    skills: ["Exact Cent Remainder", "Split Strategy", "Net Balance Graph", "Min-Cash-Flow Heap"],
    replacesClones: ["Splitwise", "Group Bill Settlement", "Marketplace Payout Netting", "BNPL EMI Remainder Split"],
    prompt:
      "Build an Expense Splitter supporting `EQUAL`, `EXACT`, and `PERCENT` splits across group members, exact integer-cent rounding (e.g. $10.00 / 3 = `334, 333, 333` cents), per-user balance sheets, and `simplify_debts()` minimizing total settlement transfers.",
    dailyWorkLink:
      "Exact penny-remainder allocation (`divmod`) and net-settlement netting are core to fintech clearinghouses, marketplace payouts, and invoice splitting.",
    fileTree: `splitwise/
├── errors.py        # InvalidSplitSum, UnknownUser
├── splits.py        # SplitStrategy(Protocol), EqualSplit, ExactSplit, PercentSplit
├── ledger.py        # ExpenseService (pair balances + min-heap debt simplification)
└── test_split.py    # 1000 cents / 3 remainder + cycle simplification tests`,
    fileRoles: [
      { file: "splits.py", responsibility: "Validates inputs and distributes integer cents so `sum(shares) == total_cents` ALWAYS." },
      { file: "ledger.py", responsibility: "Tracks net balance per user and uses two heaps (`debtors`, `creditors`) for `simplify_debts()`." },
    ],
    termsAndMethods: [
      { term: "divmod(total_cents, n)", kind: "Error / Rule", purpose: "Gives base share and remainder `r`; assigns `+1` cent to first `r` participants—zero lost pennies!" },
      { term: "SplitStrategy.compute()", kind: "Protocol / ABC", purpose: "Returns `dict[user_id, int]` validated to sum strictly to `total_cents`." },
      { term: "simplify_debts()", kind: "Method / Signature", purpose: "Matches largest debtor with largest creditor via heaps in `O(U log U)` transfers." },
    ],
    codeCaption: "Exact integer-cent splitting + `heapq` greedy cash-flow simplification.",
    code: `import heapq
from collections import defaultdict

class InvalidSplit(Exception): ...

def equal_split(total_cents: int, users: list[str]) -> dict[str, int]:
    if not users or total_cents <= 0:
        raise InvalidSplit("invalid inputs")
    base, rem = divmod(total_cents, len(users))
    return {u: base + (1 if idx < rem else 0) for idx, u in enumerate(users)}

class GroupLedger:
    def __init__(self) -> None:
        self._net: dict[str, int] = defaultdict(int)

    def add_expense(self, paid_by: str, shares: dict[str, int]) -> None:
        total = sum(shares.values())
        self._net[paid_by] += total
        for user, owe in shares.items():
            self._net[user] -= owe

    def simplify_debts(self) -> list[tuple[str, str, int]]:
        debtors = [(amt, u) for u, amt in self._net.items() if amt < 0]   # min-heap (most negative)
        creditors = [(-amt, u) for u, amt in self._net.items() if amt > 0] # min-heap of -credit
        heapq.heapify(debtors)
        heapq.heapify(creditors)
        txns: list[tuple[str, str, int]] = []
        while debtors and creditors:
            neg_d, debtor = heapq.heappop(debtors)
            neg_c, creditor = heapq.heappop(creditors)
            settle = min(-neg_d, -neg_c)
            txns.append((debtor, creditor, settle))
            if -neg_d > settle:
                heapq.heappush(debtors, (neg_d + settle, debtor))
            if -neg_c > settle:
                heapq.heappush(creditors, (neg_c + settle, creditor))
        return txns`,
    testIdeas: [
      "Split `1000` cents among 3 users -> shares `[334, 333, 333]` sum strictly to `1000`.",
      "Triangle `A->B $10, B->C $10, C->A $10` simplifies to `[]` (0 transfers!).",
    ],
    interviewFollowUps: [
      "Why must `simplify_debts()` be optional per group? (In real Splitwise, some users don't want to settle with strangers even if graph-optimal.)",
    ],
  },
  {
    n: 11,
    id: "in-memory-filesystem",
    tier: "tier-4-transactions",
    title: "In-Memory File System (Composite Tree + Path Resolution)",
    levelTag: "Advanced · Hierarchical Tree",
    askedAt: "PracHub · Databricks · Dropbox · Google",
    timebox: "45–60 min",
    compoundsFrom: "Problems 2 & 6 (tree traversal + permissions/metadata)",
    unlocksNext: "Composite `Entry` (`File` vs `Directory`), `.` / `..` path canonicalization, and recursive search.",
    skills: ["Composite Pattern", "Trie / Tree Navigation", "Path Canonicalization", "RW Permissions"],
    replacesClones: ["In-Memory File System", "Linux cd/mkdir/ls", "Autocomplete Prefix Trie", "Org Chart / Folder Permissions"],
    prompt:
      "Design an In-Memory File System supporting `mkdir(path)`, `cd(path)` (handling `/`, `.`, `..`), `write_file(path, content)`, `read_file(path)`, `ls(path)`, and `find(pattern)` with clean separation between `FileNode` and `DirNode`.",
    dailyWorkLink:
      "Teaches hierarchical tree modeling, prefix tries, and path normalization—used in S3/GCS key prefixes, RBAC resource trees, and URL routers.",
    fileTree: `vfs/
├── errors.py        # PathNotFound, NotADirectory, AlreadyExists
├── nodes.py         # Node(ABC), FileNode, DirNode (Composite)
├── fs.py            # FileSystem (cwd, resolve_path, mkdir, ls, find)
└── test_fs.py       # Nested mkdir -p, .. traversal, glob search tests`,
    fileRoles: [
      { file: "nodes.py", responsibility: "Distinguishes `FileNode` (bytes/content) from `DirNode` (children dict) under a common `Node` base." },
      { file: "fs.py", responsibility: "Resolves relative/absolute paths cleanly, tracking `root` and `cwd`." },
    ],
    termsAndMethods: [
      { term: "DirNode.children: dict[str, Node]", kind: "Class / Model", purpose: "O(1) child lookup by segment name (`sorted()` for `ls`)." },
      { term: "_resolve(path) -> Node", kind: "Method / Signature", purpose: "Splits `/`, handles `..` stack pop and `.` skip, raises `PathNotFound` if missing." },
      { term: "mkdir(path, parents=True)", kind: "Method / Signature", purpose: "Walks segments creating missing `DirNode`s; raises if a `FileNode` blocks an intermediate segment." },
    ],
    codeCaption: "Composite tree + stack-based `.`/`..` path resolution.",
    code: `from dataclasses import dataclass, field
from typing import Protocol

class PathError(Exception): ...

class FSNode(Protocol):
    name: str

@dataclass(slots=True)
class FileNode:
    name: str
    content: str = ""

@dataclass(slots=True)
class DirNode:
    name: str
    parent: "DirNode | None" = None
    children: dict[str, "FileNode | DirNode"] = field(default_factory=dict)

    def __post_init__(self) -> None:
        if self.parent is None:
            self.parent = self

class InMemoryFS:
    def __init__(self) -> None:
        self._root = DirNode("/")
        self._cwd = self._root

    def _walk(self, path: str) -> DirNode | FileNode:
        cur: DirNode | FileNode = self._root if path.startswith("/") else self._cwd
        for seg in path.split("/"):
            if not seg or seg == ".":
                continue
            if not isinstance(cur, DirNode):
                raise PathError(f"{cur.name} is not a directory")
            if seg == "..":
                assert cur.parent is not None
                cur = cur.parent
            else:
                if seg not in cur.children:
                    raise PathError(f"missing {seg}")
                cur = cur.children[seg]
        return cur

    def mkdir(self, path: str) -> DirNode:
        cur = self._root if path.startswith("/") else self._cwd
        for seg in path.split("/"):
            if not seg or seg == ".":
                continue
            if seg == "..":
                assert cur.parent is not None
                cur = cur.parent
                continue
            nxt = cur.children.get(seg)
            if nxt is None:
                nxt = DirNode(seg, cur)
                cur.children[seg] = nxt
            elif isinstance(nxt, FileNode):
                raise PathError(f"{seg} is a file")
            cur = nxt
        return cur`,
    testIdeas: [
      "`mkdir('/a/b/c')` then `cd('/a/b/../b/c')` resolves to `c`.",
      "Writing a file when an existing directory shares that name raises `PathError` cleanly.",
    ],
    interviewFollowUps: [
      "How do you handle `mv` / hard links / symlinks cleanly? (Separate inode IDs from directory entry names—just like Linux VFS!)",
    ],
  },
  {
    n: 12,
    id: "pubsub-dlq-broker",
    tier: "tier-5-workflows",
    title: "In-Memory Pub/Sub Broker (Offsets, Retries & DLQ)",
    levelTag: "Advanced · Event-Driven Architecture",
    askedAt: "Confluent · Databricks · Rippling · SDE-2",
    timebox: "60–90 min",
    compoundsFrom: "Problems 7 & 8 (thread synchronization + retry policies)",
    unlocksNext: "Consumer group offsets, `threading.Condition` wakeups, exponential backoff retries, and Dead Letter Queues.",
    skills: ["Topic & Offset Log", "Condition Variable", "Retry + Backoff", "Dead Letter Queue"],
    replacesClones: ["Kafka / SQS Broker", "Notification Service", "Webhook Dispatcher", "Event Bus"],
    prompt:
      "Design an in-memory Pub/Sub Message Broker supporting `create_topic`, `publish(topic, payload)`, `subscribe(topic, group, handler)`, per-group offset tracking, `max_retries` on handler failure, and routing poison messages to a Dead Letter Queue (`dlq`).",
    dailyWorkLink:
      "Teaches the exact mechanics behind Kafka consumer offsets, SQS visibility/retries, and preventing poison-pill messages from stalling production workers.",
    fileTree: `broker/
├── models.py        # Message (id, payload, attempt), TopicLog
├── broker.py        # PubSubBroker (topics, consumer offsets, DLQ, Condition)
├── worker.py        # ConsumerRunner (poll -> retry -> DLQ -> graceful stop)
└── test_broker.py   # Poison message moves to DLQ after max_retries`,
    fileRoles: [
      { file: "models.py", responsibility: "Append-only `TopicLog` slice storing immutable `Message` records." },
      { file: "broker.py", responsibility: "Coordinates `publish()` + `Condition.notify_all()` + DLQ push." },
      { file: "worker.py", responsibility: "Runs consumer loop with `max_retries` and clean `stop()` flag." },
    ],
    termsAndMethods: [
      { term: "TopicLog (append-only list)", kind: "Class / Model", purpose: "Stores ordered messages by integer offset so multiple consumer groups read independently." },
      { term: "threading.Condition", kind: "Error / Rule", purpose: "Wakes waiting consumers immediately on `publish()` without busy polling." },
      { term: "deliver_with_retry(msg)", kind: "Method / Signature", purpose: "Tries handler up to `max_retries`; routes permanent failures to `dlq[topic]`." },
    ],
    codeCaption: "Append-only offset log + Condition wakeup + Dead Letter Queue for poison pills.",
    code: `import threading
from dataclasses import dataclass
from typing import Protocol

@dataclass(frozen=True, slots=True)
class Message:
    offset: int
    topic: str
    payload: dict[str, object]

class MessageHandler(Protocol):
    def handle(self, msg: Message) -> None: ...

class Topic:
    def __init__(self, name: str) -> None:
        self.name = name
        self._cv = threading.Condition()
        self._log: list[Message] = []
        self._dlq: list[tuple[Message, str]] = []

    @property
    def dlq(self) -> list[tuple[Message, str]]:
        with self._cv:
            return list(self._dlq)

    def publish(self, payload: dict[str, object]) -> int:
        with self._cv:
            offset = len(self._log)
            self._log.append(Message(offset, self.name, payload))
            self._cv.notify_all()
            return offset

    def poll(self, from_offset: int, timeout_s: float = 0.5) -> Message | None:
        with self._cv:
            if from_offset >= len(self._log):
                self._cv.wait(timeout=timeout_s)
            if from_offset < len(self._log):
                return self._log[from_offset]
            return None

    def send_to_dlq(self, msg: Message, reason: str) -> None:
        with self._cv:
            self._dlq.append((msg, reason))`,
    testIdeas: [
      "Two separate consumer groups read the same topic independently from offset `0`.",
      "Poison message failing 3 times lands in `topic.dlq` and does NOT block offset `n + 1`!",
    ],
    interviewFollowUps: [
      "How do you preserve per-entity ordering (e.g., `order_id=42` events) while scaling to 8 workers? (Partition by `hash(key) % N`—each partition has 1 active consumer.)",
    ],
  },
  {
    n: 13,
    id: "delayed-task-scheduler",
    tier: "tier-5-workflows",
    title: "Delayed Task Scheduler & Worker Pool (Min-Heap + Condition)",
    levelTag: "Advanced · Big Tech Favorite",
    askedAt: "Google · Uber · Rubrik · Rippling",
    timebox: "60–90 min",
    compoundsFrom: "Problems 7 & 12 (injected clock + Condition.wait + worker pool)",
    unlocksNext: "Zero-busy-wait timed heap scheduling, recurring cron intervals, idempotent cancellation, and graceful drain.",
    skills: ["Min-Heap (heapq)", "Timed Condition.wait", "Cancel Tombstone", "Graceful Shutdown"],
    replacesClones: ["Cron Job Scheduler", "Webhook Retry Timer", "Lease / TTL Reclaimer", "Elevator Tick Queue"],
    prompt:
      "Design an in-process Task Scheduler supporting `schedule_once(fn, delay_s)`, `schedule_every(fn, interval_s)`, `cancel(task_id)`, bounded worker threads, zero busy-waiting (`Condition.wait(timeout)`), and clean `shutdown(wait=True)`.",
    dailyWorkLink:
      "Core pattern behind retry timers, webhook backoff schedulers, lease renewals, and Go `time.Timer` heaps.",
    fileTree: `scheduler/
├── task.py          # ScheduledTask (run_at, seq, fn, interval_s, cancelled)
├── scheduler.py     # TaskScheduler (heapq + Condition + ThreadPoolExecutor)
└── test_scheduler.py# Ordering + early wakeup on shorter delay + cancel tests`,
    fileRoles: [
      { file: "task.py", responsibility: "Ordered heap item `(run_at, seq)` with `cancelled: bool` tombstone flag." },
      { file: "scheduler.py", responsibility: "Dispatcher thread sleeps until `heap[0].run_at`, wakes early if an earlier task arrives." },
    ],
    termsAndMethods: [
      { term: "Condition.wait(timeout=delta)", kind: "Error / Rule", purpose: "Sleeps at 0% CPU until `run_at` OR until `schedule()` inserts an earlier task and calls `notify()`." },
      { term: "cancelled: bool tombstone", kind: "Error / Rule", purpose: "Avoids O(N) heap removal; dispatcher skips cancelled tasks on pop in O(log N)." },
      { term: "shutdown(wait=True)", kind: "Method / Signature", purpose: "Sets `_stopped = True`, wakes dispatcher via `notify_all()`, drains worker pool." },
    ],
    codeCaption: "Heap dispatcher waking on exact deadline or earlier `schedule()` arrival—zero busy-wait.",
    code: `import heapq, threading, time
from collections.abc import Callable
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass, field

@dataclass(order=True)
class _Item:
    run_at: float
    seq: int
    fn: Callable[[], object] = field(compare=False)
    cancelled: bool = field(default=False, compare=False)

class TaskScheduler:
    def __init__(self, workers: int = 4, clock: Callable[[], float] = time.monotonic) -> None:
        self._clock = clock
        self._cv = threading.Condition()
        self._heap: list[_Item] = []
        self._seq = 0
        self._stopped = False
        self._pool = ThreadPoolExecutor(max_workers=workers)
        self._thread = threading.Thread(target=self._loop, daemon=True)
        self._thread.start()

    def schedule(self, delay_s: float, fn: Callable[[], object]) -> _Item:
        with self._cv:
            self._seq += 1
            item = _Item(self._clock() + max(0.0, delay_s), self._seq, fn)
            heapq.heappush(self._heap, item)
            self._cv.notify()
            return item

    def _loop(self) -> None:
        while True:
            with self._cv:
                while not self._stopped and not self._heap:
                    self._cv.wait()
                if self._stopped:
                    return
                top = self._heap[0]
                if top.cancelled:
                    heapq.heappop(self._heap)
                    continue
                wait_s = top.run_at - self._clock()
                if wait_s > 0:
                    self._cv.wait(timeout=wait_s)
                    continue
                heapq.heappop(self._heap)
            self._pool.submit(top.fn)

    def shutdown(self) -> None:
        with self._cv:
            self._stopped = True
            self._cv.notify_all()
        self._thread.join()
        self._pool.shutdown(wait=True)`,
    testIdeas: [
      "Schedule `delay=5s`, then immediately schedule `delay=0.05s` -> `0.05s` runs in 50ms (doesn't wait 5s!).",
      "Cancel a queued task before `run_at` -> verify it never executes.",
    ],
    interviewFollowUps: [
      "How do you scale this across multiple machines? (Store tasks in Postgres with `run_at <= NOW() FOR UPDATE SKIP LOCKED` or Redis ZSETs + worker heartbeats.)",
    ],
  },
  {
    n: 14,
    id: "elevator-directional-scheduler",
    tier: "tier-5-workflows",
    title: "Elevator Controller (LOOK/SCAN Scheduling + Multi-Car Dispatch)",
    levelTag: "Advanced · State & Scheduling",
    askedAt: "Hello Interview · Educative · LLDMastery · Microsoft",
    timebox: "45–60 min",
    compoundsFrom: "Problems 4 & 13 (Strategy dispatch + directional state queues)",
    unlocksNext: "Directional `UP`/`DOWN` stop-set scheduling (`LOOK`) and multi-unit dispatch cost functions.",
    skills: ["LOOK / SCAN Algorithm", "Dispatch Strategy", "Direction State Machine", "Tick Simulation"],
    replacesClones: ["Elevator Controller", "Disk I/O Elevator", "Shuttle / Forklift Dispatch"],
    prompt:
      "Design a multi-car Elevator Controller supporting external hall calls `(floor, UP/DOWN)` and internal car requests, minimizing wasted reversals via `LOOK` directional sweep and pluggable car-selection strategies (`NearestDirectional`, `LeastLoaded`).",
    dailyWorkLink:
      "Teaches stateful multi-worker dispatch scoring—scoring idle/same-direction workers before opposite-direction workers.",
    fileTree: `elevator/
├── enums.py         # Direction(UP=1, IDLE=0, DOWN=-1), CarStatus
├── car.py           # ElevatorCar (up_stops, down_stops, step())
├── dispatch.py      # DispatchStrategy(Protocol), NearestDirectional
└── controller.py    # ElevatorController (hall_call, car_call, tick)`,
    fileRoles: [
      { file: "car.py", responsibility: "Maintains `up_stops` and `down_stops` sets; sweeps all `up_stops` before reversing." },
      { file: "dispatch.py", responsibility: "Scores candidate cars (same-direction ahead > idle > opposite) cleanly." },
    ],
    termsAndMethods: [
      { term: "ElevatorCar.step() -> bool", kind: "Method / Signature", purpose: "Moves 1 floor toward active stop set, opens doors (`True`), flips direction only when current set empties." },
      { term: "DispatchStrategy.pick()", kind: "Protocol / ABC", purpose: "Selects optimal active `ElevatorCar` (skips `MAINTENANCE` cars)." },
    ],
    codeCaption: "LOOK directional sweep inside `ElevatorCar`: finishes current direction stops before reversing.",
    code: `from enum import IntEnum

class Dir(IntEnum):
    DOWN, IDLE, UP = -1, 0, 1

class ElevatorCar:
    def __init__(self, car_id: int, floor: int = 0) -> None:
        self.car_id = car_id
        self._floor = floor
        self._dir = Dir.IDLE
        self._up: set[int] = set()
        self._down: set[int] = set()

    @property
    def floor(self) -> int:
        return self._floor

    def add_stop(self, target: int) -> None:
        if target == self._floor:
            return
        (self._up if target > self._floor else self._down).add(target)
        if self._dir is Dir.IDLE:
            self._dir = Dir.UP if target > self._floor else Dir.DOWN

    def step(self) -> bool:
        if self._dir is Dir.UP:
            if not self._up:
                self._dir = Dir.DOWN if self._down else Dir.IDLE
                return False
            self._floor += 1
            if self._floor in self._up:
                self._up.remove(self._floor)
                if not self._up and not self._down:
                    self._dir = Dir.IDLE
                return True
        elif self._dir is Dir.DOWN:
            if not self._down:
                self._dir = Dir.UP if self._up else Dir.IDLE
                return False
            self._floor -= 1
            if self._floor in self._down:
                self._down.remove(self._floor)
                if not self._up and not self._down:
                    self._dir = Dir.IDLE
                return True
        return False`,
    testIdeas: [
      "Car moving `UP` from floor 2 to 8 services floor 5 on the way up before reversing to floor 1.",
      "Car in `MAINTENANCE` is ignored by `DispatchStrategy`.",
    ],
    interviewFollowUps: [
      "Why `LOOK` instead of `FCFS`? (`FCFS` zig-zags floors `[1 -> 9 -> 2 -> 8]` on concurrent riders; `LOOK` reverses only at highest/lowest pending stop.)",
    ],
  },
  {
    n: 15,
    id: "capstone-dispatch-engine",
    tier: "tier-6-capstone",
    title: "Capstone: Real-Time Ride / Delivery Dispatch Engine",
    levelTag: "SDE-2 / SWE-2 · Big Tech Capstone",
    askedAt: "Uber · DoorDash · Lyft · Swiggy · Zomato",
    timebox: "90–120 min (Full Machine Coding Round)",
    compoundsFrom: "ALL Tiers 1–5 (Entities, Strategies, State Machine, RLock, TTL Offers, Pub/Sub & Scheduler)",
    unlocksNext: "Production-grade clean architecture separating `domain/`, `ports/`, `strategies/`, `services/`, and `adapters/`.",
    skills: ["Clean Architecture", "State Machine", "Matching Strategy", "TTL Offer Expiry", "Idempotency"],
    replacesClones: ["Uber Ride Sharing", "DoorDash / Swiggy Food Delivery", "BNPL Checkout + Underwriting Capstone", "Stack Overflow / Social Feed"],
    prompt:
      "Build a Ride / Delivery Dispatch Engine: riders request trips (`REQUESTED`), a pluggable `DriverMatcher` (`NearestDriver`, `HighestRated`) sends a 15s TTL offer (`OFFERED`), drivers accept (`ASSIGNED`) idempotently or expire (`REQUESTED` -> retry next driver), trips transition `ASSIGNED -> IN_PROGRESS -> COMPLETED`, and an `EventBus` notifies subscribers.",
    dailyWorkLink:
      "Unifies every backend pattern you use on the job: hexagonal ports/adapters, explicit state transitions, race-safe locks, TTL expirations, and event emission.",
    fileTree: `dispatch/
├── domain/
│   ├── errors.py        # InvalidTransition, NoDriverAvailable, OfferExpired
│   ├── enums.py         # TripStatus, DriverStatus
│   └── models.py        # Location, Driver, Trip, Offer
├── ports/
│   ├── matcher.py       # DriverMatcher(Protocol)
│   └── events.py        # EventPublisher(Protocol)
├── adapters/
│   ├── nearest_matcher.py
│   └── pubsub_events.py
├── services/
│   └── dispatch_service.py  # Thread-safe state transitions + TTL offers + idempotency
└── tests/
    └── test_dispatch.py     # Concurrent driver accept race + offer expiry retry`,
    fileRoles: [
      { file: "domain/", responsibility: "Zero framework imports—pure business rules (`Trip.transition(to)` validates legal edges)." },
      { file: "ports/", responsibility: "`Protocol` interfaces so matching & notifications swap cleanly in tests and prod." },
      { file: "services/", responsibility: "Orchestrates locks, TTL checks, matching, and event emission cleanly." },
    ],
    termsAndMethods: [
      { term: "TripStatus State Machine", kind: "Error / Rule", purpose: "`REQUESTED -> OFFERED -> ASSIGNED -> IN_PROGRESS -> COMPLETED | CANCELLED` (illegal jumps raise `InvalidTransition`)." },
      { term: "DriverMatcher.rank()", kind: "Protocol / ABC", purpose: "Filters `AVAILABLE` drivers and ranks by distance/rating/ETA." },
      { term: "accept_offer(trip_id, driver_id, idem_key)", kind: "Method / Signature", purpose: "Atomic under lock: verifies offer not expired, sets driver `BUSY` & trip `ASSIGNED`, emits event." },
    ],
    codeCaption: "Clean state-machine guard + Protocol injection inside `DispatchService`.",
    code: `from enum import Enum
from typing import Protocol

class InvalidTransition(Exception): ...

class TripStatus(Enum):
    REQUESTED = "requested"
    OFFERED = "offered"
    ASSIGNED = "assigned"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"

_LEGAL: dict[TripStatus, set[TripStatus]] = {
    TripStatus.REQUESTED: {TripStatus.OFFERED, TripStatus.CANCELLED},
    TripStatus.OFFERED: {TripStatus.ASSIGNED, TripStatus.REQUESTED, TripStatus.CANCELLED},
    TripStatus.ASSIGNED: {TripStatus.IN_PROGRESS, TripStatus.CANCELLED},
    TripStatus.IN_PROGRESS: {TripStatus.COMPLETED},
}

class Trip:
    def __init__(self, trip_id: str, rider_id: str) -> None:
        self.trip_id, self.rider_id = trip_id, rider_id
        self.status = TripStatus.REQUESTED
        self.driver_id: str | None = None

    def transition(self, target: TripStatus) -> None:
        if target not in _LEGAL.get(self.status, set()):
            raise InvalidTransition(f"{self.status.value} -> {target.value}")
        self.status = target

class EventPublisher(Protocol):
    def emit(self, event: str, payload: dict) -> None: ...`,
    testIdeas: [
      "Two drivers call `accept_offer` concurrently for the same trip -> exactly 1 succeeds, 1 raises error.",
      "Offer TTL expires (`fake_clock` advances 16s) -> `accept_offer` raises `OfferExpired` and trip re-dispatches cleanly.",
    ],
    interviewFollowUps: [
      "How do you scale driver location lookups to 100k drivers/sec? (GeoHash / H3 spatial grid index in Redis/memory, plus consistent-hashed dispatch shards.)",
      "Why must `emit(event)` happen outside the lock or via an Outbox table? (Avoid holding locks across network I/O.)",
    ],
  },
];
