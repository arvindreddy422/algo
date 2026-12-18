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
        caption: "Money is integer cents. A float will drift, and an interview will ask you about it.",
        code: `class Wallet:
    def __init__(self):
        self._cents = 0

    @property
    def cents(self):
        return self._cents

    def deposit(self, cents):
        if cents <= 0:
            raise ValueError("positive cents")
        self._cents += cents

    def withdraw(self, cents):
        if cents <= 0 or cents > self._cents:
            raise ValueError("bad withdraw")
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
        caption: "A seat status is not a scattered string. The transition is a method.",
        code: `from enum import Enum

class Seat(Enum):
    FREE = "free"
    HELD = "held"
    BOOKED = "booked"

def hold(seat):
    if seat is not Seat.FREE:
        raise ValueError("not free")
    return Seat.HELD`,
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
