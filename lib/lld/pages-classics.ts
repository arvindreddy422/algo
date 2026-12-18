import type { LldPage } from "./types";

const list = "https://github.com/ashishps1/awesome-low-level-design";

export const classicPages: LldPage[] = [
  {
    n: 22,
    slug: "parking",
    part: "classics",
    title: "Parking lot",
    kicker: "The lot owns spots. A ticket points at one. The fee is a strategy. First fit is the scan.",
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
          ["Actors", "Driver, attendant."],
          ["Build", "Floors, spot sizes, park, leave, a ticket, a fee by duration, a full lot."],
          ["Skip", "Cameras and the card network."],
          ["Model", "Lot owns floors of spots. A ticket points at a spot, a size, and an entry time."],
          ["Patterns", "Strategy for the fee. One lock around park and leave."],
          ["Hot path", "First free spot that is large enough. A full scan raises LotFull."],
          ["Extend", "A new size is a larger number. A new fee is a new strategy. Best fit is a different scan, not a new lot."],
        ],
      },
      {
        type: "py",
        caption: "size is an int. A bike is 1, a car is 2, a truck is 3. fits compares numbers, so a new size does not edit a table.",
        code: `class Spot:
    def __init__(self, size):
        self.size = size
        self.vehicle = None

    def fits(self, size):
        return self.vehicle is None and self.size >= size

    def take(self, size):
        if not self.fits(size):
            return False
        self.vehicle = size
        return True

    def release(self):
        self.vehicle = None

class HourlyFee:
    def __init__(self, per_hour):
        self.per_hour = per_hour

    def price(self, entered, left):
        hours = max(1, (left - entered + 59) // 60)
        return hours * self.per_hour`,
      },
      {
        type: "callout",
        tone: "say",
        title: "Best fit, if they ask",
        text: "First fit walks floors in order and takes the first spot that is big enough. Best fit prefers the smallest adequate spot, because a truck spot is scarce. That is a different loop. Lot.park can take a finder object. I would switch only after they ask.",
      },
    ],
  },
  {
    n: 23,
    slug: "vending",
    part: "classics",
    title: "Vending machine",
    kicker: "Idle, has credit, sold out. select returns change only when quantity and credit are enough.",
    level: "advanced",
    sources: [{ label: "State — Refactoring Guru", href: "https://refactoring.guru/design-patterns/state" }],
    blocks: [
      {
        type: "p",
        text: "Actors are the customer and the operator. You build select, insert, dispense, change, refund, sold out, and restock. You skip the card network. Credit and quantity are the data. The state object decides which calls are legal.",
      },
      {
        type: "py",
        caption: "Refund lives on the machine so every state returns the same credit. select on HasCredit is the hot path.",
        code: `class Idle:
    def insert(self, vm, coin):
        vm.credit += coin
        vm.state = HasCredit()

    def select(self, vm):
        return None

class HasCredit:
    def insert(self, vm, coin):
        vm.credit += coin

    def select(self, vm):
        if vm.qty <= 0:
            vm.state = SoldOut()
            return None
        if vm.credit < vm.price:
            return None
        change = vm.credit - vm.price
        vm.credit = 0
        vm.qty -= 1
        vm.state = SoldOut() if vm.qty == 0 else Idle()
        return change

class SoldOut:
    def insert(self, vm, coin):
        raise ValueError("sold out")

    def select(self, vm):
        return None

class Vending:
    def __init__(self, price, qty):
        self.price = price
        self.qty = qty
        self.credit = 0
        self.state = Idle() if qty else SoldOut()

    def insert(self, coin):
        if coin <= 0:
            raise ValueError("coin")
        self.state.insert(self, coin)

    def select(self):
        return self.state.select(self)

    def refund(self):
        out = self.credit
        self.credit = 0
        self.state = SoldOut() if self.qty == 0 else Idle()
        return out`,
      },
      {
        type: "callout",
        tone: "rule",
        title: "The rejection",
        text: "select with too little credit returns None and keeps the credit. select with quantity zero moves to sold out and keeps the credit, so refund can still run. A new coin denomination is another insert. Restock sets quantity and returns to idle when the machine was sold out.",
      },
    ],
  },
  {
    n: 24,
    slug: "library",
    part: "classics",
    title: "Library",
    kicker: "The book is the title. The copy is the barcode. A loan links a member and a copy.",
    level: "advanced",
    sources: [{ label: "Library management — awesome-low-level-design", href: list }],
    blocks: [
      {
        type: "p",
        text: "Search, many copies, checkout with a due date, return, a late fine, a borrow limit. Skip recommendations. The fine is a strategy. An observer earns a mention when a returned copy should notify the next reservation. The hot path refuses a member who is at the limit, otherwise takes the first copy that is in.",
      },
      {
        type: "py",
        caption: "copies and member are the small stand-ins. In the full model they are objects. The rule is the same.",
        code: `def checkout_copy(copies, member, limit, now, days):
    if len(member.loans) >= limit:
        raise ValueError("at the borrow limit")
    for copy in copies:
        if copy.status == "in":
            copy.status = "out"
            loan = Loan(copy.id, due=now + days)
            member.loans.append(loan)
            return loan
    raise ValueError("no copy in")

class FlatFine:
    def __init__(self, per_day):
        self.per_day = per_day

    def price(self, due, returned):
        late = returned - due
        if late <= 0:
            return 0
        return late * self.per_day`,
      },
      {
        type: "callout",
        tone: "trap",
        title: "One Book object that is also the barcode",
        text: "Two members cannot borrow the same title if the title and the copy are one object. Split them. Catalog search hits the title. Checkout hits a copy. A reservation waits on the title and is filled by the next copy that returns.",
      },
    ],
  },
  {
    n: 25,
    slug: "lru",
    part: "classics",
    title: "LRU cache",
    kicker: "A map finds the node in O(1). A doubly linked list remembers who is oldest.",
    level: "advanced",
    sources: [
      { label: "LRU — awesome-low-level-design, medium", href: list },
      { label: "OrderedDict — docs", href: "https://docs.python.org/3/library/collections.html#collections.OrderedDict" },
    ],
    blocks: [
      {
        type: "p",
        text: "Fixed capacity. get and put are O(1). A hit or an update moves the key to most-recently used. A put past capacity drops the least-recently used. Skip persistence and TTL unless they ask. If they also want LFU, eviction is a strategy and the map stays.",
      },
      {
        type: "py",
        caption: "Say OrderedDict first. If they ban it, this is the same contract. head is the most-recent side. tail is the least-recent side.",
        code: `class Node:
    def __init__(self, key, value):
        self.key = key
        self.value = value
        self.prev = None
        self.next = None

class Lru:
    def __init__(self, cap):
        self.cap = cap
        self.map = {}
        self.head = Node(None, None)
        self.tail = Node(None, None)
        self.head.next = self.tail
        self.tail.prev = self.head

    def _unlink(self, node):
        node.prev.next = node.next
        node.next.prev = node.prev

    def _push_mru(self, node):
        node.next = self.head.next
        node.prev = self.head
        self.head.next.prev = node
        self.head.next = node

    def get(self, key):
        node = self.map.get(key)
        if node is None:
            return None
        self._unlink(node)
        self._push_mru(node)
        return node.value

    def put(self, key, value):
        node = self.map.get(key)
        if node is not None:
            node.value = value
            self._unlink(node)
            self._push_mru(node)
            return
        node = Node(key, value)
        self.map[key] = node
        self._push_mru(node)
        if len(self.map) > self.cap:
            stale = self.tail.prev
            self._unlink(stale)
            del self.map[stale.key]`,
      },
      {
        type: "callout",
        tone: "say",
        title: "Complexity",
        text: "get is a dict lookup plus two pointer rewires. put of a new key is the same, and eviction unlinks the node before tail and deletes that key. Both are O(1). A list.pop(0) would be O(n), which is why the nodes exist.",
      },
    ],
  },
  {
    n: 26,
    slug: "snake",
    part: "classics",
    title: "Snake and ladder",
    kicker: "A dict of jumps, an injected dice, and a roll that passes the last square does not move.",
    level: "advanced",
    sources: [{ label: "Snake and ladder — awesome-low-level-design, hard list, often asked as an easy game", href: list }],
    blocks: [
      {
        type: "p",
        text: "Squares run from 0 to n. Snakes and ladders are the same kind of data: a square sends you to another square. Players alternate. The dice is a callable so a test can script the rolls. Observer is for a UI that must hear each turn. The game itself does not import the UI.",
      },
      {
        type: "py",
        caption: "One hop. A snake that lands on a ladder is a second lookup only if the problem says jumps chain.",
        code: `class Game:
    def __init__(self, n, jumps, dice, players):
        self.n = n
        self.jumps = jumps
        self.dice = dice
        self.pos = {player: 0 for player in players}
        self.turn = 0
        self.players = players

    def play(self):
        player = self.players[self.turn % len(self.players)]
        self.turn += 1
        landed = self.pos[player] + self.dice()
        if landed > self.n:
            return player, self.pos[player]
        self.pos[player] = self.jumps.get(landed, landed)
        return player, self.pos[player]`,
      },
      {
        type: "callout",
        tone: "trap",
        title: "The overshoot",
        text: "A roll from 97 with a 5, on a board that ends at 100, stays on 97. Moving to 100 and bouncing back is a different rule. Say which one you picked. Exact landing on n wins.",
      },
    ],
  },
];
