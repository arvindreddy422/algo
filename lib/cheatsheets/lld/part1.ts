import type { CheatSection } from "@/lib/cheatsheets/types";

export const lldSectionsPart1: CheatSection[] = [
{
    id: "how-to-use",
    title: "01 \u00b7 How to use",
    intro: "Low-level design sheet for backend SDE rounds: OOP, SOLID, interview patterns, and systems from parking lot through LinkedIn, plus ride sharing and food delivery.",
    groups: [
    {
      title: "Daily loop",
      snippets: [
        { title: "12 / 4 / blank room", code: `12 minutes. Cover the answer side of today's pattern table and say the sentence. Retype one class. Redraw one system's classes without looking.

4 minutes. Retype Wallet, chorus, and Cart with PercentOff — encapsulation, polymorphism, and OCP.

Blank in the room. Stop drawing. Name the actors, five requirements, two things you will not build, then the nouns.

This sheet is the menu. A full system is what you write in the mock, from the hot path outward.`, lang: "plaintext" }
      ],
      tables: [
        {
        title: "Week plan",
        columns: ["Day", "Retype, then say it out loud"],
        rows: [
          ["Mon", "OOP and relationships. Retype Wallet, Car, chorus."],
          ["Tue", "SOLID. Two payments behind Checkout. Say the rectangle."],
          ["Wed", "Strategy, State, Factory, Builder."],
          ["Thu", "Observer, Decorator, Command, Template."],
          ["Fri", "Parking lot and elevator, classes then hot path."],
          ["Sat", "One booking and one product. Movie, or Amazon."],
          ["Sun", "40-minute mock, then the scorecard."]
        ],
      }
      ]
    }
    ],
  },
{
    id: "the-round",
    title: "02 \u00b7 The round and the approach",
    intro: "Ask which round you have. An OOD discussion wants a model and one hot path. A machine-coding round wants a program that runs. The seven moves are the same. The clock is not.",
    groups: [
    {
      title: "Clock",
      snippets: [
        { title: "45\u201360 minute clock", code: `0-5 min. Actors, and the one success path in a sentence.
5-12. Five requirements. Two things you will not build. Ask about the rule you are least sure of: overlap, capacity, or who pays.
12-22. Nouns become classes. Verbs become methods. Say has-a versus is-a. Pick a pattern only if you can say the sentence it replaces.
22-28. One sequence, out loud, for the success path. Lifelines, then messages.
28-45. Code the hot path, including the rejection: no spot, no stock, conflict, bad PIN.
45-60. The extension. A new rule should add a class or a strategy. If you are rewriting the model, the first cut was too narrow or too tangled.
35-minute slot. Speak the sequence in one minute. Start the hot path by minute 12.`, lang: "plaintext" },
        { title: "Seven moves, every prompt", code: `1. Restate the success path.
2. Write functional requirements, then the out-of-scope line.
3. Underline nouns. Those are candidate classes. Merge the ones that are the same idea.
4. Underline verbs. Those are methods on the class that owns the rule.
5. Mark relationships. Owns and dies together: composition. Lives independently: association. Truly is-a and can stand in: inheritance.
6. Name at most two patterns, each with the requirement that forced it.
7. Trace the success path and one rejection before you say you are done.

Say this: "The nouns are the classes. The verbs are the methods. I will code the path that can fail, and leave the rest named."`, lang: "plaintext" }
      ],
      tables: [
        {
          title: "Two rounds, one method",
          columns: ["", "OOD discussion", "Machine coding"],
          rows: [
            ["Length", "45–60 min", "60–120 min, often 90"],
            ["You produce", "requirements, classes, one hot path", "a program that runs the main flows"],
            ["Where time goes", "model, then the method that can fail", "a thin model, then code, then one change"],
            ["Pass line", "a new rule adds a class", "three flows run, including one rejection"],
            ["Usual prompts", "parking, elevator, library, chess", "splitwise, seats, cache, rate limiter, snake"],
          ],
        },
      ],
    }
    ],
  },
{
    id: "uml",
    title: "03 \u00b7 UML you can sketch fast",
    intro: "Four pictures. One success path each. A diagram that does not match the code is worse than no diagram.",
    groups: [
    {
      title: "Pictures",
      snippets: [
        
      ],
      tables: [
        {
        title: "What to draw",
        columns: ["Picture", "What to draw"],
        rows: [
          ["Use case", "Stick figure, verb, system. One bubble per goal, not per method."],
          ["Class", "Name, fields, methods. Show only fields the behavior needs."],
          ["is-a", "Arrow to the parent. Dog is a Speaker. Say LSP before you draw it."],
          ["owns", "Filled diamond on the owner. Lot owns Spots. The spot is not shared."],
          ["has, part lives on", "Hollow diamond. A department has professors. They outlive it."],
          ["uses", "Plain arrow. A Ticket points at a Spot and a Vehicle."],
          ["Sequence", "Boxes across the top, time downward, one use case."],
          ["Activity", "Actions in boxes, one diamond for the decision that matters."]
        ],
      }
      ]
    },
    {
      title: "Shapes to copy",
      snippets: [
        { title: "Parking sequence", code: `rider -> gate: arrive(vehicle)
gate -> lot: park(size)
lot -> spot: take(size)
gate -> rider: ticket
rider -> exit: leave(ticket)
exit -> fee: price(ticket)
exit -> lot: leave(floor, spot)`, lang: "plaintext", desc: "Repeat that shape for every system: actor, front door, the object that owns the rule, the thing that changes, the receipt the actor keeps.", note: "Closed states belong in an enum, not in scattered strings, once more than two states exist." },
        { title: "A closed set of statuses", code: `from enum import Enum

class Seat(Enum):
    FREE = "free"
    HELD = "held"
    BOOKED = "booked"`, lang: "python" }
      ]
    }
    ],
  },
{
    id: "oop",
    title: "04 \u00b7 OOP, with code",
    intro: "Generalization is the parent you extract. Specialization is the child. Polymorphism is the caller that does not branch. Python does not overload by argument types: use a default, or a second method name.",
    groups: [
    {
      title: "Python toolkit",
      snippets: [
        
      ],
      tables: [
        {
        title: "Interview use",
        columns: ["Python", "Daily & interview use"],
        rows: [
          ["`abc.ABC` + `@abstractmethod`", "Abstract base class when subclasses share real state or base behavior."],
          ["`typing.Protocol`", "Structural interface (duck typing). Preferred over ABC for test fakes and decoupled dependencies."],
          ["`@dataclass(frozen=True, slots=True)`", "Immutable Value Object (`Money`, `Location`, `TimeRange`). Hashable for dict/set keys; lower RAM."],
          ["`field(default_factory=list)`", "Mandatory for mutable dataclass fields (`list`, `dict`, `set`) so instances never share state."],
          ["`enum.Enum` / `IntEnum`", "Closed set of states (`SeatStatus`) or ordered sizes (`Size.BIKE < Size.CAR`)."],
          ["`@property`", "Read-only view of an encapsulated `_field` while keeping mutation behind validated methods."],
          ["`@classmethod`", "Alternate constructors (`User.guest()`, `Money.zero('USD')`)."],
          ["`@contextmanager`", "Clean `__enter__`/`__exit__` resource, lock, or timing scopes in daily Python."],
        ],
      }
      ]
    },
    {
      title: "Encapsulation, Value Objects & Dunders",
      snippets: [
        { title: "Money & Wallet", code: `from dataclasses import dataclass

@dataclass(frozen=True, slots=True)
class Money:
    cents: int
    currency: str = "USD"

    def __post_init__(self) -> None:
        if self.cents < 0:
            raise ValueError("negative money")

    def __add__(self, other: "Money") -> "Money":
        if self.currency != other.currency:
            raise ValueError("currency mismatch")
        return Money(self.cents + other.cents, self.currency)

class Wallet:
    def __init__(self) -> None:
        self._cents = 0

    @property
    def cents(self) -> int:
        return self._cents

    def deposit(self, cents: int) -> None:
        if cents <= 0:
            raise ValueError("positive cents required")
        self._cents += cents

    def withdraw(self, cents: int) -> None:
        if cents <= 0 or cents > self._cents:
            raise ValueError("bad withdraw")
        self._cents -= cents`, lang: "python", desc: "Money is an immutable Value Object (integer cents + currency check). Wallet is an Entity guarding invariants inside methods.", note: "Never store money as binary `float` (`0.1 + 0.2 != 0.3`). Use integer minor units (`cents`) or `decimal.Decimal`." },
        { title: "Mutable default trap & __lt__ / __eq__", code: `from dataclasses import dataclass, field

@dataclass(order=True)
class PriorityJob:
    priority: int
    seq: int
    tags: list[str] = field(default_factory=list, compare=False)

# BAD in plain classes: def __init__(self, items=[]): ... (shared across instances!)
# GOOD:
class Bag:
    def __init__(self, items: list[str] | None = None) -> None:
        self.items = list(items) if items is not None else []`, lang: "python", desc: "`order=True` generates `__lt__` for `heapq`; `compare=False` skips non-key fields; `field(default_factory=list)` prevents shared mutable defaults." },
        { title: "Context manager & Domain exceptions", code: `from contextlib import contextmanager
import threading

class DomainError(Exception): pass
class LotFull(DomainError): pass

@contextmanager
def acquire_both(lock_a: threading.Lock, lock_b: threading.Lock):
    first, second = (lock_a, lock_b) if id(lock_a) < id(lock_b) else (lock_b, lock_a)
    with first, second:
        yield`, lang: "python", desc: "Domain exceptions separate business rejections (`LotFull`) from bugs (`ValueError`). `@contextmanager` makes multi-lock or resource cleanup safe with `with`." }
      ]
    },
    {
      title: "Abstraction, inheritance, polymorphism",
      snippets: [
        { title: "Speaker", code: `class Speaker(ABC):
    # abstraction: callers depend on speak(), not on the animal
    @abstractmethod
    def speak(self):
        raise NotImplementedError`, lang: "python", desc: "Speaker is the generalization. Dog and Cat specialize it and override speak." },
        { title: "Dog", code: `class Dog(Speaker):
    def speak(self):
        return "woof"`, lang: "python" },
        { title: "Cat", code: `class Cat(Speaker):
    def speak(self):
        return "mew"`, lang: "python" },
        { title: "chorus", code: `def chorus(animals):
    # polymorphism: one loop, many types
    return [a.speak() for a in animals]`, lang: "python", desc: "Polymorphism: one loop, many types. Overriding is the child method replacing the parent method." }
      ]
    },
    {
      title: "Composition and a second constructor",
      snippets: [
        { title: "Engine", code: `class Engine:
    def start(self):
        return "on"`, lang: "python" },
        { title: "Car", code: `class Car:
    # composition: a car has an engine. it is not an engine
    def __init__(self):
        self.engine = Engine()

    def start(self):
        return self.engine.start()`, lang: "python", desc: "A car has an engine. It is not an engine." },
        { title: "User", code: `class User:
    def __init__(self, name):
        self.name = name

    @classmethod
    def guest(cls):
        # classmethod: a second way to build a User
        return cls("guest")`, lang: "python", desc: "User.guest is a class method, a second way to build the same type." }
      ]
    }
    ],
  },
{
    id: "relationships",
    title: "05 \u00b7 How objects relate",
    intro: "Say the lifetime. If destroying the owner must destroy the part, it is composition. If the part is shared or outlives the owner, it is aggregation or a plain association. Inheritance is only for a true is-a that can stand in.",
    groups: [
    {
      title: "Pairs to say out loud",
      snippets: [
        
      ],
      tables: [
        {
        title: "Relationship",
        columns: ["Pair", "The relationship to say"],
        rows: [
          ["Car, Engine", "composition. The car starts by asking its engine."],
          ["Lot, Spot", "composition. A spot is not in two lots."],
          ["Ticket, Vehicle", "association. Each can be talked about alone."],
          ["Department, Professor", "aggregation. The professor outlives the department."],
          ["Checkout, Payment", "injected dependency. The vendor is plugged in."],
          ["Dog, Speaker", "inheritance. A dog can go anywhere a speaker is asked for."],
          ["Order, Cart", "snapshot. The order copies lines. It does not keep the live cart."],
          ["Meeting, Room", "association plus an interval. The room outlives the meeting."]
        ],
      }
      ]
    }
    ],
  },
{
    id: "solid",
    title: "06 \u00b7 SOLID",
    intro: "Five names. Each one is a reason a follow-up requirement hurts or does not. If you cannot point at the class that would change, you have not applied the principle.",
    groups: [
    {
      title: "S · Single responsibility & O · Open-closed",
      snippets: [
        { title: "PricingPolicy + Cart (Violation -> Fix)", code: `from typing import Protocol

# BAD: new promos force edits inside Cart.total()
class BadCart:
    def total(self, amount: int, promo: str) -> int:
        if promo == "NONE": return amount
        if promo == "10PCT": return amount * 90 // 100
        raise ValueError(promo)

# GOOD: Cart is closed to modification, open to new PricingPolicy classes
class PricingPolicy(Protocol):
    def price(self, amount: int) -> int: ...

class NoOff:
    def price(self, amount: int) -> int:
        return amount

class PercentOff:
    def __init__(self, percent: int) -> None:
        self.percent = percent

    def price(self, amount: int) -> int:
        return amount * (100 - self.percent) // 100

class Cart:
    def __init__(self, pricing: PricingPolicy) -> None:
        self.pricing = pricing

    def total(self, amount: int) -> int:
        return self.pricing.price(amount)`, lang: "python", desc: "Cart delegates pricing to a `PricingPolicy` `Protocol`. A new coupon adds a class without touching `Cart`." }
      ]
    },
    {
      title: "L · Liskov substitution",
      snippets: [
        { title: "Shape Protocol (why Square fails Rect)", code: `from typing import Protocol

# BAD: inheriting Square(Rect) where set_w() mutates height breaks widen(rect)
# GOOD: separate immutable shapes implementing a shared Shape Protocol
class Shape(Protocol):
    def area(self) -> int: ...

class Rect:
    def __init__(self, w: int, h: int) -> None:
        self.w, self.h = w, h
    def area(self) -> int:
        return self.w * self.h

class Square:
    def __init__(self, side: int) -> None:
        self.side = side
    def area(self) -> int:
        return self.side * self.side`, lang: "python", note: "If a caller assumes `w` and `h` mutate independently, `Square` cannot replace `Rect`. Share `area()` via `Shape` instead." }
      ]
    },
    {
      title: "I · Interface segregation",
      snippets: [
        { title: "Printer & Scanner Protocols", code: `from typing import Protocol

class Printer(Protocol):
    def print_doc(self, doc: str) -> str: ...

class Scanner(Protocol):
    def scan(self) -> str: ...

class InkPrinter:
    # ISP: only implements print_doc, never forced to stub scan()
    def print_doc(self, doc: str) -> str:
        return f"printed:{doc}"`, lang: "python", desc: "Split fat interfaces so classes never raise `NotImplementedError` on unused methods." }
      ]
    },
    {
      title: "D · Dependency inversion",
      snippets: [
        { title: "Checkout + PaymentGateway + FakePayment", code: `from typing import Protocol

class PaymentGateway(Protocol):
    def charge(self, amount: int) -> str: ...

class Checkout:
    # DIP: policy depends on the Protocol, injected at construction
    def __init__(self, payment: PaymentGateway) -> None:
        self.payment = payment

    def buy(self, amount: int) -> str:
        return self.payment.charge(amount)

class CardPayment:
    def charge(self, amount: int) -> str:
        return f"card:{amount}"

class FakePayment:
    def __init__(self) -> None:
        self.charged: list[int] = []

    def charge(self, amount: int) -> str:
        self.charged.append(amount)
        return f"fake:{amount}"`, lang: "python", desc: "High-level `Checkout` never imports `Stripe` or `CardPayment`. Production injects `CardPayment`; tests inject `FakePayment`." }
      ]
    }
    ],
  }
];
