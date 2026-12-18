import type { LldPage } from "./types";

const py = "https://docs.python.org/3/tutorial/classes.html";

export const pythonPages: LldPage[] = [
  {
    n: 5,
    slug: "wallet",
    part: "python",
    title: "Encapsulation is a rule in a method",
    kicker: "The balance changes only inside Wallet. Callers read cents. They do not assign the field.",
    level: "foundation",
    sources: [
      { label: "Python classes — docs", href: py },
      { label: "property — docs", href: "https://docs.python.org/3/library/functions.html#property" },
    ],
    blocks: [
      {
        type: "p",
        text: "Put a rule in the method that would be a lie if the field were public. A wallet cannot hold a negative balance, and a deposit of zero is not a deposit. Those checks live next to the field.",
      },
      {
        type: "py",
        caption: "Money is integer cents plus currency. A float will drift, and mixing USD with EUR should fail loudly.",
        code: `from dataclasses import dataclass

@dataclass(frozen=True, slots=True)
class Money:
    cents: int
    currency: str = "USD"

    def __post_init__(self) -> None:
        if self.cents < 0:
            raise ValueError("money cannot be negative")

    def __add__(self, other: "Money") -> "Money":
        if self.currency != other.currency:
            raise ValueError(f"currency mismatch: {self.currency} vs {other.currency}")
        return Money(self.cents + other.cents, self.currency)

class Wallet:
    def __init__(self, currency: str = "USD") -> None:
        self._cents = 0
        self.currency = currency

    @property
    def cents(self) -> int:
        return self._cents

    def deposit(self, cents: int) -> None:
        if cents <= 0:
            raise ValueError("positive cents required")
        self._cents += cents

    def withdraw(self, cents: int) -> None:
        if cents <= 0 or cents > self._cents:
            raise ValueError("insufficient funds or non-positive amount")
        self._cents -= cents`,
      },
      {
        type: "callout",
        tone: "say",
        title: "Say this while you type the underscore",
        text: "Callers use deposit and withdraw. The property is the read. A negative balance is a ValueError from the method that would have created it.",
      },
    ],
  },
  {
    n: 6,
    slug: "chorus",
    part: "python",
    title: "One loop, many types",
    kicker: "The parent is the generalization. The child is the specialization. The caller does not branch.",
    level: "foundation",
    sources: [
      { label: "abc — docs", href: "https://docs.python.org/3/library/abc.html" },
      { label: "Classes — Python tutorial", href: py },
    ],
    blocks: [
      {
        type: "p",
        text: "Python does not overload a method by argument types. Use a default argument, or a second method name. Overriding is the child method replacing the parent method. Polymorphism is the caller that holds the parent and still gets the child behavior.",
      },
      {
        type: "py",
        caption: "Speaker is what chorus knows. Dog and Cat are what you construct.",
        code: `from abc import ABC, abstractmethod

class Speaker(ABC):
    @abstractmethod
    def speak(self):
        raise NotImplementedError

class Dog(Speaker):
    def speak(self):
        return "woof"

class Cat(Speaker):
    def speak(self):
        return "mew"

def chorus(animals):
    return [animal.speak() for animal in animals]`,
      },
      {
        type: "callout",
        tone: "trap",
        title: "A branch that lists the children",
        text: "if isinstance(animal, Dog) inside chorus means every new animal edits the caller. The abstract method is the point of the parent. A new animal is a new class.",
      },
    ],
  },
  {
    n: 7,
    slug: "has-a",
    part: "python",
    title: "A car has an engine",
    kicker: "Composition is a field. Inheritance is a true is-a that can stand in for the parent.",
    level: "foundation",
    sources: [{ label: "Classes — Python tutorial", href: py }],
    blocks: [
      {
        type: "p",
        text: "Most interview models are composition. A lot has floors. A floor has spots. A ticket points at a spot. Inheritance shows up for a real kind: a bike and a truck are vehicles, and each can answer the spot size it needs. A car is not an engine, so Car does not extend Engine.",
      },
      {
        type: "figure",
        id: "composition",
        caption: "Inheritance multiplies subclasses whenever two dimensions vary. Composition lets Car or ParkingLot swap behaviors independently.",
      },
      {
        type: "py",
        caption: "User.guest is a second constructor. It is a class method, not a subclass.",
        code: `class Engine:
    def start(self):
        return "on"

class Car:
    def __init__(self):
        self.engine = Engine()

    def start(self):
        return self.engine.start()

class User:
    def __init__(self, name):
        self.name = name

    @classmethod
    def guest(cls):
        return cls("guest")`,
      },
      {
        type: "callout",
        tone: "rule",
        title: "Prefer a field",
        text: "If you cannot say “a Dog is a Speaker, and every Speaker caller still works,” do not draw the inheritance arrow. Hold the other object in a field and call it.",
      },
    ],
  },
  {
    n: 8,
    slug: "lifetimes",
    part: "python",
    title: "Say the lifetime before the arrow",
    kicker: "If destroying the owner must destroy the part, it is composition. If the part outlives the owner, it is an association.",
    level: "foundation",
    sources: [{ label: "UML class diagram — Refactoring Guru", href: "https://refactoring.guru/design-patterns/uml" }],
    blocks: [
      {
        type: "table",
        caption: "Say the pair the way you would say it to a teammate. The diamond is optional. The sentence is not.",
        headers: ["Pair", "What you say"],
        rows: [
          ["Car, Engine", "Composition. The car starts by asking its engine."],
          ["Lot, Spot", "Composition. A spot is not in two lots."],
          ["Ticket, Vehicle", "Association. Each can be talked about alone."],
          ["Department, Professor", "Aggregation. The professor outlives the department."],
          ["Checkout, Payment", "Injected dependency. The vendor is plugged in."],
          ["Dog, Speaker", "Inheritance. A dog can go anywhere a speaker is asked for."],
          ["Order, Cart", "Snapshot. The order copies lines. It does not keep the live cart."],
          ["Meeting, Room", "Association plus an interval. The room outlives the meeting."],
        ],
      },
      {
        type: "callout",
        tone: "say",
        title: "In the room",
        text: "The lot owns the spots. The ticket points at a spot and a vehicle. Deleting the lot deletes the spots. Deleting a ticket does not delete the vehicle.",
      },
      {
        type: "h",
        text: "Entities vs Value Objects (Identity vs Equality)",
      },
      {
        type: "p",
        text: "An **Entity** (`User`, `Ticket`, `Account`) has a persistent `id`: two tickets with different IDs are distinct even if their timestamps match. A **Value Object** (`Money`, `TimeRange`, `Location`) has no ID and is equal whenever its fields match—make it immutable (`@dataclass(frozen=True, slots=True)`) so it is hashable and safe as a dict key.",
      },
      {
        type: "py",
        caption: "TimeRange is an immutable Value Object whose invariant lives in __post_init__. Never use mutable default arguments like stops: list = [] in dataclasses—use field(default_factory=list).",
        code: `from dataclasses import dataclass, field

@dataclass(frozen=True, slots=True)
class TimeRange:
    start: int
    end: int

    def __post_init__(self) -> None:
        if self.end <= self.start:
            raise ValueError("end must be after start")

    def overlaps(self, other: "TimeRange") -> bool:
        return self.start < other.end and other.start < self.end

@dataclass
class Floor:
    number: int
    spots: list[str] = field(default_factory=list)  # safe per-instance default`,
      },
    ],
  },
  {
    n: 9,
    slug: "sketch",
    part: "python",
    title: "Four pictures, one success path",
    kicker: "A diagram that does not match the code is worse than no diagram.",
    level: "foundation",
    sources: [{ label: "UML cheat sheet — Refactoring Guru", href: "https://refactoring.guru/design-patterns/uml" }],
    blocks: [
      {
        type: "table",
        headers: ["Picture", "What to draw"],
        rows: [
          ["Use case", "Stick figure, verb, system. One bubble per goal, not per method."],
          ["Class", "Name, the fields the behavior needs, the methods you will code."],
          ["is-a", "Arrow to the parent. Say the substitution sentence before you draw it."],
          ["owns", "Filled diamond on the owner. The part is not shared."],
          ["has, and the part lives on", "Hollow diamond. They outlive the owner."],
          ["uses", "Plain arrow. A ticket points at a spot."],
          ["Sequence", "Boxes across the top, time downward, one use case."],
          ["Activity", "Actions in boxes, one diamond for the decision that matters."],
        ],
      },
      {
        type: "pre",
        caption: "The parking sequence is the shape you copy. Actor, front door, the object that owns the rule, the thing that changes, the receipt the actor keeps.",
        code: `rider -> gate: arrive(vehicle)
gate -> lot: park(size)
lot -> spot: take(size)
gate -> rider: ticket
rider -> exit: leave(ticket)
exit -> fee: price(ticket)
exit -> lot: leave(floor, spot)`,
      },
      {
        type: "p",
        text: "Closed states belong in an enum once more than two states exist, and the enum changes in one method.",
      },
    ],
  },
  {
    n: 10,
    slug: "python-kit",
    part: "python",
    title: "The Python you actually type",
    kicker: "ABC, Enum, dataclass, Protocol. Each one has a moment in a round.",
    level: "foundation",
    sources: [
      { label: "enum — docs", href: "https://docs.python.org/3/library/enum.html" },
      { label: "dataclasses — docs", href: "https://docs.python.org/3/library/dataclasses.html" },
      { label: "typing.Protocol — docs", href: "https://docs.python.org/3/library/typing.html#typing.Protocol" },
    ],
    blocks: [
      {
        type: "table",
        headers: ["Tool", "When you reach for it"],
        rows: [
          ["abc.ABC and abstractmethod", "A caller depends on a method the child must implement."],
          ["enum.Enum", "A closed set of statuses. Seat is free, held, or booked."],
          ["@dataclass", "A record that is mostly fields. A ticket, a share, a transfer."],
          ["Protocol", "A structural interface. If it has charge, it can be the payment."],
          ["@classmethod", "A second constructor, such as User.guest."],
          ["super().__init__", "The child adds fields after the parent has set its own."],
        ],
      },
      {
        type: "py",
        caption: "Protocol documents structural typing without forcing inheritance; Enum prevents string typos on state checks.",
        code: `from enum import Enum
from typing import Protocol

class SeatStatus(Enum):
    FREE = "free"
    HELD = "held"
    BOOKED = "booked"

class PaymentGateway(Protocol):
    def charge(self, amount_cents: int) -> str: ...

def hold_seat(status: SeatStatus) -> SeatStatus:
    if status is not SeatStatus.FREE:
        raise ValueError("seat is not free")
    return SeatStatus.HELD`,
      },
      {
        type: "callout",
        tone: "rule",
        title: "Protocol when you would rather not inherit",
        text: "Checkout needs something with charge(amount). A Protocol documents that. CashPayment and CardPayment do not share a parent unless they share real behavior. Tests pass a fake that has the same method.",
      },
    ],
  },
];
