import type { LldPage } from "./types";

const guru = "https://refactoring.guru/design-patterns";

export const patternPages: LldPage[] = [
  {
    n: 14,
    slug: "strategy",
    part: "patterns",
    title: "Strategy is a swapped algorithm",
    kicker: "Pricing, matching, shipping, a fee, a split. Same shape as the cart.",
    level: "core",
    sources: [{ label: "Strategy — Refactoring Guru", href: `${guru}/strategy` }],
    blocks: [
      {
        type: "p",
        text: "You already wrote this as PercentOff. The name matters only so you can point at it. The algorithm is an object the owner calls. Swapping it does not edit the owner. Retype the cart before you invent a class hierarchy of products.",
      },
      {
        type: "table",
        caption: "If you cannot fill the middle column, you do not need the pattern.",
        headers: ["System", "What varies", "Class that stays closed"],
        rows: [
          ["Parking", "Hourly fee, daily cap, weekend rate", "Lot.park"],
          ["Ride", "Base fare, per-km, airport flat", "Trip"],
          ["Splitwise", "Equal, exact, percent", "The balance map"],
          ["Elevator", "Nearest car, least loaded", "The SCAN move"],
          ["Rate limit", "Token bucket, fixed window", "The middleware that calls allow"],
        ],
      },
      {
        type: "callout",
        tone: "trap",
        title: "A strategy of one",
        text: "One pricing formula that nobody has said will change is a function. Name Strategy when a second formula is in the requirements or is the obvious follow-up.",
      },
    ],
  },
  {
    n: 15,
    slug: "state",
    part: "patterns",
    title: "The next behavior lives on the state",
    kicker: "Doors, vending, trips, orders, seats. Flags get the legal transitions wrong.",
    level: "core",
    sources: [{ label: "State — Refactoring Guru", href: `${guru}/state` }],
    blocks: [
      {
        type: "p",
        text: "Behavior changes with the lifecycle. The current state object returns the next state. Illegal presses do not leak into a pile of booleans on the door.",
      },
      {
        type: "figure",
        id: "state",
        caption: "State pattern: each state class implements only the valid actions for that lifecycle step and rejects invalid ones explicitly.",
      },
      {
        type: "py",
        caption: "press is the only event. A vending machine grows insert, select, and refund on each state. A trip grows assigned, ongoing, and done.",
        code: `class Closed:
    def press(self):
        return Open()

class Open:
    def press(self):
        return Closed()

class Door:
    def __init__(self):
        self.state = Closed()

    def press(self):
        self.state = self.state.press()`,
      },
      {
        type: "p",
        text: "A short lifecycle can be an enum plus one function that knows the legal next set. Use the state object when each status has different methods, or when the transitions are easy to get wrong. Seats in this section stay an enum, because hold and book are two functions and the set is closed.",
      },
      {
        type: "callout",
        tone: "say",
        title: "Say the legal edges",
        text: "Requested can become assigned or cancelled. Assigned can become ongoing or cancelled. Ongoing can become done. Done stays done.",
      },
    ],
  },
  {
    n: 16,
    slug: "observer",
    part: "patterns",
    title: "The publisher does not import the listeners",
    kicker: "Order shipped, a kitchen ticket, a returned library copy, a ball in a match.",
    level: "core",
    sources: [{ label: "Observer — Refactoring Guru", href: `${guru}/observer` }],
    blocks: [
      {
        type: "p",
        text: "One publisher, many subscribers. The publisher stores callables. It does not import the emailer, the board, or the waiter. A new listener is a subscribe call.",
      },
      {
        type: "py",
        caption: "Thread-safe typed EventBus with unsubscribe support and list() snapshotting during publish.",
        code: `import threading
from collections import defaultdict
from typing import Callable

class EventBus:
    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._subs: dict[str, list[Callable[[object], None]]] = defaultdict(list)

    def subscribe(self, topic: str, fn: Callable[[object], None]) -> Callable[[], None]:
        with self._lock:
            self._subs[topic].append(fn)
        def unsubscribe() -> None:
            with self._lock:
                if fn in self._subs[topic]:
                    self._subs[topic].remove(fn)
        return unsubscribe

    def publish(self, topic: str, msg: object) -> None:
        with self._lock:
            listeners = list(self._subs.get(topic, ()))
        for fn in listeners:
            fn(msg)`,
      },
      {
        type: "callout",
        tone: "rule",
        title: "Pull the board when one reader is enough",
        text: "A parking display that one attendant reads can be a method that counts free spots. Observer earns its place when several unknown listeners must hear the same fact. A returned copy notifying the next reservation is that case. A display board in the corner often is not.",
      },
    ],
  },
  {
    n: 17,
    slug: "creational",
    part: "patterns",
    title: "Factory, builder, and the singleton you decline",
    kicker: "Construct in one place. Validate at the end. Pass the shared object in.",
    level: "core",
    sources: [
      { label: "Factory method — Refactoring Guru", href: `${guru}/factory-method` },
      { label: "Builder — Refactoring Guru", href: `${guru}/builder` },
      { label: "Singleton — Refactoring Guru", href: `${guru}/singleton` },
    ],
    blocks: [
      {
        type: "p",
        text: "A factory method is a function that takes a type code and returns an object. The call site does not import every class. An abstract factory is a family: email channel with email formatting, SMS channel with SMS formatting. You pick the family once. Use it when a lone factory starts returning inconsistent combinations.",
      },
      {
        type: "py",
        caption: "build refuses a query that is not ready. Skip the builder for a ticket with three required fields. A normal constructor is clearer.",
        code: `class Query:
    def __init__(self, city, seats, start):
        self.city = city
        self.seats = seats
        self.start = start

class QueryBuilder:
    def __init__(self):
        self.city = None
        self.seats = 1
        self.start = None

    def in_city(self, city):
        self.city = city
        return self

    def for_seats(self, n):
        self.seats = n
        return self

    def starting(self, start):
        self.start = start
        return self

    def build(self):
        if not self.city or self.start is None:
            raise ValueError("city and start")
        return Query(self.city, self.seats, self.start)`,
      },
      {
        type: "callout",
        tone: "trap",
        title: "Singleton",
        text: "One shared instance is hidden global state, and tests leak into each other. Interviewers ask for it, then wait to hear that cost. Prefer passing the object into the constructor. Use a singleton only for process-wide config you can reset in tests.",
      },
    ],
  },
  {
    n: 18,
    slug: "grab",
    part: "patterns",
    title: "If you see this, grab that",
    kicker: "Cover the answer. If the sentence does not match, do not force the pattern. Two in one design is plenty.",
    level: "core",
    sources: [{ label: "Catalog — Refactoring Guru", href: guru }],
    blocks: [
      {
        type: "table",
        headers: ["You see", "You grab"],
        rows: [
          ["Swap the fee, the match, or the shipper", "Strategy"],
          ["Tell many objects that something happened", "Observer"],
          ["The legal next step depends on the lifecycle", "State"],
          ["Build the right class from a type code", "Factory method"],
          ["A set of parts that must match", "Abstract factory"],
          ["Many optional fields, validated at the end", "Builder"],
          ["Exactly one shared config", "Singleton, then say you would inject it"],
          ["Add behavior in combinations", "Decorator"],
          ["An old method name, a new library", "Adapter"],
          ["One call should hide several services", "Facade"],
          ["Undo, queue, or audit a request", "Command"],
          ["The steps are fixed and one step varies", "Template method"],
          ["A tree where a group acts like one item", "Composite. Files, menus, a locked jigsaw group."],
          ["Pass the request until someone handles it", "Chain. Middleware, or ATM note handlers."],
          ["Delay creation, or check access", "Proxy. A lazy image, a paid article."],
          ["A closed set of statuses", "enum.Enum, changed in one method"],
        ],
      },
      {
        type: "h",
        text: "Runnable code for Command, Chain of Responsibility, and Adapter",
      },
      {
        type: "py",
        caption: "Decorator composes wrappers; Command makes mutations undoable; Chain of Responsibility passes a request along handlers (ATM cash dispenser, HTTP middleware).",
        code: `from abc import ABC, abstractmethod
from typing import Protocol

# 1. Decorator: combine behaviors without subclass explosion
class TextRender(Protocol):
    def render(self) -> str: ...

class PlainNote:
    def __init__(self, text: str) -> None:
        self.text = text
    def render(self) -> str:
        return self.text

class TimedNote:
    def __init__(self, inner: TextRender, stamp: str) -> None:
        self.inner, self.stamp = inner, stamp
    def render(self) -> str:
        return f"[{self.stamp}] {self.inner.render()}"

# 2. Command with Undo/Redo stack
class Command(ABC):
    @abstractmethod
    def execute(self) -> None: ...
    @abstractmethod
    def undo(self) -> None: ...

class AppendTextCommand(Command):
    def __init__(self, doc: list[str], text: str) -> None:
        self.doc, self.text = doc, text
    def execute(self) -> None:
        self.doc.append(self.text)
    def undo(self) -> None:
        self.doc.pop()

class EditorHistory:
    def __init__(self) -> None:
        self._undo: list[Command] = []
        self._redo: list[Command] = []
    def run(self, cmd: Command) -> None:
        cmd.execute()
        self._undo.append(cmd)
        self._redo.clear()
    def undo(self) -> None:
        if self._undo:
            cmd = self._undo.pop()
            cmd.undo()
            self._redo.append(cmd)

# 3. Chain of Responsibility: cash dispenser or middleware pipeline
class Handler(ABC):
    def __init__(self, nxt: "Handler | None" = None) -> None:
        self.nxt = nxt
    def handle(self, amount: int) -> dict[int, int]:
        return self.nxt.handle(amount) if self.nxt else {}

class NoteDispenser(Handler):
    def __init__(self, denom: int, count: int, nxt: Handler | None = None) -> None:
        super().__init__(nxt)
        self.denom, self.count = denom, count
    def handle(self, amount: int) -> dict[int, int]:
        take = min(amount // self.denom, self.count)
        rem = amount - take * self.denom
        if rem > 0 and not self.nxt:
            raise ValueError("cannot dispense exact amount")
        res = super().handle(rem) if rem > 0 else {}
        if take:
            res[self.denom] = take
        return res`,
      },
      {
        type: "callout",
        tone: "say",
        title: "Template versus strategy",
        text: "Template method: the parent owns the steps, one step is abstract. Strategy: the whole algorithm is swapped. If every step varies, you wanted Strategy.",
      },
    ],
  },
];
