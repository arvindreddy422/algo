import type { CheatSection } from "@/lib/cheatsheets/types";

export const lldSectionsPart2: CheatSection[] = [
{
    id: "patterns",
    title: "07 \u00b7 Twelve patterns",
    intro: "These twelve cover almost every LLD round. Composite, Chain of Responsibility, and Proxy are named in the grab table for the day they show up. A pattern you cannot tie to a requirement is noise. Two patterns in one design is plenty.",
    groups: [
    {
      title: "Strategy",
      snippets: [
        { title: "When to reach for it", code: `The algorithm is swapped at runtime. Pricing, matching, shipping, and fees. Same shape as the open-closed Cart. Retype that Cart before you invent a class hierarchy of products.`, lang: "plaintext" }
      ]
    },
    {
      title: "Observer",
      snippets: [
        { title: "When to reach for it", code: `One publisher, many subscribers. The publisher does not import the subscribers. Order-shipped, a new ball in a match, a kitchen ticket.`, lang: "plaintext" },
        { title: "EventBus", code: `class EventBus:
    # observer: publishers do not know the subscribers
    def __init__(self):
        self.subs = []

    def subscribe(self, fn):
        self.subs.append(fn)

    def publish(self, msg):
        for fn in list(self.subs):
            fn(msg)`, lang: "python", desc: "subscribe, then publish" }
      ]
    },
    {
      title: "State",
      snippets: [
        { title: "When to reach for it", code: `Behavior changes with the lifecycle, and the transitions are easy to get wrong in a pile of flags. Doors, vending, trips, orders, seats. The next state is returned by the current state.`, lang: "plaintext" },
        { title: "Closed", code: `class Closed:
    def press(self):
        return Open()`, lang: "python", desc: "press opens" },
        { title: "Open", code: `class Open:
    def press(self):
        return Closed()`, lang: "python", desc: "press closes" },
        { title: "Door", code: `class Door:
    # state: the next behavior lives on the state object
    def __init__(self):
        self.state = Closed()

    def press(self):
        self.state = self.state.press()`, lang: "python", desc: "holds the current state" }
      ]
    },
    {
      title: "Factory method",
      snippets: [
        { title: "When to reach for it", code: `The caller passes a type and receives an object. It does not import every class at the call site.`, lang: "plaintext" },
        { title: "Bike", code: `class Bike:
    def kind(self):
        return "bike"`, lang: "python", desc: "one product" },
        { title: "Sedan", code: `class Sedan:
    def kind(self):
        return "car"`, lang: "python", desc: "another product" },
        { title: "make_vehicle", code: `def make_vehicle(kind):
    # factory method: the caller does not call the class
    if kind == "bike":
        return Bike()
    if kind == "car":
        return Sedan()
    raise ValueError(kind)`, lang: "python", desc: "the caller passes a string" }
      ]
    },
    {
      title: "Abstract factory",
      snippets: [
        { title: "When to reach for it", code: `A family of parts that must match. You pick the family once, then ask it for parts.`, lang: "plaintext" },
        { title: "EmailFamily", code: `class EmailFamily:
    # abstract factory: one family of matching parts
    def channel(self):
        return "email"

    def pack(self, text):
        return "email:" + text`, lang: "python", desc: "email channel and pack" },
        { title: "SmsFamily", code: `class SmsFamily:
    def channel(self):
        return "sms"

    def pack(self, text):
        return "sms:" + text`, lang: "python", desc: "sms channel and pack" }
      ]
    },
    {
      title: "Builder",
      snippets: [
        { title: "When to reach for it", code: `Many optional fields, and a build() that refuses an incomplete object. Skip it for a ticket with three required fields.`, lang: "plaintext" },
        { title: "Query", code: `class Query:
    def __init__(self, city, seats, start):
        self.city = city
        self.seats = seats
        self.start = start`, lang: "python", desc: "the finished object" },
        { title: "QueryBuilder", code: `class QueryBuilder:
    # builder: build() rejects a query that is not ready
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
        return Query(self.city, self.seats, self.start)`, lang: "python", desc: "chain, then build" }
      ]
    },
    {
      title: "Singleton",
      snippets: [
        { title: "When to reach for it", code: `One shared instance. Prefer passing the object into the constructor. Use singleton only for process-wide config you can reset in tests.`, lang: "plaintext" },
        { title: "Settings", code: `class Settings:
    # singleton: one shared object. prefer injecting it
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            obj = super().__new__(cls)
            obj.values = {}
            cls._instance = obj
        return cls._instance`, lang: "python", desc: "one instance, reset _instance in tests" }
      ]
    },
    {
      title: "Decorator",
      snippets: [
        { title: "When to reach for it", code: `Add behavior by wrapping, in any order, without a subclass for every combination.`, lang: "plaintext" },
        { title: "PlainNote", code: `class PlainNote:
    def send(self, msg):
        return msg`, lang: "python", desc: "the core" },
        { title: "TimedNote", code: `class TimedNote:
    # decorator: wrap, do not subclass a new combination
    def __init__(self, inner):
        self.inner = inner

    def send(self, msg):
        return "t:" + self.inner.send(msg)`, lang: "python", desc: "wraps send" },
        { title: "SignedNote", code: `class SignedNote:
    def __init__(self, inner):
        self.inner = inner

    def send(self, msg):
        return self.inner.send(msg) + ":ok"`, lang: "python", desc: "wraps again" }
      ]
    },
    {
      title: "Adapter",
      snippets: [
        { title: "When to reach for it", code: `An old caller says pay_rupees. A new API says charge_paise. The adapter is the only class that knows both sentences.`, lang: "plaintext" },
        { title: "PaiseApi", code: `class PaiseApi:
    def charge_paise(self, paise):
        return paise`, lang: "python", desc: "the new interface" },
        { title: "RupeeAdapter", code: `class RupeeAdapter:
    # adapter: old callers still say pay_rupees
    def __init__(self, api):
        self.api = api

    def pay_rupees(self, rupees):
        return self.api.charge_paise(rupees * 100)`, lang: "python", desc: "keeps the old method name" }
      ]
    },
    {
      title: "Facade",
      snippets: [
        { title: "When to reach for it", code: `One method in front of several subsystems. Checkout reserves stock, charges, and sends mail.`, lang: "plaintext" },
        { title: "ShopFacade", code: `class ShopFacade:
    # facade: one method in front of stock, pay, and mail
    def __init__(self, stock, pay, mail):
        self.stock = stock
        self.pay = pay
        self.mail = mail

    def place(self, sku, amount):
        self.stock.reserve(sku)
        self.pay.charge(amount)
        self.mail.send(sku)
        return "placed"`, lang: "python", desc: "place() hides three calls" }
      ]
    },
    {
      title: "Command",
      snippets: [
        { title: "When to reach for it", code: `The request is an object, so you can queue it, log it, or undo it.`, lang: "plaintext" },
        { title: "Editor", code: `class Editor:
    def __init__(self):
        self.text = ""
        self.done = []

    def run(self, cmd):
        cmd.execute()
        self.done.append(cmd)

    def undo(self):
        self.done.pop().undo()`, lang: "python", desc: "run and undo" },
        { title: "TypeText", code: `class TypeText:
    # command: the request is an object, so it can be undone
    def __init__(self, editor, chunk):
        self.editor = editor
        self.chunk = chunk

    def execute(self):
        self.editor.text += self.chunk

    def undo(self):
        n = len(self.chunk)
        self.editor.text = self.editor.text[:-n]`, lang: "python", desc: "execute and undo" }
      ]
    },
    {
      title: "Template method",
      snippets: [
        { title: "When to reach for it", code: `The steps are fixed in the parent. One step is abstract. If every step varies, you wanted Strategy instead.`, lang: "plaintext" },
        { title: "Report", code: `class Report(ABC):
    # template method: run() is fixed, fetch() varies
    def run(self):
        return self.render(self.fetch())

    @abstractmethod
    def fetch(self):
        raise NotImplementedError

    def render(self, rows):
        return "|".join(rows)`, lang: "python", desc: "run is fixed" },
        { title: "NameReport", code: `class NameReport(Report):
    def fetch(self):
        return ["ann", "bob"]`, lang: "python", desc: "only fetch varies" }
      ]
    }
    ],
  },
{
    id: "pattern-map",
    title: "08 \u00b7 If you see this, grab that",
    intro: "Cover the answer column. If the sentence does not match, do not force the pattern.",
    groups: [
    {
      title: "Cheat map",
      snippets: [
        { title: "How to drill", code: `Cover the right-hand answer. Say the pattern only when the sentence matches.`, lang: "plaintext" }
      ],
      tables: [
        {
        title: "If you see this, grab that",
        columns: ["You see", "You grab"],
        rows: [
          ["swap the fee, match, or shipper", "Strategy"],
          ["tell many objects that something happened", "Observer"],
          ["legal next step depends on lifecycle", "State"],
          ["build the right class from a type code", "Factory method"],
          ["a set of parts that must match", "Abstract factory"],
          ["many optional fields, validate at the end", "Builder"],
          ["exactly one shared config", "Singleton, then mention injection"],
          ["add behavior in combinations", "Decorator"],
          ["old method name, new library", "Adapter"],
          ["one call should hide several services", "Facade"],
          ["undo, queue, or audit a request", "Command"],
          ["same steps, one step varies", "Template method"],
          ["a tree where a group acts like one item", "Composite. Files, menus, a locked jigsaw group."],
          ["pass the request until someone handles it", "Chain. Middleware, or ATM note handlers."],
          ["delay creation, or check access", "Proxy. Lazy image, paid article."],
          ["a closed set of statuses", "enum.Enum, changed in one method"]
        ],
      }
      ]
    }
    ],
  }
];
