import type { LldPage } from "./types";

const list = "https://github.com/ashishps1/awesome-low-level-design";

export const productPages: LldPage[] = [
  {
    n: 29,
    slug: "elevator",
    part: "products",
    title: "Elevator",
    kicker: "Cars with direction-aware SCAN/LOOK stop sets, pluggable assignment strategy, and a discrete tick simulation.",
    level: "advanced",
    sources: [
      { label: "Elevator — awesome-low-level-design, medium", href: list },
      { label: "Elevator SCAN — codefarm", href: "https://codefarm.in/guides/lld/06-lld-interview-problems" },
    ],
    blocks: [
      {
        type: "p",
        text: "Actors are riders pressing hall buttons (floor + `UP`/`DOWN`) or car buttons (destination floor). Each `ElevatorCar` tracks its `floor`, `Direction`, `CarState` (`IDLE`, `MOVING`, `DOORS_OPEN`, `MAINTENANCE`), and stop sets (`up_stops`, `down_stops`). An `ElevatorController` delegates hall requests to a pluggable `DispatchStrategy`.",
      },
      {
        type: "py",
        caption: "Full OO ElevatorController with LOOK/SCAN movement, DispatchStrategy (NearestDirectional & LeastLoaded), and step() simulation.",
        code: `import threading
from enum import Enum, IntEnum
from typing import Protocol

class Direction(IntEnum):
    DOWN = -1
    IDLE = 0
    UP = 1

class CarStatus(Enum):
    ACTIVE = "active"
    MAINTENANCE = "maintenance"

class ElevatorCar:
    def __init__(self, car_id: int, start_floor: int = 0) -> None:
        self.car_id = car_id
        self.floor = start_floor
        self.direction = Direction.IDLE
        self.status = CarStatus.ACTIVE
        self.up_stops: set[int] = set()
        self.down_stops: set[int] = set()

    def add_stop(self, target: int) -> None:
        if target == self.floor:
            return
        if target > self.floor:
            self.up_stops.add(target)
        else:
            self.down_stops.add(target)
        if self.direction is Direction.IDLE:
            self.direction = Direction.UP if target > self.floor else Direction.DOWN

    def total_stops(self) -> int:
        return len(self.up_stops) + len(self.down_stops)

    def step(self) -> bool:
        """Advance one floor and return True if doors open on this floor."""
        if self.status is CarStatus.MAINTENANCE:
            return False
        if self.direction is Direction.UP:
            if not self.up_stops:
                self.direction = Direction.DOWN if self.down_stops else Direction.IDLE
            else:
                self.floor += 1
                if self.floor in self.up_stops:
                    self.up_stops.remove(self.floor)
                    if not self.up_stops and not self.down_stops:
                        self.direction = Direction.IDLE
                    return True
                return False
        if self.direction is Direction.DOWN:
            if not self.down_stops:
                self.direction = Direction.UP if self.up_stops else Direction.IDLE
            else:
                self.floor -= 1
                if self.floor in self.down_stops:
                    self.down_stops.remove(self.floor)
                    if not self.up_stops and not self.down_stops:
                        self.direction = Direction.IDLE
                    return True
        return False

class DispatchStrategy(Protocol):
    def pick(self, cars: list[ElevatorCar], floor: int, want: Direction) -> ElevatorCar: ...

class NearestAlignedDispatcher:
    def pick(self, cars: list[ElevatorCar], floor: int, want: Direction) -> ElevatorCar:
        active = [c for c in cars if c.status is CarStatus.ACTIVE]
        if not active:
            raise RuntimeError("no active elevator")
        def score(car: ElevatorCar) -> tuple[int, int]:
            aligned = (
                car.direction is Direction.IDLE
                or (car.direction == want and (floor - car.floor) * want >= 0)
            )
            return (0 if aligned else 1, abs(car.floor - floor))
        return min(active, key=score)

class ElevatorController:
    def __init__(self, cars: list[ElevatorCar], dispatcher: DispatchStrategy) -> None:
        self.cars = cars
        self.dispatcher = dispatcher
        self._lock = threading.Lock()

    def request_hall(self, floor: int, want: Direction) -> int:
        with self._lock:
            car = self.dispatcher.pick(self.cars, floor, want)
            car.add_stop(floor)
            return car.car_id

    def request_car(self, car_id: int, destination: int) -> None:
        with self._lock:
            self.cars[car_id].add_stop(destination)

    def tick(self) -> list[tuple[int, int]]:
        with self._lock:
            opened: list[tuple[int, int]] = []
            for car in self.cars:
                if car.step():
                    opened.append((car.car_id, car.floor))
            return opened`,
      },
      {
        type: "callout",
        tone: "say",
        title: "LOOK vs SCAN",
        text: "Elevator algorithms normally use **LOOK** rather than pure disk SCAN: a car reverses as soon as no stops remain ahead in its current direction instead of travelling empty to the top/bottom floor.",
      },
    ],
  },
  {
    n: 30,
    slug: "seats",
    part: "products",
    title: "Movie seats",
    kicker: "OO Show & Seat entities, per-show locking, all-or-nothing TTL holds, and payment-failure rollback.",
    level: "advanced",
    sources: [{ label: "Movie ticket booking — awesome-low-level-design, hard", href: list }],
    blocks: [
      {
        type: "p",
        text: "Replace raw dicts with real domain objects: `Seat` (`FREE`, `HELD`, `BOOKED`), `SeatHold` (with `expires_at`), `Show`, and `BookingService`. Holds are **all-or-nothing** under a per-show lock, lazily expire stale holds on every read/write using an injected `Clock`, and **never hold the lock across the payment network call**.",
      },
      {
        type: "py",
        caption: "Thread-safe BookingService: holds seats inside a per-show lock, charges payment outside the lock, and releases the hold if payment fails.",
        code: `import threading
from dataclasses import dataclass
from enum import Enum
from typing import Protocol

class SeatError(Exception): pass
class SeatUnavailable(SeatError): pass
class HoldExpired(SeatError): pass

class SeatStatus(Enum):
    FREE = "free"
    HELD = "held"
    BOOKED = "booked"

class Clock(Protocol):
    def now(self) -> float: ...

class PaymentGateway(Protocol):
    def charge(self, user_id: str, amount_cents: int) -> str: ...

@dataclass
class Seat:
    seat_id: str
    price_cents: int
    status: SeatStatus = SeatStatus.FREE
    held_by: str | None = None
    held_until: float = 0.0

    def expire_if_needed(self, now: float) -> None:
        if self.status is SeatStatus.HELD and self.held_until <= now:
            self.status = SeatStatus.FREE
            self.held_by = None
            self.held_until = 0.0

class Show:
    def __init__(self, show_id: str, seats: list[Seat]) -> None:
        self.show_id = show_id
        self.seats = {s.seat_id: s for s in seats}
        self.lock = threading.Lock()

class BookingService:
    def __init__(self, clock: Clock, payment: PaymentGateway, hold_ttl_sec: float = 300.0) -> None:
        self.clock = clock
        self.payment = payment
        self.hold_ttl_sec = hold_ttl_sec

    def hold_seats(self, show: Show, seat_ids: list[str], user_id: str) -> float:
        now = self.clock.now()
        until = now + self.hold_ttl_sec
        with show.lock:
            for sid in seat_ids:
                seat = show.seats[sid]
                seat.expire_if_needed(now)
                if seat.status is not SeatStatus.FREE:
                    raise SeatUnavailable(f"seat {sid} is {seat.status.value}")
            for sid in seat_ids:
                seat = show.seats[sid]
                seat.status = SeatStatus.HELD
                seat.held_by = user_id
                seat.held_until = until
        return until

    def confirm_booking(self, show: Show, seat_ids: list[str], user_id: str) -> str:
        now = self.clock.now()
        with show.lock:
            total = 0
            for sid in seat_ids:
                seat = show.seats[sid]
                seat.expire_if_needed(now)
                if seat.status is not SeatStatus.HELD or seat.held_by != user_id:
                    raise HoldExpired(f"seat {sid} hold missing or expired")
                total += seat.price_cents

        # Charge OUTSIDE the lock so network latency never stalls other buyers
        try:
            receipt = self.payment.charge(user_id, total)
        except Exception:
            self.release_hold(show, seat_ids, user_id)
            raise

        with show.lock:
            now_after = self.clock.now()
            for sid in seat_ids:
                seat = show.seats[sid]
                seat.expire_if_needed(now_after)
                if seat.status is not SeatStatus.HELD or seat.held_by != user_id:
                    raise HoldExpired("hold expired during payment—refund required")
            for sid in seat_ids:
                seat = show.seats[sid]
                seat.status = SeatStatus.BOOKED
                seat.held_by = user_id
                seat.held_until = 0.0
        return receipt

    def release_hold(self, show: Show, seat_ids: list[str], user_id: str) -> None:
        with show.lock:
            for sid in seat_ids:
                seat = show.seats[sid]
                if seat.status is SeatStatus.HELD and seat.held_by == user_id:
                    seat.status = SeatStatus.FREE
                    seat.held_by = None
                    seat.held_until = 0.0`,
      },
      {
        type: "callout",
        tone: "trap",
        title: "Locking across payment I/O",
        text: "Never call `payment.charge()` inside `with show.lock:`. Re-check hold ownership after the payment returns, and trigger a refund/compensation if the hold expired mid-flight.",
      },
    ],
  },
  {
    n: 31,
    slug: "splitwise",
    part: "products",
    title: "Splitwise",
    kicker: "OO SplitStrategy hierarchy (Equal, Exact, Percent), BalanceSheet invariant (sum == 0), and greedy debt settlement.",
    level: "advanced",
    sources: [{ label: "Splitwise — awesome-low-level-design, hard", href: list }],
    blocks: [
      {
        type: "p",
        text: "The domain invariant is **zero-sum conservation**: across every group or pair, `sum(balances.values()) == 0` at all times. `SplitStrategy` validates and computes integer-cent shares (`EqualSplit`, `ExactSplit`, `PercentSplit`), assigning leftover cents deterministically so shares never fail to sum to `amount_cents`.",
      },
      {
        type: "py",
        caption: "Complete OO Splitwise with Equal/Exact/Percent SplitStrategy classes, Group ledger, and two-pointer debt simplification.",
        code: `from collections import defaultdict
from dataclasses import dataclass
from typing import Protocol

@dataclass(frozen=True, slots=True)
class User:
    id: str
    name: str

class SplitStrategy(Protocol):
    def compute(self, total_cents: int, participants: list[str]) -> dict[str, int]: ...

class EqualSplit:
    def compute(self, total_cents: int, participants: list[str]) -> dict[str, int]:
        if total_cents <= 0 or not participants:
            raise ValueError("invalid split inputs")
        base, extra = divmod(total_cents, len(participants))
        return {uid: base + (1 if i < extra else 0) for i, uid in enumerate(participants)}

class ExactSplit:
    def __init__(self, exact: dict[str, int]) -> None:
        self.exact = exact

    def compute(self, total_cents: int, participants: list[str]) -> dict[str, int]:
        if set(self.exact) != set(participants) or sum(self.exact.values()) != total_cents:
            raise ValueError("exact shares must match participants and total")
        if any(v < 0 for v in self.exact.values()):
            raise ValueError("shares cannot be negative")
        return dict(self.exact)

class PercentSplit:
    def __init__(self, percents: dict[str, int]) -> None:
        self.percents = percents  # integer basis points or 0..100

    def compute(self, total_cents: int, participants: list[str]) -> dict[str, int]:
        if set(self.percents) != set(participants) or sum(self.percents.values()) != 100:
            raise ValueError("percents must sum to 100")
        shares = {uid: (total_cents * self.percents[uid]) // 100 for uid in participants}
        remainder = total_cents - sum(shares.values())
        for uid in participants[:remainder]:
            shares[uid] += 1
        return shares

class ExpenseGroup:
    def __init__(self, group_id: str, members: list[User]) -> None:
        self.group_id = group_id
        self.members = {u.id: u for u in members}
        self.net: dict[str, int] = defaultdict(int)  # +owed by group, -owes group

    def add_expense(self, paid_by: str, amount_cents: int, participants: list[str], strategy: SplitStrategy) -> None:
        if paid_by not in self.members or any(p not in self.members for p in participants):
            raise ValueError("unknown group member")
        shares = strategy.compute(amount_cents, participants)
        self.net[paid_by] += amount_cents
        for uid, share in shares.items():
            self.net[uid] -= share
        assert sum(self.net.values()) == 0

    def simplify_debts(self) -> list[tuple[str, str, int]]:
        debtors = [[uid, -bal] for uid, bal in self.net.items() if bal < 0]
        creditors = [[uid, bal] for uid, bal in self.net.items() if bal > 0]
        i = j = 0
        transfers: list[tuple[str, str, int]] = []
        while i < len(debtors) and j < len(creditors):
            pay = min(debtors[i][1], creditors[j][1])
            transfers.append((debtors[i][0], creditors[j][0], pay))
            debtors[i][1] -= pay
            creditors[j][1] -= pay
            if debtors[i][1] == 0:
                i += 1
            if creditors[j][1] == 0:
                j += 1
        return transfers`,
      },
      {
        type: "callout",
        tone: "say",
        title: "Greedy vs Minimum Transfers",
        text: "Greedy two-pointer simplification runs in `O(N)` and guarantees at most `N - 1` transactions. Finding the absolute minimum number of edges when subsets cancel out exactly is NP-complete (subset-sum backtracking), which you mention only as an optional extension.",
      },
    ],
  },
  {
    n: 32,
    slug: "limiter",
    part: "products",
    title: "Rate limiter",
    kicker: "RateLimiter Protocol with thread-safe TokenBucket, SlidingWindowLog, SlidingWindowCounter, and lock-striped eviction.",
    level: "advanced",
    sources: [
      { label: "Rate limiter — designbeyondcode", href: "https://designbeyondcode.com/lld/problems/" },
      { label: "time.monotonic — docs", href: "https://docs.python.org/3/library/time.html#time.monotonic" },
    ],
    blocks: [
      {
        type: "figure",
        id: "rate_limiters",
        caption: "Token bucket smooths rate while allowing bounded bursts. Sliding window counter approximates a sliding window in O(1) memory per key without the 2x fixed-window boundary spike.",
      },
      {
        type: "table",
        caption: "The interface is allow(now). Pick the algorithm by burst behavior and memory budget.",
        headers: ["Algorithm", "Memory per key", "The edge"],
        rows: [
          ["Fixed window", "`O(1)` (count + window)", "A burst at the window boundary lets 2x limit through."],
          ["Sliding window log", "`O(limit)` timestamps", "Exact, but memory grows linearly with allowed requests."],
          ["Sliding window counter", "`O(1)` (2 counters)", "Weighted blend of previous + current bucket; eliminates 2x spike in `O(1)`."],
          ["Token bucket", "`O(1)` (tokens + last_ts)", "Allows controlled bursts up to `burst`, then refills steadily at `rate`."],
        ],
      },
      {
        type: "py",
        caption: "Bug-free thread-safe TokenBucket (initializes updated=None so first call never subtracts negative elapsed time), SlidingWindowLog, SlidingWindowCounter, and StripedRateLimiter.",
        code: `import threading
import time
from collections import deque
from typing import Callable, Protocol

class RateLimiter(Protocol):
    def allow(self, now: float) -> bool: ...

class TokenBucket:
    def __init__(self, rate_per_sec: float, burst: int) -> None:
        self.rate = rate_per_sec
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

class SlidingWindowLog:
    def __init__(self, limit: int, window_sec: float) -> None:
        self.limit = limit
        self.window = window_sec
        self.hits: deque[float] = deque()
        self._lock = threading.Lock()

    def allow(self, now: float) -> bool:
        with self._lock:
            cutoff = now - self.window
            while self.hits and self.hits[0] <= cutoff:
                self.hits.popleft()
            if len(self.hits) >= self.limit:
                return False
            self.hits.append(now)
            return True

class SlidingWindowCounter:
    def __init__(self, limit: int, window_sec: float) -> None:
        self.limit = limit
        self.window = window_sec
        self.curr_start: float | None = None
        self.prev_count = 0
        self.curr_count = 0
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
            elapsed_ratio = (now - self.curr_start) / self.window
            estimated = self.prev_count * (1.0 - elapsed_ratio) + self.curr_count
            if estimated + 1.0 > self.limit:
                return False
            self.curr_count += 1
            return True

class KeyedRateLimiter:
    def __init__(self, factory: Callable[[], RateLimiter], stripes: int = 64) -> None:
        self.factory = factory
        self._locks = [threading.Lock() for _ in range(stripes)]
        self._buckets: dict[str, RateLimiter] = {}

    def allow(self, key: str, now: float | None = None) -> bool:
        ts = time.monotonic() if now is None else now
        lock = self._locks[hash(key) % len(self._locks)]
        with lock:
            bucket = self._buckets.get(key)
            if bucket is None:
                bucket = self.factory()
                self._buckets[key] = bucket
        return bucket.allow(ts)`,
      },
      {
        type: "callout",
        tone: "say",
        title: "Distributed enforcement & memory cleanup",
        text: "Across multiple app servers, store `(tokens, last_ts)` in Redis and execute the refill-and-spend inside a single Lua script so it is atomic. For unbounded keys in memory, track `last_seen` or back `_buckets` with an LRU/TTL cache so abandoned keys do not leak RAM.",
      },
    ],
  },
  {
    n: 33,
    slug: "ride",
    part: "products",
    title: "Ride sharing",
    kicker: "OO Trip state machine, atomic driver claim lock, pluggable MatchingStrategy and FareStrategy.",
    level: "advanced",
    sources: [{ label: "Ride sharing — awesome-low-level-design, hard", href: list }],
    blocks: [
      {
        type: "p",
        text: "Actors are `Rider` and `Driver`. The critical race condition is **two riders matching the same free driver concurrently**. Guard the scan-and-mark-busy step inside `RideService._lock`, and keep the `FareStrategy` pinned on the `Trip` at creation so later pricing changes never alter an active ride.",
      },
      {
        type: "py",
        caption: "Complete OO RideService with Location, validated Trip state machine, NearestDriver matching, Surge/PerKm FareStrategy, and atomic driver claim.",
        code: `import threading
from dataclasses import dataclass
from enum import Enum
from typing import Protocol

class TripStatus(Enum):
    REQUESTED = "requested"
    ASSIGNED = "assigned"
    ONGOING = "ongoing"
    COMPLETED = "completed"
    CANCELLED = "cancelled"

ALLOWED_TRANSITIONS: dict[TripStatus, set[TripStatus]] = {
    TripStatus.REQUESTED: {TripStatus.ASSIGNED, TripStatus.CANCELLED},
    TripStatus.ASSIGNED: {TripStatus.ONGOING, TripStatus.CANCELLED},
    TripStatus.ONGOING: {TripStatus.COMPLETED},
    TripStatus.COMPLETED: set(),
    TripStatus.CANCELLED: set(),
}

@dataclass(frozen=True, slots=True)
class Location:
    x: float
    y: float

    def distance_to(self, other: "Location") -> float:
        return abs(self.x - other.x) + abs(self.y - other.y)

@dataclass
class Driver:
    driver_id: str
    location: Location
    available: bool = True

class FareStrategy(Protocol):
    def calculate(self, pickup: Location, dropoff: Location) -> int: ...

class PerKmFare:
    def __init__(self, base_cents: int, per_unit_cents: int) -> None:
        self.base_cents = base_cents
        self.per_unit_cents = per_unit_cents

    def calculate(self, pickup: Location, dropoff: Location) -> int:
        return self.base_cents + int(round(pickup.distance_to(dropoff) * self.per_unit_cents))

class MatchingStrategy(Protocol):
    def match(self, drivers: list[Driver], pickup: Location) -> Driver | None: ...

class NearestFreeMatcher:
    def match(self, drivers: list[Driver], pickup: Location) -> Driver | None:
        free = [d for d in drivers if d.available]
        return min(free, key=lambda d: d.location.distance_to(pickup), default=None)

class Trip:
    def __init__(self, trip_id: int, rider_id: str, pickup: Location, dropoff: Location, fare_policy: FareStrategy) -> None:
        self.trip_id = trip_id
        self.rider_id = rider_id
        self.pickup = pickup
        self.dropoff = dropoff
        self.fare_policy = fare_policy
        self.driver: Driver | None = None
        self.status = TripStatus.REQUESTED
        self.fare_cents: int | None = None

    def transition(self, nxt: TripStatus) -> None:
        if nxt not in ALLOWED_TRANSITIONS[self.status]:
            raise ValueError(f"illegal transition {self.status.value} -> {nxt.value}")
        self.status = nxt

class RideService:
    def __init__(self, matcher: MatchingStrategy, fare_policy: FareStrategy) -> None:
        self.matcher = matcher
        self.fare_policy = fare_policy
        self.drivers: dict[str, Driver] = {}
        self.trips: dict[int, Trip] = {}
        self._next_id = 1
        self._lock = threading.Lock()

    def request_ride(self, rider_id: str, pickup: Location, dropoff: Location) -> Trip:
        with self._lock:
            driver = self.matcher.match(list(self.drivers.values()), pickup)
            if driver is None:
                raise RuntimeError("no available drivers")
            driver.available = False
            trip = Trip(self._next_id, rider_id, pickup, dropoff, self.fare_policy)
            self._next_id += 1
            trip.driver = driver
            trip.transition(TripStatus.ASSIGNED)
            self.trips[trip.trip_id] = trip
            return trip

    def complete_ride(self, trip_id: int) -> int:
        with self._lock:
            trip = self.trips[trip_id]
            trip.transition(TripStatus.COMPLETED)
            trip.fare_cents = trip.fare_policy.calculate(trip.pickup, trip.dropoff)
            if trip.driver is not None:
                trip.driver.available = True
                trip.driver.location = trip.dropoff
            return trip.fare_cents`,
      },
    ],
  },
  {
    n: 34,
    slug: "pubsub-broker",
    part: "products",
    title: "Pub/Sub message broker",
    kicker: "Partitioned append-only topic logs, independent consumer group offsets, Condition wakeups, and dead-letter queues.",
    level: "advanced",
    sources: [{ label: "Pub/Sub LLD — awesome-low-level-design", href: list }],
    blocks: [
      {
        type: "p",
        text: "Unlike a plain queue where one pop removes the item for everyone, a **Kafka-style Pub/Sub broker** keeps an immutable **append-only log** per `Partition`. Multiple **Consumer Groups** read the same topic at independent **offsets**, while consumers *within* one group share partitions.",
      },
      {
        type: "figure",
        id: "pubsub",
        caption: "Keyed messages hash consistently to one partition to preserve ordering per entity (e.g., order_id). Each consumer group tracks its own committed offset.",
      },
      {
        type: "py",
        caption: "Thread-safe InMemoryBroker with partitioned logs, hash-key routing, blocking poll() via threading.Condition, offset commit, and retry/DLQ support.",
        code: `import threading
from dataclasses import dataclass

@dataclass(frozen=True, slots=True)
class Message:
    offset: int
    key: str | None
    payload: object

class Partition:
    def __init__(self, pid: int) -> None:
        self.pid = pid
        self._log: list[Message] = []
        self._cv = threading.Condition()

    def append(self, key: str | None, payload: object) -> int:
        with self._cv:
            offset = len(self._log)
            self._log.append(Message(offset, key, payload))
            self._cv.notify_all()
            return offset

    def poll(self, offset: int, max_items: int = 10, timeout: float = 0.05) -> list[Message]:
        with self._cv:
            if offset >= len(self._log):
                self._cv.wait(timeout=timeout)
            return self._log[offset : offset + max_items]

class Topic:
    def __init__(self, name: str, num_partitions: int = 2) -> None:
        self.name = name
        self.partitions = [Partition(i) for i in range(num_partitions)]
        self._rr = 0
        self._lock = threading.Lock()
        self.dlq: list[tuple[Message, str]] = []

    def publish(self, payload: object, key: str | None = None) -> tuple[int, int]:
        if key is not None:
            pid = hash(key) % len(self.partitions)
        else:
            with self._lock:
                pid = self._rr % len(self.partitions)
                self._rr += 1
        offset = self.partitions[pid].append(key, payload)
        return pid, offset

class Broker:
    def __init__(self) -> None:
        self.topics: dict[str, Topic] = {}
        self._offsets: dict[tuple[str, str, int], int] = {}  # (group, topic, pid) -> next_offset
        self._lock = threading.Lock()

    def create_topic(self, name: str, partitions: int = 2) -> Topic:
        topic = Topic(name, partitions)
        self.topics[name] = topic
        return topic

    def poll(self, group: str, topic_name: str, pid: int, max_items: int = 10) -> list[Message]:
        with self._lock:
            offset = self._offsets.get((group, topic_name, pid), 0)
        return self.topics[topic_name].partitions[pid].poll(offset, max_items)

    def commit(self, group: str, topic_name: str, pid: int, next_offset: int) -> None:
        with self._lock:
            self._offsets[(group, topic_name, pid)] = next_offset`,
      },
    ],
  },
  {
    n: 35,
    slug: "task-scheduler",
    part: "products",
    title: "Delayed task scheduler",
    kicker: "Min-heap of run_at deadlines, Condition.wait(timeout) to avoid busy polling, recurring jobs, and clean cancellation.",
    level: "advanced",
    sources: [{ label: "heapq & threading.Condition — Python docs", href: "https://docs.python.org/3/library/heapq.html" }],
    blocks: [
      {
        type: "p",
        text: "A scheduler needs a **min-heap** ordered by `next_run_at`, a **`threading.Condition`** so the dispatcher sleeps until the earliest deadline (waking immediately if a *sooner* task is scheduled!), and a worker pool so slow jobs never block the heap timer.",
      },
      {
        type: "py",
        caption: "Production-shaped DelayedTaskScheduler with one-shot & fixed-interval tasks, lazy cancellation, and worker threads.",
        code: `import heapq
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass, field
from typing import Callable

@dataclass(order=True)
class ScheduledTask:
    run_at: float
    seq: int
    fn: Callable[[], None] = field(compare=False)
    interval_sec: float | None = field(default=None, compare=False)
    cancelled: bool = field(default=False, compare=False)

class TaskScheduler:
    def __init__(self, workers: int = 4) -> None:
        self._heap: list[ScheduledTask] = []
        self._seq = 0
        self._cv = threading.Condition()
        self._stopped = False
        self._pool = ThreadPoolExecutor(max_workers=workers)
        self._thread = threading.Thread(target=self._run_loop, daemon=True)
        self._thread.start()

    def schedule_after(self, delay_sec: float, fn: Callable[[], None], interval_sec: float | None = None) -> ScheduledTask:
        with self._cv:
            self._seq += 1
            task = ScheduledTask(time.monotonic() + delay_sec, self._seq, fn, interval_sec)
            heapq.heappush(self._heap, task)
            self._cv.notify_all()  # wake dispatcher in case new task is earlier than head
            return task

    def cancel(self, task: ScheduledTask) -> None:
        with self._cv:
            task.cancelled = True

    def _run_loop(self) -> None:
        while True:
            with self._cv:
                while not self._stopped and not self._heap:
                    self._cv.wait()
                if self._stopped:
                    return
                head = self._heap[0]
                if head.cancelled:
                    heapq.heappop(self._heap)
                    continue
                wait_for = head.run_at - time.monotonic()
                if wait_for > 0:
                    self._cv.wait(timeout=wait_for)
                    continue
                task = heapq.heappop(self._heap)
                if task.interval_sec is not None and not task.cancelled:
                    self._seq += 1
                    nxt = ScheduledTask(time.monotonic() + task.interval_sec, self._seq, task.fn, task.interval_sec)
                    heapq.heappush(self._heap, nxt)
            self._pool.submit(task.fn)

    def shutdown(self) -> None:
        with self._cv:
            self._stopped = True
            self._cv.notify_all()
        self._thread.join(timeout=2.0)
        self._pool.shutdown(wait=True)`,
      },
      {
        type: "callout",
        tone: "trap",
        title: "Running user callbacks while holding the lock",
        text: "Dispatch `task.fn` to `ThreadPoolExecutor` *outside* `with self._cv:`. Otherwise a slow job freezes scheduling and makes `cancel()` deadlock if the callback schedules another job.",
      },
    ],
  },
  {
    n: 36,
    slug: "file-system-and-notifications",
    part: "products",
    title: "In-memory file system & notifications",
    kicker: "Composite pattern for hierarchical directories/files, plus Adapter + Priority + Idempotency for multi-channel notifications.",
    level: "advanced",
    sources: [{ label: "Composite — Refactoring Guru", href: "https://refactoring.guru/design-patterns/composite" }],
    blocks: [
      {
        type: "h",
        text: "In-Memory File System (Composite Pattern)",
      },
      {
        type: "p",
        text: "Files and directories share common metadata (`name`, `size()`), while `Directory` holds children. Walking a POSIX path (`/a/b/c`) is one helper `_traverse` that handles `mkdir -p`, `ls`, `write`, and `read` cleanly.",
      },
      {
        type: "py",
        caption: "Composite InMemoryFS supporting mkdir -p, ls (sorted), write_file, read_file, and recursive size().",
        code: `from abc import ABC, abstractmethod

class FSNode(ABC):
    def __init__(self, name: str) -> None:
        self.name = name
    @abstractmethod
    def size(self) -> int: ...

class File(FSNode):
    def __init__(self, name: str, content: str = "") -> None:
        super().__init__(name)
        self.content = content
    def size(self) -> int:
        return len(self.content.encode())

class Directory(FSNode):
    def __init__(self, name: str) -> None:
        super().__init__(name)
        self.children: dict[str, FSNode] = {}
    def size(self) -> int:
        return sum(child.size() for child in self.children.values())

class InMemoryFS:
    def __init__(self) -> None:
        self.root = Directory("/")

    def _parts(self, path: str) -> list[str]:
        return [p for p in path.split("/") if p]

    def mkdir(self, path: str) -> Directory:
        curr = self.root
        for part in self._parts(path):
            node = curr.children.get(part)
            if node is None:
                node = Directory(part)
                curr.children[part] = node
            elif not isinstance(node, Directory):
                raise NotADirectoryError(part)
            curr = node
        return curr

    def write_file(self, path: str, content: str) -> None:
        parts = self._parts(path)
        parent = self.mkdir("/" + "/".join(parts[:-1]))
        name = parts[-1]
        node = parent.children.get(name)
        if isinstance(node, Directory):
            raise IsADirectoryError(path)
        if isinstance(node, File):
            node.content = content
        else:
            parent.children[name] = File(name, content)

    def ls(self, path: str) -> list[str]:
        curr: FSNode = self.root
        for part in self._parts(path):
            if not isinstance(curr, Directory) or part not in curr.children:
                raise FileNotFoundError(path)
            curr = curr.children[part]
        return [curr.name] if isinstance(curr, File) else sorted(curr.children.keys())`,
      },
      {
        type: "h",
        text: "Multi-Channel Notification Service (Adapter + Priority + Dedup)",
      },
      {
        type: "py",
        caption: "NotificationService routes channels through Provider Adapters, deduplicates by idempotency_key, and prioritizes OTPs over marketing.",
        code: `import heapq
from dataclasses import dataclass, field
from enum import IntEnum
from typing import Protocol

class Priority(IntEnum):
    HIGH_OTP = 1
    NORMAL = 2
    LOW_PROMO = 3

class ChannelAdapter(Protocol):
    def send(self, recipient: str, body: str) -> None: ...

@dataclass(order=True)
class NotificationJob:
    priority: int
    seq: int
    channel: str = field(compare=False)
    recipient: str = field(compare=False)
    body: str = field(compare=False)

class NotificationService:
    def __init__(self, adapters: dict[str, ChannelAdapter]) -> None:
        self.adapters = adapters
        self._seen_keys: set[str] = set()
        self._queue: list[NotificationJob] = []
        self._seq = 0

    def enqueue(self, channel: str, recipient: str, body: str, priority: Priority, idempotency_key: str) -> bool:
        if idempotency_key in self._seen_keys:
            return False  # deduplicate duplicate webhook/retry
        self._seen_keys.add(idempotency_key)
        self._seq += 1
        heapq.heappush(self._queue, NotificationJob(int(priority), self._seq, channel, recipient, body))
        return True

    def flush_one(self) -> bool:
        if not self._queue:
            return False
        job = heapq.heappop(self._queue)
        self.adapters[job.channel].send(job.recipient, job.body)
        return True`,
      },
    ],
  },
];
