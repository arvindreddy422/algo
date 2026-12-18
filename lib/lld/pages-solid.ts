import type { LldPage } from "./types";

const solid = "https://refactoring.guru/solid";

export const solidPages: LldPage[] = [
  {
    n: 11,
    slug: "open-closed",
    part: "solid",
    title: "One reason to change, and a closed cart",
    kicker: "Single responsibility is whose class edits. Open-closed is a new coupon as a new class.",
    level: "core",
    sources: [
      { label: "SOLID — Refactoring Guru", href: solid },
      { label: "Strategy — Refactoring Guru", href: "https://refactoring.guru/design-patterns/strategy" },
    ],
    blocks: [
      {
        type: "p",
        text: "A class has one reason to change. Lot.park finds a spot. A fee object prices a ticket. A spot that also knows tax rules will change for two product reasons, and the next requirement edits both.",
      },
      {
        type: "p",
        text: "Open-closed is the follow-up. Cart prices through a strategy. A new coupon is a new class. Cart stays closed. This is the same shape you will reuse for a parking fee, a fare, and a split.",
      },
      {
        type: "h",
        text: "Violation -> Refactor: SRP & OCP",
      },
      {
        type: "py",
        caption: "BAD: adding a new coupon edits Cart.total; Cart knows both cart totals and discount math. GOOD: Cart delegates to a PricingPolicy Protocol.",
        code: `# BAD: every new promo adds another elif branch inside Cart
class BadCart:
    def total(self, amount: int, promo: str) -> int:
        if promo == "NONE":
            return amount
        if promo == "TEN_PCT":
            return amount * 90 // 100
        raise ValueError(promo)

# GOOD: Cart is closed for modification, open for extension
from typing import Protocol

class PricingPolicy(Protocol):
    def price(self, amount: int) -> int: ...

class NoOff:
    def price(self, amount: int) -> int:
        return amount

class PercentOff:
    def __init__(self, percent: int) -> None:
        if not 0 <= percent <= 100:
            raise ValueError("percent must be 0..100")
        self.percent = percent

    def price(self, amount: int) -> int:
        return amount * (100 - self.percent) // 100

class Cart:
    def __init__(self, pricing: PricingPolicy) -> None:
        self.pricing = pricing

    def total(self, amount: int) -> int:
        return self.pricing.price(amount)`,
      },
      {
        type: "callout",
        tone: "say",
        title: "Point at the class",
        text: "If I cannot point at the class that would change for this requirement, I have not applied the principle. A percent coupon changes PercentOff. A fixed coupon is a third class. Cart stays.",
      },
    ],
  },
  {
    n: 12,
    slug: "rectangle",
    part: "solid",
    title: "A square cannot replace a rectangle",
    kicker: "Liskov substitution: every caller of the parent still gets the behavior it was promised.",
    level: "core",
    sources: [{ label: "Liskov substitution — Refactoring Guru", href: "https://refactoring.guru/solid" }],
    blocks: [
      {
        type: "p",
        text: "widen adds to the width and trusts the height. A Square that sets height whenever width changes cannot replace a Rect. Callers would see a different area. Share a shape interface, or compose. Do not inherit that relationship.",
      },
      {
        type: "py",
        caption: "BAD: Square overrides width/height setters and silently breaks widen(). GOOD: share an immutable Shape Protocol instead of forcing mutable inheritance.",
        code: `from typing import Protocol

class BadRect:
    def __init__(self, w: int, h: int) -> None:
        self._w, self._h = w, h
    def set_w(self, w: int) -> None: self._w = w
    def set_h(self, h: int) -> None: self._h = h
    def area(self) -> int: return self._w * self._h

class BadSquare(BadRect):
    def set_w(self, w: int) -> None: self._w = self._h = w  # breaks widen()!
    def set_h(self, h: int) -> None: self._w = self._h = h

# GOOD: separate immutable shapes implementing a common Shape Protocol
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
        return self.side * self.side`,
      },
      {
        type: "callout",
        tone: "trap",
        title: "is-a in English is not is-a in the model",
        text: "A square is a rectangle in geometry class. In this method it is not, because the method assumes it can change one side. The same trap shows up as “a manager is an employee” when the manager method breaks a caller that loops over employees.",
      },
    ],
  },
  {
    n: 13,
    slug: "seams",
    part: "solid",
    title: "Small interfaces, injected vendors",
    kicker: "Interface segregation splits a fat type. Dependency inversion keeps Checkout off the vendor class.",
    level: "core",
    sources: [{ label: "Interface segregation and dependency inversion — Refactoring Guru", href: solid }],
    blocks: [
      {
        type: "p",
        text: "A printer does not grow an empty scan. Callers of Printer never mention scanning. A machine that does both implements both small interfaces. Callers that only print never see scan.",
      },
      {
        type: "py",
        caption: "InkPrinter does not pretend to scan.",
        code: `from abc import ABC, abstractmethod

class Printer(ABC):
    @abstractmethod
    def print_doc(self, doc):
        raise NotImplementedError

class Scanner(ABC):
    @abstractmethod
    def scan(self):
        raise NotImplementedError

class InkPrinter(Printer):
    def print_doc(self, doc):
        return "printed:" + doc`,
      },
      {
        type: "figure",
        id: "strategy",
        caption: "Dependency inversion in practice: Checkout depends only on PaymentGateway. Production injects StripeAdapter or RazorpayAdapter; tests inject FakeGateway.",
      },
      {
        type: "py",
        caption: "Checkout knows charge(). Tests pass FakePayment. Production passes CardPayment. The high-level policy never imports the vendor SDK.",
        code: `from typing import Protocol

class PaymentGateway(Protocol):
    def charge(self, amount_cents: int) -> str: ...

class Checkout:
    def __init__(self, payment: PaymentGateway) -> None:
        self.payment = payment

    def buy(self, amount_cents: int) -> str:
        if amount_cents <= 0:
            raise ValueError("amount must be positive")
        return self.payment.charge(amount_cents)

class CardPayment:
    def charge(self, amount_cents: int) -> str:
        return f"card:{amount_cents}"

class FakePayment:
    def __init__(self) -> None:
        self.charged: list[int] = []

    def charge(self, amount_cents: int) -> str:
        self.charged.append(amount_cents)
        return f"fake:{amount_cents}"`,
      },
      {
        type: "callout",
        tone: "say",
        title: "The five, in one breath",
        text: "One reason to change. A new rule is a new class. A child can stand in for the parent. Callers see only the methods they use. The policy receives the vendor. It does not import it.",
      },
    ],
  },
];
