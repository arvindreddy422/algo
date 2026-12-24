import type { MachineCodingProblem } from "./machine-coding-types";

export const ladderProblemsPart1: MachineCodingProblem[] = [
  {
    n: 1,
    id: "wallet-ledger",
    tier: "tier-1-warmup",
    title: "Wallet & Double-Entry Ledger",
    levelTag: "Warm-Up · Foundation",
    askedAt: "SDE-1 · FinTech & Product Startups",
    timebox: "25–35 min",
    compoundsFrom: "Basic OOP syntax",
    unlocksNext: "Idempotency keys, integer-cent math, explicit domain errors & clean file split used in Splitwise, Booking & Payments.",
    skills: ["Frozen Dataclass", "Integer Cents", "Domain Exceptions", "Idempotency Key"],
    replacesClones: ["Bank Account", "ATM Cash Dispenser", "Stock Brokerage Cash Balance", "BNPL Credit Ledger"],
    prompt:
      "Design an in-memory Wallet service supporting `create_account`, `credit`, `debit`, and atomic `transfer(from, to, amount_cents, idempotency_key)` with full ledger history and zero negative balances.",
    dailyWorkLink:
      "Mirrors real payment/billing microservices: never use floats for money, enforce invariants inside domain methods, and deduplicate retried network calls via idempotency keys.",
    fileTree: `wallet/
├── errors.py        # InsufficientFunds, AccountNotFound, DuplicateTx
├── models.py        # LedgerEntry (frozen dataclass), Account
├── service.py       # WalletService (create, credit, debit, transfer)
└── test_wallet.py   # Happy path + overdraft + idempotent retry tests`,
    fileRoles: [
      { file: "errors.py", responsibility: "Explicit domain exceptions (never return bare booleans or strings)." },
      { file: "models.py", responsibility: "Immutable `LedgerEntry` records and `Account` entity guarding balance invariants." },
      { file: "service.py", responsibility: "Orchestrates transfers + idempotency map without leaking dict internals." },
    ],
    termsAndMethods: [
      { term: "LedgerEntry", kind: "Class / Model", purpose: "`@dataclass(frozen=True, slots=True)` recording `(tx_id, account_id, delta_cents, created_at)`." },
      { term: "Account", kind: "Class / Model", purpose: "Owns `_balance_cents: int`; exposes `apply(delta)` rejecting `< 0`." },
      { term: "transfer(src, dst, cents, idem_key)", kind: "Method / Signature", purpose: "Validates `cents > 0`, deduplicates `idem_key`, debits `src` and credits `dst` atomically." },
      { term: "InsufficientFunds / DuplicateIdempotency", kind: "Error / Rule", purpose: "Explicit failure types callers/HTTP handlers map to `422` or cached `200`." },
    ],
    codeCaption: "Clean Warm-Up: immutable ledger entries, integer cents, and idempotent atomic transfers.",
    code: `from dataclasses import dataclass

class DomainError(Exception): ...
class InsufficientFunds(DomainError): ...
class AccountNotFound(DomainError): ...
class InvalidAmount(DomainError): ...

@dataclass(frozen=True, slots=True)
class LedgerEntry:
    tx_id: str
    account_id: str
    delta_cents: int

class Account:
    def __init__(self, account_id: str) -> None:
        self.account_id = account_id
        self._balance_cents = 0

    @property
    def balance_cents(self) -> int:
        return self._balance_cents

    def apply(self, delta_cents: int) -> None:
        if self._balance_cents + delta_cents < 0:
            raise InsufficientFunds(f"{self.account_id} balance too low")
        self._balance_cents += delta_cents

class WalletService:
    def __init__(self) -> None:
        self._accounts: dict[str, Account] = {}
        self._ledger: list[LedgerEntry] = []
        self._seen_keys: dict[str, str] = {}  # idempotency_key -> tx_id

    def create_account(self, account_id: str) -> Account:
        acc = self._accounts.setdefault(account_id, Account(account_id))
        return acc

    def credit(self, account_id: str, cents: int, tx_id: str) -> int:
        if cents <= 0:
            raise InvalidAmount("amount must be > 0")
        acc = self._accounts.get(account_id)
        if not acc:
            raise AccountNotFound(account_id)
        acc.apply(cents)
        self._ledger.append(LedgerEntry(tx_id, account_id, cents))
        return acc.balance_cents

    def transfer(self, src_id: str, dst_id: str, cents: int, idem_key: str) -> str:
        if idem_key in self._seen_keys:
            return self._seen_keys[idem_key]
        if cents <= 0 or src_id == dst_id:
            raise InvalidAmount("invalid transfer")
        src, dst = self._accounts.get(src_id), self._accounts.get(dst_id)
        if not src or not dst:
            raise AccountNotFound("missing source or destination")

        src.apply(-cents)
        dst.apply(cents)
        tx_id = f"tx_{len(self._ledger) + 1}"
        self._ledger.extend([
            LedgerEntry(tx_id, src_id, -cents),
            LedgerEntry(tx_id, dst_id, cents),
        ])
        self._seen_keys[idem_key] = tx_id
        return tx_id`,
    testIdeas: [
      "Debit more than balance raises `InsufficientFunds` and leaves both balances untouched.",
      "Replaying `transfer(..., idem_key='k1')` twice transfers money ONLY once and returns the same `tx_id`.",
    ],
    interviewFollowUps: [
      "How do you avoid deadlocks when two concurrent threads transfer `A -> B` and `B -> A` simultaneously? (Lock ordering by `sorted([src_id, dst_id])` — practiced in Tier 4!)",
      "What if the client reuses the same `idem_key` with a *different* amount? (Hash payload and raise `422 Conflict`.)",
    ],
  },
  {
    n: 2,
    id: "transactional-kv",
    tier: "tier-1-warmup",
    title: "Transactional Key-Value Store (BEGIN / COMMIT / ROLLBACK)",
    levelTag: "Warm-Up -> Core",
    askedAt: "Stripe · Databricks · Rippling · Startups",
    timebox: "35–45 min",
    compoundsFrom: "Problem 1 (clean state & explicit errors)",
    unlocksNext: "Delta/overlay layers, sentinel markers (`_DELETED`), and storage abstraction used in Databases & Config engines.",
    skills: ["Stack of Delta Maps", "Sentinel Marker", "Nested Transactions", "Command Dispatch"],
    replacesClones: ["In-Memory Config Store", "Feature Flag Snapshotter", "Undo/Redo Document State"],
    prompt:
      "Build an in-memory Key-Value store supporting `SET`, `GET`, `DELETE`, `COUNT(value)`, plus nested transactions: `BEGIN`, `ROLLBACK` (undo active block), and `COMMIT` (merge active block into parent).",
    dailyWorkLink:
      "Teaches copy-on-write / overlay state isolation (how SQL MVCC snapshots, Git index vs working tree, and OverlayFS container layers work without copying the entire dataset!).",
    fileTree: `kvstore/
├── errors.py        # NoActiveTransaction
├── store.py         # TransactionalKV (overlay stack + _DELETED sentinel)
└── test_store.py    # Nested commit/rollback + delete-inside-tx tests`,
    fileRoles: [
      { file: "errors.py", responsibility: "Raises `NoActiveTransaction` when `COMMIT`/`ROLLBACK` is called at root." },
      { file: "store.py", responsibility: "Maintains `_base: dict` and `_tx_stack: list[dict]` using a unique `_DELETED = object()` sentinel." },
    ],
    termsAndMethods: [
      { term: "_DELETED = object()", kind: "Error / Rule", purpose: "Distinguishes 'key deleted inside tx' from 'key never touched in tx' (so `None` values stay valid!)." },
      { term: "begin() / commit() / rollback()", kind: "Method / Signature", purpose: "Pushes overlay dict; folds delta into parent on commit; pops delta in O(1) on rollback." },
      { term: "get(key) -> Any", kind: "Method / Signature", purpose: "Walks `_tx_stack` top-down, stopping at first hit (`_DELETED` -> `None`), else falls back to `_base`." },
    ],
    codeCaption: "Never copy the whole dictionary on `BEGIN`—stack tiny delta dictionaries with a `_DELETED` sentinel.",
    code: `_DELETED = object()

class NoActiveTransaction(Exception): ...

class TransactionalKV:
    def __init__(self) -> None:
        self._base: dict[str, object] = {}
        self._tx_stack: list[dict[str, object]] = []

    def _target(self) -> dict[str, object]:
        return self._tx_stack[-1] if self._tx_stack else self._base

    def set(self, key: str, value: object) -> None:
        self._target()[key] = value

    def delete(self, key: str) -> None:
        if self._tx_stack:
            self._tx_stack[-1][key] = _DELETED
        else:
            self._base.pop(key, None)

    def get(self, key: str) -> object | None:
        for layer in reversed(self._tx_stack):
            if key in layer:
                val = layer[key]
                return None if val is _DELETED else val
        return self._base.get(key)

    def begin(self) -> None:
        self._tx_stack.append({})

    def rollback(self) -> None:
        if not self._tx_stack:
            raise NoActiveTransaction("nothing to rollback")
        self._tx_stack.pop()

    def commit(self) -> None:
        if not self._tx_stack:
            raise NoActiveTransaction("nothing to commit")
        top = self._tx_stack.pop()
        parent = self._target()
        for k, v in top.items():
            if v is _DELETED and not self._tx_stack:
                parent.pop(k, None)
            else:
                parent[k] = v`,
    testIdeas: [
      "Delete an existing key inside a nested `BEGIN`, verify `GET` returns `None`, then `ROLLBACK` and verify the original value returns.",
      "Outer `BEGIN` sets `a=1`, inner `BEGIN` sets `a=2` and `COMMIT`s, then outer `ROLLBACK`s -> `a` reverts cleanly.",
    ],
    interviewFollowUps: [
      "How do you support `COUNT(value)` in `O(1)` time instead of scanning all keys? (Maintain parallel `value -> count` delta maps per transaction frame.)",
      "How would you persist commits durably to disk? (Append committed mutations to an append-only WAL before folding into `_base`.)",
    ],
  },
  {
    n: 3,
    id: "connect-four-board",
    tier: "tier-1-warmup",
    title: "Connect Four (2D Grid Engine, Turns & Win Check)",
    levelTag: "Warm-Up · Hello Interview Flagship",
    askedAt: "Hello Interview · Google · Meta · Startups",
    timebox: "35–45 min",
    compoundsFrom: "Problem 1 (clean entities + explicit domain errors)",
    unlocksNext: "Decoupling pure game/board rules from I/O, O(1) incremental win-checks, and undo history.",
    skills: ["2D Grid State", "Pure Rule Engine", "O(1) Win Vector Check", "Decoupled I/O"],
    replacesClones: ["Tic-Tac-Toe", "Snake & Ladder", "Chess Move Validator", "Minesweeper", "Blackjack"],
    prompt:
      "Design an extensible Connect Four game (`rows=6, cols=7, win_len=4`) supporting `drop_disc(col)`, full-column & out-of-bounds rejections, turn alternation, draw detection, and win detection without scanning the whole board on every move.",
    dailyWorkLink:
      "Hello Interview's canonical OOD opener: teaches keeping pure domain state & validation completely separate from CLI/HTTP presentation so unit tests run instantaneously.",
    fileTree: `connect_four/
├── errors.py        # InvalidColumn, ColumnFull, GameOverError
├── board.py         # Board (2D grid, drop, 4-axis ray check)
├── game.py          # ConnectFourGame (turns, status, move history)
└── test_game.py     # Horizontal, vertical, diagonal win & draw tests`,
    fileRoles: [
      { file: "board.py", responsibility: "Owns grid dimensions, gravity drop row lookup, and O(win_len) directional line counting." },
      { file: "game.py", responsibility: "Tracks current player, `GameStatus` (`IN_PROGRESS`, `WON`, `DRAW`), and rejects moves after game end." },
    ],
    termsAndMethods: [
      { term: "Board.drop(col, player) -> int", kind: "Method / Signature", purpose: "Finds lowest empty row in `col`, places disc, returns `row` (raises `ColumnFull` if full)." },
      { term: "Board.check_win(r, c, player)", kind: "Method / Signature", purpose: "Scans 4 direction pairs (`(0,1)`, `(1,0)`, `(1,1)`, `(1,-1)`) outward from `(r, c)` in `O(win_len)`." },
      { term: "GameStatus(Enum)", kind: "Class / Model", purpose: "`IN_PROGRESS | WON | DRAW` — prevents playing after victory." },
    ],
    codeCaption: "Hello Interview style: KISS + composition + O(win_len) check from the last dropped cell only.",
    code: `from enum import Enum

class ColumnFull(Exception): ...
class GameOver(Exception): ...

class GameStatus(Enum):
    IN_PROGRESS = "in_progress"
    WON = "won"
    DRAW = "draw"

class Board:
    def __init__(self, rows: int = 6, cols: int = 7, win_len: int = 4) -> None:
        self.rows, self.cols, self.win_len = rows, cols, win_len
        self.grid: list[list[str | None]] = [[None] * cols for _ in range(rows)]
        self._moves = 0

    def drop(self, col: int, disc: str) -> tuple[int, bool]:
        if not (0 <= col < self.cols):
            raise IndexError(f"bad col {col}")
        for r in range(self.rows - 1, -1, -1):
            if self.grid[r][col] is None:
                self.grid[r][col] = disc
                self._moves += 1
                return r, self._is_win(r, col, disc)
        raise ColumnFull(f"column {col} is full")

    def _is_win(self, r: int, c: str | int, disc: str) -> bool:
        col = int(c)
        for dr, dc in ((0, 1), (1, 0), (1, 1), (1, -1)):
            count = 1
            for sign in (1, -1):
                nr, nc = r + dr * sign, col + dc * sign
                while 0 <= nr < self.rows and 0 <= nc < self.cols and self.grid[nr][nc] == disc:
                    count += 1
                    nr += dr * sign
                    nc += dc * sign
            if count >= self.win_len:
                return True
        return False`,
    testIdeas: [
      "Diagonal win of 4 detects victory immediately and subsequent `drop()` raises `GameOver`.",
      "Dropping into a full column raises `ColumnFull` without flipping the active player's turn!",
    ],
    interviewFollowUps: [
      "How do you support `undo()`? (Store `(row, col, prev_player)` on a stack; pop and set `grid[row][col] = None`.)",
      "How does this generalize to Tic-Tac-Toe or Chess? (Board owns cell placement + legal-move validator; Game owns turn & state.)",
    ],
  },
  {
    n: 4,
    id: "pricing-cart-engine",
    tier: "tier-2-structure",
    title: "Shopping Cart & Pluggable Pricing Rules",
    levelTag: "Core · Multi-File & SOLID",
    askedAt: "Amazon · Shopify · Razorpay · Flipkart",
    timebox: "45 min",
    compoundsFrom: "Problems 1–2 (integer cents + clean models)",
    unlocksNext: "`Protocol` interfaces, Open-Closed Strategy chaining, and splitting `models/` + `rules/` + `service.py`.",
    skills: ["Protocol / ABC", "Open-Closed Principle", "Strategy Chaining", "Multi-File Layout"],
    replacesClones: ["Amazon Online Shopping Cart", "Restaurant Billing", "SaaS Coupon & Tax Engine"],
    prompt:
      "Design a Cart & Checkout pricing engine supporting item quantities, stackable/ordered pricing rules (`PercentOff`, `FlatCouponWithMinSpend`, `BuyXGetYFree`), and itemized line breakdown without `if/elif` spaghetti.",
    dailyWorkLink:
      "Every e-commerce/SaaS billing service relies on composable pricing pipelines where adding a new promo type adds ONE class without editing checkout core.",
    fileTree: `checkout/
├── models.py        # CartItem, MoneyLine, Invoice
├── rules.py         # PricingRule(Protocol), PercentOff, MinSpendFlat, BogoRule
├── engine.py        # PricingEngine (applies ordered rules cleanly)
└── test_checkout.py # Stacking order + floor-at-zero tests`,
    fileRoles: [
      { file: "models.py", responsibility: "Pure data models (`CartItem`, `PriceContext`, `Invoice`)." },
      { file: "rules.py", responsibility: "Defines `PricingRule` `Protocol` and self-contained discount classes." },
      { file: "engine.py", responsibility: "Iterates injected rules (`list[PricingRule]`)—zero knowledge of concrete coupons." },
    ],
    termsAndMethods: [
      { term: "PricingRule (Protocol)", kind: "Protocol / ABC", purpose: "`def apply(self, ctx: PriceContext) -> int` returning discount cents." },
      { term: "PriceContext", kind: "Class / Model", purpose: "Carries `items`, `subtotal_cents`, and running `remaining_cents`." },
      { term: "PricingEngine.quote(items)", kind: "Method / Signature", purpose: "Runs rules in deterministic order, clamps total `>= 0`, returns `Invoice`." },
    ],
    codeCaption: "OCP in action: `PricingEngine` never inspects coupon types—every new promotion is a standalone class.",
    code: `from dataclasses import dataclass
from typing import Protocol

@dataclass(frozen=True, slots=True)
class CartItem:
    sku: str
    unit_cents: int
    qty: int

@dataclass(frozen=True, slots=True)
class Invoice:
    subtotal_cents: int
    discount_cents: int
    total_cents: int

class PricingRule(Protocol):
    name: str
    def discount_cents(self, items: list[CartItem], current_cents: int) -> int: ...

class PercentOff:
    def __init__(self, pct: int) -> None:
        self.name = f"{pct}%_OFF"
        self.pct = pct

    def discount_cents(self, items: list[CartItem], current_cents: int) -> int:
        return (current_cents * self.pct) // 100

class FlatOffMinSpend:
    def __init__(self, min_cents: int, off_cents: int) -> None:
        self.name = f"FLAT_{off_cents}"
        self.min_cents = min_cents
        self.off_cents = off_cents

    def discount_cents(self, items: list[CartItem], current_cents: int) -> int:
        return self.off_cents if current_cents >= self.min_cents else 0

class PricingEngine:
    def __init__(self, rules: list[PricingRule]) -> None:
        self._rules = rules

    def quote(self, items: list[CartItem]) -> Invoice:
        subtotal = sum(i.unit_cents * i.qty for i in items)
        running = subtotal
        for rule in self._rules:
            off = min(running, max(0, rule.discount_cents(items, running)))
            running -= off
        return Invoice(subtotal, subtotal - running, running)`,
    testIdeas: [
      "Flat discount larger than subtotal clamps total cleanly at `0` (never negative).",
      "Verify stacking order (`PercentOff` then `FlatOff` vs reverse) produces deterministic results.",
    ],
    interviewFollowUps: [
      "How do you handle mutually exclusive coupons or 'best discount for user' selection? (Group rules by `stackable: bool` and pick `max` among non-stackable rules.)",
    ],
  },
  {
    n: 5,
    id: "parking-lot-multifile",
    tier: "tier-2-structure",
    title: "Parking Lot & Amazon Locker (Spatial Sizing + Strategies)",
    levelTag: "Core · Classic OOD",
    askedAt: "Hello Interview · PracHub · Uber · Amazon",
    timebox: "45–60 min",
    compoundsFrom: "Problems 1 & 4 (domain errors + Protocol strategies)",
    unlocksNext: "Multi-entity ownership (`Facility -> Zone -> Slot`), O(1) counters, and separating allocation from billing/PINs.",
    skills: ["Composition Hierarchy", "IntEnum Sizing", "Dual Strategies", "O(1) Availability"],
    replacesClones: ["Parking Lot", "Amazon Package Locker", "Car Rental Fleet", "Train Platform Manager", "Vending Machine"],
    prompt:
      "Design a multi-floor Parking Lot with vehicle sizes (`BIKE`, `CAR`, `TRUCK`), O(1) free-spot display counts per floor, pluggable spot allocation (`FirstFit`, `BestFit`), and pluggable fee calculation (`Hourly`, `DailyCap`).",
    dailyWorkLink:
      "Teaches clean domain separation (`domain/`, `strategies/`, `service.py`) used in warehouse slot allocation, cloud VM placement, and billing engines.",
    fileTree: `parking_lot/
├── domain/
│   ├── enums.py         # VehicleSize(IntEnum)
│   ├── spot.py          # ParkingSpot, ParkingFloor (maintains free_counts)
│   └── ticket.py        # Ticket (frozen dataclass)
├── strategies/
│   ├── allocation.py    # SpotStrategy, FirstFitStrategy, BestFitStrategy
│   └── pricing.py       # FeeStrategy, HourlyFee, DailyCapFee
├── errors.py            # LotFull, BadTicket
└── lot_service.py       # ParkingLot (Thread-safe park & leave)`,
    fileRoles: [
      { file: "domain/", responsibility: "Models and entity invariants (`ParkingSpot.occupy()`, `ParkingFloor` O(1) counters)." },
      { file: "strategies/", responsibility: "Swappable algorithms for placement and billing—injected via constructor." },
      { file: "lot_service.py", responsibility: "Coordinates `park()` and `leave()` under one `threading.RLock()`." },
    ],
    termsAndMethods: [
      { term: "VehicleSize(IntEnum)", kind: "Class / Model", purpose: "`BIKE=1, CAR=2, TRUCK=3` so `spot.capacity >= vehicle.size` works naturally." },
      { term: "SpotStrategy.find_spot()", kind: "Protocol / ABC", purpose: "Returns `(floor_idx, ParkingSpot)` or `None`—isolated from `ParkingLot`." },
      { term: "FeeStrategy.calculate()", kind: "Protocol / ABC", purpose: "Takes `(ticket, exited_at)` and returns integer cents." },
    ],
    codeCaption: "Clean composition + injected strategies: adding EV spots or weekend pricing touches zero existing classes.",
    code: `from dataclasses import dataclass
from enum import IntEnum
from typing import Protocol

class LotFull(Exception): ...
class Size(IntEnum):
    BIKE = 1
    CAR = 2
    TRUCK = 3

@dataclass(frozen=True, slots=True)
class Ticket:
    ticket_id: str
    floor_idx: int
    spot_id: str
    entered_at: int

class Spot:
    def __init__(self, spot_id: str, size: Size) -> None:
        self.spot_id, self.size, self.occupied = spot_id, size, False

    def fits(self, req: Size) -> bool:
        return not self.occupied and self.size >= req

class SpotStrategy(Protocol):
    def pick(self, floors: list[list[Spot]], req: Size) -> tuple[int, Spot] | None: ...

class BestFitStrategy:
    def pick(self, floors: list[list[Spot]], req: Size) -> tuple[int, Spot] | None:
        best: tuple[int, Spot] | None = None
        for idx, spots in enumerate(floors):
            for s in spots:
                if s.fits(req) and (best is None or s.size < best[1].size):
                    best = (idx, s)
        return best`,
    testIdeas: [
      "`BestFitStrategy` puts a `BIKE` in a `BIKE` spot rather than wasting a `TRUCK` spot.",
      "Leaving frees the spot, increments floor availability count, and rejects double-exit on the same ticket.",
    ],
    interviewFollowUps: [
      "How do you make `find_spot` O(1) instead of scanning all spots? (Keep a min-heap or `deque` of free spot IDs per `(floor, Size)` bucket.)",
      "How does this morph into **Amazon Locker** in 3 minutes? (Rename `Spot -> Compartment`, `Ticket -> PickupCode(pin, expires_at)`, add `EMPTY -> RESERVED -> OCCUPIED -> EXPIRED`.)",
    ],
  },
  {
    n: 6,
    id: "async-logging-framework",
    tier: "tier-2-structure",
    title: "Logging Framework (Filter Chain + Formatter + Multi-Sink)",
    levelTag: "Core · PracHub & LLDMastery Classic",
    askedAt: "PracHub · LLDMastery · Atlassian · Datadog",
    timebox: "45 min",
    compoundsFrom: "Problem 4 (Protocol composition + multi-file pipelines)",
    unlocksNext: "Chain of Responsibility (`LevelFilter`), Formatter (`JSON`/`Text`), and non-blocking multi-sink routing.",
    skills: ["Chain / Pipeline", "Observer / Sinks", "Formatter Protocol", "Thread-Safe Queue"],
    replacesClones: ["Logging Framework", "Metrics Emitter", "Audit Event Pipeline", "Notification Router"],
    prompt:
      "Design an extensible Logging Framework supporting log levels (`DEBUG < INFO < WARN < ERROR`), per-sink level thresholds, pluggable formatters (`PlainText`, `JSON`), and multiple output sinks (`ConsoleSink`, `FileSink`, `MemorySink`) without blocking caller threads on slow I/O.",
    dailyWorkLink:
      "Mirrors real structured logging (`slog`, `structlog`, OpenTelemetry log pipelines) used in every production backend service.",
    fileTree: `logger/
├── levels.py        # LogLevel(IntEnum)
├── record.py        # LogRecord (frozen dataclass: ts, level, msg, fields)
├── formatters.py    # Formatter(Protocol), JsonFormatter, TextFormatter
├── sinks.py         # Sink(Protocol), ConsoleSink, RingBufferSink
└── logger.py        # Logger (level guard + fan-out to sinks)`,
    fileRoles: [
      { file: "formatters.py", responsibility: "Transforms `LogRecord` to string/JSON independently of where bytes are written." },
      { file: "sinks.py", responsibility: "Each `Sink` owns its own `min_level`, `Formatter`, and thread-safe `write()` lock." },
    ],
    termsAndMethods: [
      { term: "LogLevel(IntEnum)", kind: "Class / Model", purpose: "`DEBUG=10, INFO=20, WARN=30, ERROR=40` for clean `record.level >= sink.min_level`." },
      { term: "Formatter.format(record)", kind: "Protocol / ABC", purpose: "Decouples serialization format from destination sink." },
      { term: "Sink.emit(record)", kind: "Protocol / ABC", purpose: "Filters by sink threshold, formats, and writes safely under sink lock." },
    ],
    codeCaption: "Clean separation: `Logger` fans out `LogRecord`s; each `Sink` owns its own level, formatter, and lock.",
    code: `import json, threading
from dataclasses import dataclass, field
from enum import IntEnum
from typing import Protocol

class LogLevel(IntEnum):
    DEBUG, INFO, WARN, ERROR = 10, 20, 30, 40

@dataclass(frozen=True, slots=True)
class LogRecord:
    level: LogLevel
    message: str
    fields: dict[str, object] = field(default_factory=dict)

class Formatter(Protocol):
    def format(self, rec: LogRecord) -> str: ...

class JsonFormatter:
    def format(self, rec: LogRecord) -> str:
        return json.dumps({"level": rec.level.name, "msg": rec.message, **rec.fields})

class Sink(Protocol):
    min_level: LogLevel
    def write(self, rec: LogRecord) -> None: ...

class MemorySink:
    def __init__(self, min_level: LogLevel, fmt: Formatter) -> None:
        self.min_level, self._fmt = min_level, fmt
        self._lock = threading.Lock()
        self.lines: list[str] = []

    def write(self, rec: LogRecord) -> None:
        if rec.level < self.min_level:
            return
        line = self._fmt.format(rec)
        with self._lock:
            self.lines.append(line)

class Logger:
    def __init__(self, root_level: LogLevel, sinks: list[Sink]) -> None:
        self._level, self._sinks = root_level, sinks

    def log(self, level: LogLevel, msg: str, **fields: object) -> None:
        if level < self._level:
            return
        rec = LogRecord(level, msg, fields)
        for sink in self._sinks:
            sink.write(rec)`,
    testIdeas: [
      "`ConsoleSink(INFO)` receives `INFO`/`ERROR` while `ErrorFileSink(ERROR)` receives only `ERROR`.",
      "Swapping `TextFormatter` for `JsonFormatter` requires zero changes to `Logger`.",
    ],
    interviewFollowUps: [
      "What happens if disk I/O stalls on `FileSink`? (Push `LogRecord` to a bounded `queue.Queue` and flush on a background worker thread with drop/backpressure policy!)",
    ],
  },
  {
    n: 7,
    id: "ttl-lru-cache",
    tier: "tier-3-concurrency",
    title: "Thread-Safe TTL LRU Cache (Injected Clock + O(1) DLL)",
    levelTag: "Core -> Advanced · Concurrency",
    askedAt: "Google · Meta · Rubrik · Rippling",
    timebox: "45–60 min",
    compoundsFrom: "Problems 2 & 5 (O(1) state + thread safety)",
    unlocksNext: "Deterministic `clock()` injection for testing time/TTLs without `time.sleep()`, plus `RLock` safety.",
    skills: ["Doubly-Linked List", "Injected Clock", "RLock Thread Safety", "Lazy TTL Eviction"],
    replacesClones: ["LRU Cache", "LFU Cache", "In-Memory Session Store"],
    prompt:
      "Implement a bounded `capacity` LRU Cache with per-entry `ttl_seconds`, thread-safe `get(key)` and `put(key, value, ttl)`, O(1) operations, and deterministic unit tests without sleeping.",
    dailyWorkLink:
      "Clock injection (`clock: Callable[[], float] = time.monotonic`) is a golden backend testing habit for auth tokens, caches, rate limiters, and circuit breakers.",
    fileTree: `cache/
├── node.py          # _Node (key, val, expires_at, prev, next)
├── dll.py           # _DoublyLinkedList (append_front, pop_tail, remove)
├── ttl_lru.py       # TTLLRUCache (RLock + clock injection + O(1) map)
└── test_ttl_lru.py  # FakeClock tests (no flaky time.sleep!)`,
    fileRoles: [
      { file: "dll.py", responsibility: "Sentinel head/tail doubly-linked list eliminating null-pointer edge cases." },
      { file: "ttl_lru.py", responsibility: "Combines `dict[K, _Node]` + DLL + `threading.RLock()` + lazy expiration on `get`." },
    ],
    termsAndMethods: [
      { term: "clock: Callable[[], float]", kind: "Protocol / ABC", purpose: "Defaults to `time.monotonic`; tests pass `fake_clock.now` to advance time instantly." },
      { term: "get(key) -> V | None", kind: "Method / Signature", purpose: "Checks expiry first (deletes if expired), else promotes node to MRU front in O(1)." },
      { term: "put(key, val, ttl_s)", kind: "Method / Signature", purpose: "Updates or inserts at front; evicts LRU tail when `len == capacity`." },
    ],
    codeCaption: "Injecting `clock` makes every time-dependent test 100% fast and deterministic.",
    code: `import threading, time
from collections.abc import Callable

class _Node:
    __slots__ = ("key", "val", "exp", "prev", "next")
    def __init__(self, key: str = "", val: object = None, exp: float = 0.0) -> None:
        self.key, self.val, self.exp = key, val, exp
        self.prev: _Node | None = None
        self.next: _Node | None = None

class TTLLRUCache:
    def __init__(self, capacity: int, clock: Callable[[], float] = time.monotonic) -> None:
        self._cap = capacity
        self._clock = clock
        self._lock = threading.RLock()
        self._map: dict[str, _Node] = {}
        self._head, self._tail = _Node(), _Node()
        self._head.next, self._tail.prev = self._tail, self._head

    def _unlink(self, node: _Node) -> None:
        assert node.prev and node.next
        node.prev.next, node.next.prev = node.next, node.prev

    def _push_front(self, node: _Node) -> None:
        node.next, node.prev = self._head.next, self._head
        assert self._head.next
        self._head.next.prev = node
        self._head.next = node

    def get(self, key: str) -> object | None:
        with self._lock:
            node = self._map.get(key)
            if not node:
                return None
            if self._clock() >= node.exp:
                self._unlink(node)
                del self._map[key]
                return None
            self._unlink(node)
            self._push_front(node)
            return node.val

    def put(self, key: str, val: object, ttl_s: float) -> None:
        with self._lock:
            if key in self._map:
                self._unlink(self._map[key])
                del self._map[key]
            elif len(self._map) >= self._cap:
                lru = self._tail.prev
                assert lru and lru is not self._head
                self._unlink(lru)
                del self._map[lru.key]
            node = _Node(key, val, self._clock() + ttl_s)
            self._map[key] = node
            self._push_front(node)`,
    testIdeas: [
      "Advance `fake_clock` past `ttl_s` -> `get()` returns `None` and frees capacity.",
      "Verify `get(k1)` refreshes `k1` recency so `k2` is evicted next, not `k1`.",
    ],
    interviewFollowUps: [
      "Why `time.monotonic()` instead of `time.time()`? (`time.time()` can jump backward on NTP clock sync!)",
      "How do you reduce lock contention across 64 cores? (Shard into `N` independent cache buckets hashed by `hash(key) % N`.)",
    ],
  },
  {
    n: 8,
    id: "rate-limiter",
    tier: "tier-3-concurrency",
    title: "Pluggable Rate Limiter (Token Bucket + Striped Locks)",
    levelTag: "Advanced · Concurrency & Protocols",
    askedAt: "Hello Interview · Stripe · Cloudflare · Uber",
    timebox: "45–60 min",
    compoundsFrom: "Problems 4 & 7 (Strategy Protocol + injected clock + sharded locking)",
    unlocksNext: "Per-key striped concurrency (avoiding a global bottleneck lock) and structured `AllowResult` API responses.",
    skills: ["Token Bucket", "Sliding Window", "Striped Locks", "Clock Injection"],
    replacesClones: ["API Gateway Limiter", "Leaky Bucket", "Sliding Window Counter", "Tenant Quota Enforcer"],
    prompt:
      "Build a thread-safe Rate Limiter supporting multiple algorithms (`TokenBucket` and `SlidingWindowLog`) per `client_id`, returning `(allowed, remaining, retry_after_ms)` without one global lock blocking unrelated users.",
    dailyWorkLink:
      "Maps directly to API gateway middleware (`X-RateLimit-Remaining`, `Retry-After`) and Redis Lua rate-limit scripts.",
    fileTree: `ratelimiter/
├── types.py         # AllowResult (allowed, remaining, retry_after_ms)
├── algorithms.py    # LimiterAlgo(Protocol), TokenBucket, SlidingWindowLog
├── limiter.py       # RateLimiter (striped locks by client_id hash)
└── test_limiter.py  # Burst + refill + multi-thread stress tests`,
    fileRoles: [
      { file: "types.py", responsibility: "Clean `AllowResult` DTO so callers get HTTP header metadata." },
      { file: "algorithms.py", responsibility: "Implements `TokenBucket` (O(1) memory) and `SlidingWindowLog` (exact burst)." },
      { file: "limiter.py", responsibility: "Routes each `client_id` to one of 64 striped locks for high concurrency." },
    ],
    termsAndMethods: [
      { term: "AllowResult", kind: "Class / Model", purpose: "`@dataclass(frozen=True)`: `(allowed: bool, remaining: int, retry_after_ms: int)`." },
      { term: "allow(client_id, cost=1)", kind: "Method / Signature", purpose: "Refills bucket based on `clock() - last_ts`, checks tokens, updates state under striped lock." },
      { term: "64 Striped Locks", kind: "Error / Rule", purpose: "`self._locks[hash(client_id) % 64]` prevents User A from blocking User B." },
    ],
    codeCaption: "Token Bucket with lazy refill + striped locking + deterministic clock.",
    code: `import threading, time
from dataclasses import dataclass
from collections.abc import Callable

@dataclass(frozen=True, slots=True)
class AllowResult:
    allowed: bool
    remaining: int
    retry_after_ms: int

class _Bucket:
    __slots__ = ("tokens", "last_ts")
    def __init__(self, cap: float, now: float) -> None:
        self.tokens, self.last_ts = cap, now

class TokenBucketLimiter:
    def __init__(
        self, capacity: int, refill_per_sec: float,
        clock: Callable[[], float] = time.monotonic, stripes: int = 64
    ) -> None:
        self._cap = float(capacity)
        self._rate = refill_per_sec
        self._clock = clock
        self._locks = [threading.Lock() for _ in range(stripes)]
        self._buckets: dict[str, _Bucket] = {}

    def allow(self, client_id: str, cost: int = 1) -> AllowResult:
        lock = self._locks[hash(client_id) % len(self._locks)]
        with lock:
            now = self._clock()
            b = self._buckets.setdefault(client_id, _Bucket(self._cap, now))
            elapsed = max(0.0, now - b.last_ts)
            b.tokens = min(self._cap, b.tokens + elapsed * self._rate)
            b.last_ts = now
            if b.tokens >= cost:
                b.tokens -= cost
                return AllowResult(True, int(b.tokens), 0)
            wait_s = (cost - b.tokens) / self._rate
            return AllowResult(False, int(b.tokens), int(wait_s * 1000) + 1)`,
    testIdeas: [
      "Burst up to `capacity` succeeds; `capacity + 1` returns `allowed=False` with accurate `retry_after_ms`.",
      "Advancing `fake_clock` by `1 / refill_per_sec` restores 1 token cleanly.",
    ],
    interviewFollowUps: [
      "How do you migrate this from single-process Python memory to 20 API Pods? (Move state + refill math into an atomic **Redis Lua script** using Redis `TIME`.)",
      "Why does Fixed Window Counter allow a 2x burst at boundary `:59`–`:01` while Sliding Window / Token Bucket avoids it?",
    ],
  },
];
