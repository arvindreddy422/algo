import type { CheatSection } from "@/lib/cheatsheets/types";

export const lldSectionsPart5: CheatSection[] = [
  {
    id: "machine",
    title: "13 · Machine coding",
    added: true,
    intro:
      "These four show up on the public problem lists and in machine-coding rounds, next to parking and seats. Retype the function. The class card is the sentence you say before you type.",
    groups: [
      {
        title: "One lock",
        snippets: [
          {
            title: "Check, then act",
            lang: "plaintext",
            code: `Two callers can both see a seat free, or a spot free, and both write. Hold one lock around the read and the write. Domain code raises. The driver prints. Money is integer cents.`,
          },
          {
            title: "park under one lock",
            lang: "python",
            desc: "The scan and the take are one critical section.",
            code: `def park(self, size, now):
    with self._lock:
        for fi, floor in enumerate(self.floors):
            for si, spot in enumerate(floor):
                if spot.take(size):
                    return Ticket(fi, si, size, now)
        raise LotFull()`,
          },
        ],
      },
      {
        title: "LRU cache",
        snippets: [
          {
            title: "Card",
            lang: "plaintext",
            code: `Build. Fixed capacity. get and put are O(1). A hit or a put moves the key to most-recently used. A put past capacity drops the least-recently used.
Skip. Persistence and TTL, unless they ask.
Pattern. The map finds the node. The list remembers order. Eviction is a strategy only if they also want LFU.
Hot path. get moves the node. put of a new key evicts when len exceeds cap.`,
          },
          {
            title: "OrderedDict",
            lang: "python",
            desc: "Say this first. If they ban the library, switch to a map plus a doubly linked list.",
            code: `from collections import OrderedDict

class Lru:
    def __init__(self, cap):
        self.cap = cap
        self.data = OrderedDict()

    def get(self, key):
        if key not in self.data:
            return None
        self.data.move_to_end(key)
        return self.data[key]

    def put(self, key, value):
        if key in self.data:
            self.data.move_to_end(key)
        self.data[key] = value
        if len(self.data) > self.cap:
            self.data.popitem(last=False)`,
          },
        ],
      },
      {
        title: "Rate limiter",
        snippets: [
          {
            title: "Card",
            lang: "plaintext",
            code: `Build. allow(key, now) for one user. Token bucket: tokens refill at rate per second, up to burst, and each allow spends one.
Skip. A distributed store. Name it if they ask how many servers share the limit.
Pattern. Strategy, once they want fixed window or sliding window beside the bucket.
Hot path. Refill from the elapsed time, then spend. Inject now so a test does not sleep.`,
          },
          {
            title: "TokenBucket",
            lang: "python",
            desc: "rate is tokens per second. burst is the cap.",
            code: `class TokenBucket:
    def __init__(self, rate, burst):
        self.rate = rate
        self.burst = burst
        self.tokens = float(burst)
        self.updated = 0.0

    def allow(self, now):
        self.tokens = min(self.burst, self.tokens + (now - self.updated) * self.rate)
        self.updated = now
        if self.tokens < 1:
            return False
        self.tokens -= 1
        return True`,
          },
        ],
      },
      {
        title: "Splitwise",
        snippets: [
          {
            title: "Card",
            lang: "plaintext",
            code: `Build. Add an expense. Equal, exact, or percent. A balance is cents the group owes that person. Settle prints the fewest transfers that clear the balances.
Skip. Groups of groups, and a payment gateway.
Pattern. Strategy for the split. The balance map stays.
Hot path. Shares must sum to the amount. The payer's balance rises by the amount and falls by their own share.`,
          },
          {
            title: "equal_shares",
            lang: "python",
            desc: "Leftover cents go to the first users. 100 across 3 is 34, 33, 33.",
            code: `def equal_shares(amount, users):
    base, extra = divmod(amount, len(users))
    return {user: base + (1 if i < extra else 0) for i, user in enumerate(users)}

def add_expense(balances, payer, amount, shares):
    if sum(shares.values()) != amount:
        raise ValueError("shares must sum to the amount")
    for user, share in shares.items():
        balances[user] = balances.get(user, 0) - share
    balances[payer] = balances.get(payer, 0) + amount`,
          },
        ],
      },
      {
        title: "Snake and ladder",
        snippets: [
          {
            title: "Card",
            lang: "plaintext",
            code: `Build. Squares 0 to n. A dict of jumps for snakes and ladders. Players alternate. A roll past n does not move.
Skip. Pretty graphics.
Pattern. The dice is injected, so tests pass a scripted roll. Observer only if a UI must hear each turn.
Hot path. Add the roll, refuse an overshoot, then apply one jump.`,
          },
          {
            title: "turn",
            lang: "python",
            desc: "jumps maps a square to where it sends you. One hop.",
            code: `class Board:
    def __init__(self, n, jumps, dice):
        self.n = n
        self.jumps = jumps
        self.dice = dice
        self.pos = 0

    def turn(self):
        landed = self.pos + self.dice()
        if landed > self.n:
            return self.pos
        self.pos = self.jumps.get(landed, landed)
        return self.pos`,
          },
        ],
      },
    ],
  },
];
