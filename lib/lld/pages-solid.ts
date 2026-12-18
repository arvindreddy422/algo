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
        type: "py",
        caption: "PercentOff is the new requirement. Cart.total does not grow a branch.",
        code: `class NoOff:
    def price(self, amount):
        return amount

class PercentOff:
    def __init__(self, percent):
        self.percent = percent

    def price(self, amount):
        return amount * (100 - self.percent) // 100

class Cart:
    def __init__(self, pricing):
        self.pricing = pricing

    def total(self, amount):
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
        caption: "Width and height are independent. That is the promise.",
        code: `class Rect:
    def __init__(self, w, h):
        self.w = w
        self.h = h

    def area(self):
        return self.w * self.h

def widen(rect, dw):
    rect.w += dw
    return rect.area()`,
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
        type: "py",
        caption: "Checkout knows charge. Tests pass CashPayment. Production passes CardPayment. The high-level policy does not construct the vendor.",
        code: `class Checkout:
    def __init__(self, payment):
        self.payment = payment

    def buy(self, amount):
        return self.payment.charge(amount)

class CashPayment:
    def charge(self, amount):
        return "cash:" + str(amount)

class CardPayment:
    def charge(self, amount):
        return "card:" + str(amount)`,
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
