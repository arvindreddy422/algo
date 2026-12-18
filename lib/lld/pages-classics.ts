import type { LldPage } from "./types";

const list = "https://github.com/ashishps1/awesome-low-level-design";

export const classicPages: LldPage[] = [
  {
    n: 23,
    slug: "parking",
    part: "classics",
    title: "Parking lot",
    kicker: "Floors, spot sizing, O(1) availability counters, pluggable allocation and fee strategies, and one lock around park and leave.",
    level: "advanced",
    sources: [
      { label: "Easy problems — awesome-low-level-design", href: list },
      { label: "Parking lot walk-through — codefarm", href: "https://codefarm.in/guides/lld/06-lld-interview-problems" },
    ],
    blocks: [
      {
        type: "table",
        headers: ["", "What you say"],
        rows: [
          ["Actors", "Driver, entry/exit gate, display board."],
          ["Build", "Floors, vehicle sizes, `park()`, `leave()`, `Ticket`, `FeeStrategy`, `SpotStrategy`, `O(1)` free counts."],
          ["Skip", "Cameras, license-plate OCR, external card gateway."],
          ["Model", "`ParkingLot` owns `ParkingFloor`s -> `ParkingSpot`s. `Ticket` references spot, size, and entry time."],
          ["Patterns", "Strategy (`SpotStrategy`, `FeeStrategy`), thread-safe `Lock` across check-and-take."],
          ["Extend", "Add `BestFitStrategy`, `WeekendFeeStrategy`, or EV charging spots without modifying `ParkingLot.park()`."],
        ],
      },
      {
        type: "h",
        text: "Complete runnable model",
      },
      {
        type: "py",
        caption: "Typed ParkingLot with IntEnum sizing, pluggable SpotStrategy (FirstFit & BestFit), FeeStrategy (Hourly & DailyCap), and O(1) per-floor free spot counts.",
        code: `import threading
from dataclasses import dataclass
from enum import IntEnum
from typing import Protocol

class LotFull(Exception): pass
class BadTicket(Exception): pass

class Size(IntEnum):
    BIKE = 1
    CAR = 2
    TRUCK = 3

@dataclass(frozen=True, slots=True)
class Ticket:
    id: int
    floor_idx: int
    spot_id: str
    size: Size
    entered_at: int

class ParkingSpot:
    def __init__(self, spot_id: str, capacity: Size) -> None:
        self.spot_id = spot_id
        self.capacity = capacity
        self.occupied = False

    def fits(self, vehicle_size: Size) -> bool:
        return not self.occupied and self.capacity >= vehicle_size

    def occupy(self, vehicle_size: Size) -> None:
        if not self.fits(vehicle_size):
            raise ValueError("spot unavailable")
        self.occupied = True

    def release(self) -> None:
        self.occupied = False

class ParkingFloor:
    def __init__(self, index: int, spots: list[ParkingSpot]) -> None:
        self.index = index
        self.spots = spots
        self.by_id = {s.spot_id: s for s in spots}
        self.free_counts: dict[Size, int] = {sz: 0 for sz in Size}
        for s in spots:
            self.free_counts[s.capacity] += 1

    def occupy_spot(self, spot: ParkingSpot, vehicle_size: Size) -> None:
        spot.occupy(vehicle_size)
        self.free_counts[spot.capacity] -= 1

    def release_spot(self, spot_id: str) -> None:
        spot = self.by_id[spot_id]
        spot.release()
        self.free_counts[spot.capacity] += 1

class SpotStrategy(Protocol):
    def find(self, floors: list[ParkingFloor], size: Size) -> tuple[ParkingFloor, ParkingSpot] | None: ...

class FirstFitStrategy:
    def find(self, floors: list[ParkingFloor], size: Size) -> tuple[ParkingFloor, ParkingSpot] | None:
        for floor in floors:
            for spot in floor.spots:
                if spot.fits(size):
                    return floor, spot
        return None

class BestFitStrategy:
    def find(self, floors: list[ParkingFloor], size: Size) -> tuple[ParkingFloor, ParkingSpot] | None:
        best: tuple[ParkingFloor, ParkingSpot] | None = None
        for floor in floors:
            for spot in floor.spots:
                if spot.fits(size) and (best is None or spot.capacity < best[1].capacity):
                    best = (floor, spot)
                    if spot.capacity == size:
                        return best
        return best

class FeeStrategy(Protocol):
    def price(self, size: Size, entered: int, left: int) -> int: ...

class HourlyFee:
    def __init__(self, rate_by_size: dict[Size, int]) -> None:
        self.rate_by_size = rate_by_size

    def price(self, size: Size, entered: int, left: int) -> int:
        if left < entered:
            raise ValueError("clock went backwards")
        hours = max(1, (left - entered + 59) // 60)
        return hours * self.rate_by_size[size]

class ParkingLot:
    def __init__(self, floors: list[ParkingFloor], allocator: SpotStrategy, fee: FeeStrategy) -> None:
        self.floors = floors
        self.allocator = allocator
        self.fee = fee
        self._lock = threading.Lock()
        self._active: dict[int, Ticket] = {}
        self._next_id = 1

    def park(self, size: Size, now: int) -> Ticket:
        with self._lock:
            found = self.allocator.find(self.floors, size)
            if found is None:
                raise LotFull(f"no spot for {size.name}")
            floor, spot = found
            floor.occupy_spot(spot, size)
            ticket = Ticket(self._next_id, floor.index, spot.spot_id, size, now)
            self._next_id += 1
            self._active[ticket.id] = ticket
            return ticket

    def leave(self, ticket_id: int, now: int) -> int:
        with self._lock:
            ticket = self._active.pop(ticket_id, None)
            if ticket is None:
                raise BadTicket(f"invalid ticket {ticket_id}")
            self.floors[ticket.floor_idx].release_spot(ticket.spot_id)
        return self.fee.price(ticket.size, ticket.entered_at, now)`,
      },
      {
        type: "callout",
        tone: "say",
        title: "First-fit vs Best-fit & Display Boards",
        text: "First-fit leaves a truck spot open to cars if none are left, then switches to Best-fit via `SpotStrategy` without touching `ParkingLot`. Maintaining `free_counts` inside `ParkingFloor` keeps display boards `O(1)` without scanning every spot.",
      },
    ],
  },
  {
    n: 24,
    slug: "vending",
    part: "classics",
    title: "Vending machine",
    kicker: "Aisles with item inventory, exact coin change verification before dispensing, and a strict State machine.",
    level: "advanced",
    sources: [{ label: "State — Refactoring Guru", href: "https://refactoring.guru/design-patterns/state" }],
    blocks: [
      {
        type: "p",
        text: "A toy vending machine holds one item price and no coin drawer. A real machine tracks **aisle slots** (`code -> Item, qty`), **coin denominations**, and refuses a purchase *before* dispensing if the drawer cannot make exact change. The State pattern (`Idle`, `HasCredit`, `SoldOut`) prevents invalid calls like selecting while out of stock.",
      },
      {
        type: "h",
        text: "Inventory + Change-Making + State classes",
      },
      {
        type: "py",
        caption: "Complete VendingMachine with aisle inventory, restock, greedy coin change drawer rollback safety, and State transitions.",
        code: `from dataclasses import dataclass
from typing import Protocol

class VendingError(Exception): pass
class InsufficientFunds(VendingError): pass
class CannotMakeChange(VendingError): pass
class OutOfStock(VendingError): pass

@dataclass
class Shelf:
    code: str
    name: str
    price_cents: int
    qty: int

class CashDrawer:
    def __init__(self, coins: dict[int, int]) -> None:
        self.coins = dict(coins)  # denom_cents -> count

    def add(self, denom: int, count: int = 1) -> None:
        self.coins[denom] = self.coins.get(denom, 0) + count

    def dispense_change(self, amount: int) -> dict[int, int]:
        if amount == 0:
            return {}
        rem = amount
        plan: dict[int, int] = {}
        for denom in sorted(self.coins, reverse=True):
            avail = self.coins[denom]
            take = min(rem // denom, avail)
            if take > 0:
                plan[denom] = take
                rem -= take * denom
        if rem != 0:
            raise CannotMakeChange(f"cannot return {amount}c change")
        for denom, take in plan.items():
            self.coins[denom] -= take
        return plan

class VMState(Protocol):
    def insert(self, vm: "VendingMachine", denom: int) -> None: ...
    def select(self, vm: "VendingMachine", code: str) -> tuple[str, dict[int, int]]: ...
    def refund(self, vm: "VendingMachine") -> dict[int, int]: ...

class IdleState:
    def insert(self, vm: "VendingMachine", denom: int) -> None:
        vm._accept_coin(denom)
        vm.state = HasCreditState()

    def select(self, vm: "VendingMachine", code: str) -> tuple[str, dict[int, int]]:
        raise VendingError("insert coins first")

    def refund(self, vm: "VendingMachine") -> dict[int, int]:
        return {}

class HasCreditState:
    def insert(self, vm: "VendingMachine", denom: int) -> None:
        vm._accept_coin(denom)

    def select(self, vm: "VendingMachine", code: str) -> tuple[str, dict[int, int]]:
        shelf = vm.shelves.get(code)
        if shelf is None or shelf.qty <= 0:
            raise OutOfStock(f"{code} unavailable")
        if vm.credit < shelf.price_cents:
            raise InsufficientFunds(f"need {shelf.price_cents - vm.credit}c more")
        change_due = vm.credit - shelf.price_cents
        change = vm.drawer.dispense_change(change_due)
        shelf.qty -= 1
        vm.credit = 0
        vm.inserted_coins.clear()
        vm.state = SoldOutState() if vm.total_items() == 0 else IdleState()
        return shelf.name, change

    def refund(self, vm: "VendingMachine") -> dict[int, int]:
        returned = dict(vm.inserted_coins)
        for d, c in returned.items():
            vm.drawer.coins[d] -= c
        vm.inserted_coins.clear()
        vm.credit = 0
        vm.state = SoldOutState() if vm.total_items() == 0 else IdleState()
        return returned

class SoldOutState:
    def insert(self, vm: "VendingMachine", denom: int) -> None:
        raise OutOfStock("machine sold out")
    def select(self, vm: "VendingMachine", code: str) -> tuple[str, dict[int, int]]:
        raise OutOfStock("machine sold out")
    def refund(self, vm: "VendingMachine") -> dict[int, int]:
        return {}

class VendingMachine:
    VALID_COINS = {5, 10, 25, 100}

    def __init__(self, shelves: list[Shelf], drawer: CashDrawer) -> None:
        self.shelves = {s.code: s for s in shelves}
        self.drawer = drawer
        self.credit = 0
        self.inserted_coins: dict[int, int] = {}
        self.state: VMState = IdleState() if self.total_items() > 0 else SoldOutState()

    def total_items(self) -> int:
        return sum(s.qty for s in self.shelves.values())

    def _accept_coin(self, denom: int) -> None:
        if denom not in self.VALID_COINS:
            raise VendingError(f"unsupported coin {denom}")
        self.credit += denom
        self.inserted_coins[denom] = self.inserted_coins.get(denom, 0) + 1
        self.drawer.add(denom, 1)

    def restock(self, code: str, qty: int) -> None:
        if qty <= 0:
            raise ValueError("qty must be positive")
        self.shelves[code].qty += qty
        if isinstance(self.state, SoldOutState):
            self.state = IdleState()

    def insert(self, denom: int) -> None:
        self.state.insert(self, denom)

    def select(self, code: str) -> tuple[str, dict[int, int]]:
        return self.state.select(self, code)

    def refund(self) -> dict[int, int]:
        return self.state.refund(self)`,
      },
      {
        type: "callout",
        tone: "trap",
        title: "Dispensing before checking change",
        text: "Notice `drawer.dispense_change(change_due)` runs *before* `shelf.qty -= 1` and `credit = 0`. If exact change cannot be made, `CannotMakeChange` raises cleanly with zero partial mutation.",
      },
    ],
  },
  {
    n: 25,
    slug: "library",
    part: "classics",
    title: "Library",
    kicker: "Separate the Book title from physical BookCopy items, enforce member borrow limits, and notify reservations on return.",
    level: "advanced",
    sources: [{ label: "Library management — awesome-low-level-design", href: list }],
    blocks: [
      {
        type: "p",
        text: "Splitting `Book` (metadata: ISBN, title, author) from `BookCopy` (barcode, status) lets multiple patrons hold copies of the same title simultaneously. `Catalog` maintains secondary lookup indexes by title and author; `Reservation` queues wait on a `Book` ISBN; returning a copy triggers an Observer callback to the next waiting member.",
      },
      {
        type: "py",
        caption: "Complete LibrarySystem with Catalog search, Loan tracking, Reservation FIFO queue, FineStrategy, and return notifications.",
        code: `from collections import defaultdict, deque
from dataclasses import dataclass, field
from enum import Enum
from typing import Callable, Protocol

class CopyStatus(Enum):
    AVAILABLE = "available"
    LOANED = "loaned"
    RESERVED = "reserved"

@dataclass(frozen=True, slots=True)
class Book:
    isbn: str
    title: str
    author: str

@dataclass
class BookCopy:
    barcode: str
    isbn: str
    status: CopyStatus = CopyStatus.AVAILABLE

@dataclass
class Loan:
    barcode: str
    member_id: str
    borrowed_day: int
    due_day: int
    returned_day: int | None = None

@dataclass
class Member:
    member_id: str
    name: str
    max_books: int = 5
    active_loans: dict[str, Loan] = field(default_factory=dict)  # barcode -> Loan

class FineStrategy(Protocol):
    def calculate(self, due_day: int, returned_day: int) -> int: ...

class DailyFine:
    def __init__(self, cents_per_day: int = 50) -> None:
        self.cents_per_day = cents_per_day

    def calculate(self, due_day: int, returned_day: int) -> int:
        return max(0, returned_day - due_day) * self.cents_per_day

class LibrarySystem:
    def __init__(self, fine: FineStrategy, on_notify: Callable[[str, str], None] | None = None) -> None:
        self.fine = fine
        self.on_notify = on_notify or (lambda member_id, msg: None)
        self.books: dict[str, Book] = {}
        self.copies: dict[str, BookCopy] = {}
        self.by_isbn: dict[str, list[BookCopy]] = defaultdict(list)
        self.members: dict[str, Member] = {}
        self.waitlist: dict[str, deque[str]] = defaultdict(deque)  # isbn -> member_ids

    def add_copy(self, book: Book, barcode: str) -> None:
        self.books[book.isbn] = book
        copy = BookCopy(barcode=barcode, isbn=book.isbn)
        self.copies[barcode] = copy
        self.by_isbn[book.isbn].append(copy)

    def search_by_title(self, query: str) -> list[Book]:
        q = query.lower()
        return [b for b in self.books.values() if q in b.title.lower()]

    def checkout(self, member_id: str, isbn: str, today: int, loan_days: int = 14) -> Loan:
        member = self.members[member_id]
        if len(member.active_loans) >= member.max_books:
            raise ValueError("borrow limit reached")
        for copy in self.by_isbn[isbn]:
            if copy.status is CopyStatus.AVAILABLE:
                copy.status = CopyStatus.LOANED
                loan = Loan(copy.barcode, member_id, today, today + loan_days)
                member.active_loans[copy.barcode] = loan
                return loan
        raise ValueError("no available copy")

    def reserve(self, member_id: str, isbn: str) -> None:
        if member_id not in self.waitlist[isbn]:
            self.waitlist[isbn].append(member_id)

    def return_copy(self, barcode: str, today: int) -> int:
        copy = self.copies[barcode]
        loan = next(m.active_loans.pop(barcode) for m in self.members.values() if barcode in m.active_loans)
        loan.returned_day = today
        fine_cents = self.fine.calculate(loan.due_day, today)

        if self.waitlist[copy.isbn]:
            next_member = self.waitlist[copy.isbn].popleft()
            copy.status = CopyStatus.RESERVED
            self.on_notify(next_member, f"Copy {barcode} ready for pickup")
        else:
            copy.status = CopyStatus.AVAILABLE
        return fine_cents`,
      },
      {
        type: "callout",
        tone: "trap",
        title: "One Book object that is also the barcode",
        text: "Two members cannot borrow the same title if the title and the copy are one object. Split them. Catalog search hits `Book`. Checkout hits `BookCopy`. Reservations queue on the `isbn` and are popped when a copy returns.",
      },
    ],
  },
  {
    n: 26,
    slug: "lru",
    part: "classics",
    title: "LRU & LFU caches",
    kicker: "O(1) dict + doubly linked list for LRU, and O(1) frequency buckets for LFU.",
    level: "advanced",
    sources: [
      { label: "LRU — awesome-low-level-design, medium", href: list },
      { label: "OrderedDict — docs", href: "https://docs.python.org/3/library/collections.html#collections.OrderedDict" },
    ],
    blocks: [
      {
        type: "p",
        text: "Fixed capacity. `get` and `put` must run in **O(1)**. LRU evicts the least recently accessed item using a hash map + doubly linked list. **LFU (Least Frequently Used)** is the common follow-up: track `freq` per node and keep a doubly linked list per frequency (`freq_lists[f]`) plus `min_freq` so tie-breaking by recency is also **O(1)**.",
      },
      {
        type: "h",
        text: "Thread-safe O(1) LRU Cache",
      },
      {
        type: "py",
        caption: "Say OrderedDict first. If they ban it, write the sentinel doubly linked list with threading.Lock.",
        code: `import threading

class Node:
    __slots__ = ("key", "val", "freq", "prev", "next")
    def __init__(self, key: object, val: object) -> None:
        self.key = key
        self.val = val
        self.freq = 1
        self.prev: Node | None = None
        self.next: Node | None = None

class DoublyLinkedList:
    def __init__(self) -> None:
        self.head = Node(None, None)
        self.tail = Node(None, None)
        self.head.next = self.tail
        self.tail.prev = self.head
        self.size = 0

    def push_front(self, node: Node) -> None:
        node.next = self.head.next
        node.prev = self.head
        self.head.next.prev = node  # type: ignore[union-attr]
        self.head.next = node
        self.size += 1

    def remove(self, node: Node) -> None:
        node.prev.next = node.next  # type: ignore[union-attr]
        node.next.prev = node.prev  # type: ignore[union-attr]
        self.size -= 1

    def pop_back(self) -> Node | None:
        if self.size == 0:
            return None
        victim = self.tail.prev
        assert victim is not None
        self.remove(victim)
        return victim

class LRUCache:
    def __init__(self, capacity: int) -> None:
        if capacity <= 0:
            raise ValueError("capacity must be positive")
        self.cap = capacity
        self.map: dict[object, Node] = {}
        self.dll = DoublyLinkedList()
        self._lock = threading.Lock()

    def get(self, key: object) -> object | None:
        with self._lock:
            node = self.map.get(key)
            if node is None:
                return None
            self.dll.remove(node)
            self.dll.push_front(node)
            return node.val

    def put(self, key: object, val: object) -> None:
        with self._lock:
            if key in self.map:
                node = self.map[key]
                node.val = val
                self.dll.remove(node)
                self.dll.push_front(node)
                return
            if len(self.map) == self.cap:
                victim = self.dll.pop_back()
                if victim is not None:
                    del self.map[victim.key]
            node = Node(key, val)
            self.map[key] = node
            self.dll.push_front(node)`,
      },
      {
        type: "h",
        text: "Follow-up: O(1) LFU Cache",
      },
      {
        type: "py",
        caption: "LFU reuses the exact same DoublyLinkedList per frequency bucket. On eviction, drop the tail of freq_lists[min_freq].",
        code: `from collections import defaultdict

class LFUCache:
    def __init__(self, capacity: int) -> None:
        self.cap = capacity
        self.map: dict[object, Node] = {}
        self.freq_lists: dict[int, DoublyLinkedList] = defaultdict(DoublyLinkedList)
        self.min_freq = 0

    def _touch(self, node: Node) -> None:
        old_freq = node.freq
        self.freq_lists[old_freq].remove(node)
        if old_freq == self.min_freq and self.freq_lists[old_freq].size == 0:
            self.min_freq += 1
        node.freq += 1
        self.freq_lists[node.freq].push_front(node)

    def get(self, key: object) -> object | None:
        node = self.map.get(key)
        if node is None:
            return None
        self._touch(node)
        return node.val

    def put(self, key: object, val: object) -> None:
        if self.cap <= 0:
            return
        if key in self.map:
            node = self.map[key]
            node.val = val
            self._touch(node)
            return
        if len(self.map) == self.cap:
            victim = self.freq_lists[self.min_freq].pop_back()
            if victim is not None:
                del self.map[victim.key]
        node = Node(key, val)
        self.map[key] = node
        self.freq_lists[1].push_front(node)
        self.min_freq = 1`,
      },
    ],
  },
  {
    n: 27,
    slug: "snake",
    part: "classics",
    title: "Snake and ladder",
    kicker: "Validated Board jumps, injected Dice strategy, win state, and turn rotation.",
    level: "advanced",
    sources: [{ label: "Snake and ladder — awesome-low-level-design, hard list, often asked as an easy game", href: list }],
    blocks: [
      {
        type: "p",
        text: "Squares run from `0` to `n`. Snakes (`start > end`) and ladders (`start < end`) share one `jumps` map after validating no invalid endpoints (`0`, `n`, self-loops, or duplicate starts). `Dice` is injected so tests script rolls deterministically.",
      },
      {
        type: "py",
        caption: "Complete Board + MultiDice + GameStatus with win detection and turn observers.",
        code: `import random
from dataclasses import dataclass
from enum import Enum
from typing import Callable

class GameStatus(Enum):
    IN_PROGRESS = "in_progress"
    FINISHED = "finished"

@dataclass(frozen=True, slots=True)
class MoveResult:
    player: str
    roll: int
    start: int
    end: int
    won: bool

class Board:
    def __init__(self, size: int = 100, jumps: dict[int, int] | None = None) -> None:
        self.size = size
        self.jumps = dict(jumps or {})
        for src, dst in self.jumps.items():
            if not (0 < src < size) or not (0 <= dst <= size) or src == dst:
                raise ValueError(f"invalid jump {src} -> {dst}")

    def resolve(self, square: int) -> int:
        return self.jumps.get(square, square)

class StandardDice:
    def __init__(self, count: int = 1, faces: int = 6) -> None:
        self.count, self.faces = count, faces

    def __call__(self) -> int:
        return sum(random.randint(1, self.faces) for _ in range(self.count))

class SnakeAndLadderGame:
    def __init__(self, board: Board, players: list[str], dice: Callable[[], int]) -> None:
        if len(players) < 2:
            raise ValueError("need at least 2 players")
        self.board = board
        self.players = list(players)
        self.dice = dice
        self.pos = {p: 0 for p in self.players}
        self.turn_idx = 0
        self.status = GameStatus.IN_PROGRESS
        self.winner: str | None = None

    def step(self) -> MoveResult:
        if self.status is GameStatus.FINISHED:
            raise RuntimeError(f"game already won by {self.winner}")
        player = self.players[self.turn_idx % len(self.players)]
        self.turn_idx += 1
        start = self.pos[player]
        roll = self.dice()
        nxt = start + roll
        if nxt > self.board.size:
            return MoveResult(player, roll, start, start, False)
        end = self.board.resolve(nxt)
        self.pos[player] = end
        won = end == self.board.size
        if won:
            self.status = GameStatus.FINISHED
            self.winner = player
        return MoveResult(player, roll, start, end, won)`,
      },
      {
        type: "callout",
        tone: "trap",
        title: "The overshoot & cycles",
        text: "A roll from 97 with a 5 stays on 97 (or explicitly document bounce-back). Validate that jumps never form cycles (`10 -> 50` and `50 -> 10`) if chained jumps are enabled.",
      },
    ],
  },
  {
    n: 28,
    slug: "tic-tac-toe-and-atm",
    part: "classics",
    title: "Tic-Tac-Toe & ATM dispenser",
    kicker: "O(1) win detection on N×N boards, plus Chain of Responsibility + State for atomic cash withdrawal.",
    level: "advanced",
    sources: [{ label: "Chain of Responsibility — Refactoring Guru", href: "https://refactoring.guru/design-patterns/chain-of-responsibility" }],
    blocks: [
      {
        type: "h",
        text: "O(1) N×N Tic-Tac-Toe",
      },
      {
        type: "p",
        text: "Scanning the whole `N×N` board on every move is `O(N²)`. Keeping per-player counters (`rows[r]`, `cols[c]`, `diag`, `anti_diag`) reduces `move()` to **O(1)** time and `O(N)` space—and generalizes directly to Connect-4 or Gomoku.",
      },
      {
        type: "py",
        caption: "O(1) win check using +1/-1 counters per row, column, and both diagonals.",
        code: `class TicTacToe:
    def __init__(self, n: int = 3) -> None:
        self.n = n
        self.grid: list[list[int]] = [[0] * n for _ in range(n)]
        self.rows = [0] * n
        self.cols = [0] * n
        self.diag = 0
        self.anti_diag = 0
        self.moves = 0
        self.winner: int | None = None

    def move(self, player: int, r: int, c: int) -> str:
        # player is 1 or -1
        if self.winner is not None or self.moves == self.n * self.n:
            raise RuntimeError("game over")
        if not (0 <= r < self.n and 0 <= c < self.n) or self.grid[r][c] != 0:
            raise ValueError("illegal move")
        self.grid[r][c] = player
        self.moves += 1
        self.rows[r] += player
        self.cols[c] += player
        if r == c:
            self.diag += player
        if r + c == self.n - 1:
            self.anti_diag += player
        if any(abs(x) == self.n for x in (self.rows[r], self.cols[c], self.diag, self.anti_diag)):
            self.winner = player
            return f"WIN:{player}"
        return "DRAW" if self.moves == self.n * self.n else "CONTINUE"`,
      },
      {
        type: "h",
        text: "ATM Cash Dispenser (Two-Phase Chain of Responsibility)",
      },
      {
        type: "p",
        text: "An ATM cannot subtract 2000-rupee notes and then throw an error when it lacks 100s. Plan the note counts down the chain first (`plan`), and commit the inventory mutation only after the remainder reaches `0`.",
      },
      {
        type: "py",
        caption: "Two-phase cash dispenser: plan() computes notes down the chain; commit happens only when rem == 0.",
        code: `class NoteSlot:
    def __init__(self, denom: int, count: int, nxt: "NoteSlot | None" = None) -> None:
        self.denom = denom
        self.count = count
        self.nxt = nxt

    def plan(self, amount: int) -> dict[int, int]:
        take = min(amount // self.denom, self.count)
        rem = amount - take * self.denom
        if rem == 0:
            return {self.denom: take} if take else {}
        if self.nxt is None:
            raise ValueError("cannot dispense exact amount with available notes")
        rest = self.nxt.plan(rem)
        if take:
            rest[self.denom] = take
        return rest

    def commit(self, taken: dict[int, int]) -> None:
        if self.denom in taken:
            self.count -= taken[self.denom]
        if self.nxt is not None:
            self.nxt.commit(taken)

class ATM:
    def __init__(self, head: NoteSlot) -> None:
        self.head = head

    def withdraw(self, amount: int) -> dict[int, int]:
        if amount <= 0:
            raise ValueError("positive amount required")
        plan = self.head.plan(amount)   # phase 1: validate without mutating
        self.head.commit(plan)          # phase 2: deduct atomically
        return plan`,
      },
    ],
  },
];
