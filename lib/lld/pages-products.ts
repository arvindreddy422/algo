import type { LldPage } from "./types";

const list = "https://github.com/ashishps1/awesome-low-level-design";

export const productPages: LldPage[] = [
  {
    n: 27,
    slug: "elevator",
    part: "products",
    title: "Elevator",
    kicker: "Each car keeps a set of stops. SCAN finishes this direction, then reverses.",
    level: "advanced",
    sources: [
      { label: "Elevator — awesome-low-level-design, medium", href: list },
      { label: "Elevator SCAN — codefarm", href: "https://codefarm.in/guides/lld/06-lld-interview-problems" },
    ],
    blocks: [
      {
        type: "p",
        text: "The rider is the actor. You build many cars, a hall call up or down, a car call to a floor, and movement one floor at a time. Skip the weight sensor. Name a fire-service state and do not design it unless they ask. Each car has a floor, a direction, and a set of stops. The system assigns a hall call to one car. State covers idle, up, down, and doors open. A matching strategy appears only if they ask nearest versus least loaded.",
      },
      {
        type: "py",
        caption: "direction is 1 or -1. Stops ahead are the ones whose difference has the same sign as the direction.",
        code: `def next_stop(floor, direction, stops):
    if not stops:
        return floor, direction

    def ahead(way):
        return [stop for stop in stops if (stop - floor) * way > 0]

    found = ahead(direction)
    if not found:
        direction = -direction
        found = ahead(direction)
    if not found:
        return floor, direction
    nxt = min(found) if direction > 0 else max(found)
    return nxt, direction`,
      },
      {
        type: "p",
        text: "A hall call adds the pickup floor to that car’s stops, with the requested direction. A car call adds the destination. Each tick moves one floor toward next_stop and opens if the current floor is a stop. A car in maintenance leaves the candidate set. SCAN does not change.",
      },
      {
        type: "callout",
        tone: "say",
        title: "The simplification",
        text: "This SCAN serves every stop already accepted before it reverses. It does not look at a second hall call that appeared behind it. Say that. A full destination-dispatch system is a different problem.",
      },
    ],
  },
  {
    n: 28,
    slug: "seats",
    part: "products",
    title: "Movie seats",
    kicker: "A seat is free, held, or booked. The hold is all or nothing, and it expires.",
    level: "advanced",
    sources: [{ label: "Movie ticket booking — awesome-low-level-design, hard", href: list }],
    blocks: [
      {
        type: "p",
        text: "City, cinema, screen, and show can stay named. The object you code is the show’s seat map. A booking lists seat ids. Payment moves held to booked. A hold that outlives its deadline returns to free. Recommendations stay out.",
      },
      {
        type: "py",
        caption: "One lock on the show wraps expire and hold. Two customers cannot both observe the same seat as free.",
        code: `def expire(seats, now):
    for seat in seats:
        if seat["state"] == "held" and seat["until"] <= now:
            seat["state"] = "free"
            seat["owner"] = None

def hold(seats, wanted, owner, now, ttl):
    expire(seats, now)
    if any(seats[i]["state"] != "free" for i in wanted):
        return False
    until = now + ttl
    for i in wanted:
        seats[i] = {"state": "held", "owner": owner, "until": until}
    return True

def confirm(seats, wanted, owner, now):
    expire(seats, now)
    for i in wanted:
        seat = seats[i]
        if seat["state"] != "held" or seat["owner"] != owner:
            return False
    for i in wanted:
        seats[i] = {"state": "booked", "owner": owner, "until": None}
    return True`,
      },
      {
        type: "callout",
        tone: "trap",
        title: "Booking one seat of a pair",
        text: "If any wanted seat is not free, hold none of them. Confirm has the same shape. A second customer who arrives during payment sees held, not free, until the deadline. Say the TTL out loud. Five minutes is a fine default if they do not give you one.",
      },
    ],
  },
  {
    n: 29,
    slug: "splitwise",
    part: "products",
    title: "Splitwise",
    kicker: "Shares sum to the amount. A balance is what the group owes that person. Settle clears it.",
    level: "advanced",
    sources: [{ label: "Splitwise — awesome-low-level-design, hard", href: list }],
    blocks: [
      {
        type: "p",
        text: "Equal, exact, and percent are strategies that produce a dict of user to cents. Exact is that dict after you check the sum. Percent is amount times the percent, using integer division, with the leftover cents assigned to one user so the shares still add up. The balance map does not know which strategy ran. Skip a payment gateway. A positive balance means the group owes that person. A negative balance means they owe the group.",
      },
      {
        type: "py",
        caption: "100 cents across 3 people is 34, 33, 33. The first users absorb the remainder. Percent uses integer arithmetic and gives the leftover cents to one participant so the shares still sum.",
        code: `def equal_shares(amount, users):
    base, extra = divmod(amount, len(users))
    return {user: base + (1 if i < extra else 0) for i, user in enumerate(users)}

def add_expense(balances, payer, amount, shares):
    if sum(shares.values()) != amount:
        raise ValueError("shares must sum to the amount")
    for user, share in shares.items():
        balances[user] = balances.get(user, 0) - share
    balances[payer] = balances.get(payer, 0) + amount

def settle(balances):
    debtors = [[user, -cents] for user, cents in balances.items() if cents < 0]
    creditors = [[user, cents] for user, cents in balances.items() if cents > 0]
    i = j = 0
    transfers = []
    while i < len(debtors) and j < len(creditors):
        pay = min(debtors[i][1], creditors[j][1])
        transfers.append((debtors[i][0], creditors[j][0], pay))
        debtors[i][1] -= pay
        creditors[j][1] -= pay
        if debtors[i][1] == 0:
            i += 1
        if creditors[j][1] == 0:
            j += 1
    return transfers`,
      },
      {
        type: "callout",
        tone: "say",
        title: "Worked cents",
        text: "Ann pays 300 for Ann, Bo, and Cy, split equally. Shares are 100, 100, 100. Ann’s balance becomes +200. Bo and Cy become −100. Settle prints Bo to Ann 100, and Cy to Ann 100. That is the minimum for this map. A different pairing can exist when more people are involved. Say you used a greedy pass, not a proof of the global minimum number of edges in a dense graph.",
      },
    ],
  },
  {
    n: 30,
    slug: "limiter",
    part: "products",
    title: "Rate limiter",
    kicker: "Token bucket refills with elapsed time. allow spends one token. The clock is an argument.",
    level: "advanced",
    sources: [
      { label: "Rate limiter — designbeyondcode", href: "https://designbeyondcode.com/lld/problems/" },
      { label: "time.monotonic — docs", href: "https://docs.python.org/3/library/time.html#time.monotonic" },
    ],
    blocks: [
      {
        type: "table",
        caption: "The interface is allow(now). The strategy is which of these you construct. Start with the bucket.",
        headers: ["Algorithm", "What it remembers", "The edge"],
        rows: [
          ["Fixed window", "A counter and a window start", "A burst at the boundary can be twice the limit."],
          ["Sliding window log", "The timestamp of each hit", "Accurate, and the memory grows with the rate."],
          ["Token bucket", "Tokens and the last refill time", "Allows a burst up to the cap, then a steady rate."],
          ["Leaky bucket", "A queue that drains at a fixed rate", "Smooths the output. Extra requests wait or drop."],
        ],
      },
      {
        type: "py",
        caption: "rate is tokens per second. burst is the cap. Pass now from the test. In production, now is time.monotonic().",
        code: `class TokenBucket:
    def __init__(self, rate, burst):
        self.rate = rate
        self.burst = burst
        self.tokens = float(burst)
        self.updated = 0.0

    def allow(self, now):
        elapsed = now - self.updated
        self.tokens = min(self.burst, self.tokens + elapsed * self.rate)
        self.updated = now
        if self.tokens < 1:
            return False
        self.tokens -= 1
        return True

class Limiter:
    def __init__(self, factory):
        self.factory = factory
        self.buckets = {}

    def allow(self, key, now):
        bucket = self.buckets.get(key)
        if bucket is None:
            bucket = self.factory()
            self.buckets[key] = bucket
        return bucket.allow(now)`,
      },
      {
        type: "callout",
        tone: "say",
        title: "Many servers",
        text: "This limiter is in-process. Two app servers each have a full burst. A shared limit stores the same two numbers in Redis and updates them in one script, so the refill and the spend are atomic. I would name that and keep this code unless they ask for the store.",
      },
    ],
  },
  {
    n: 31,
    slug: "ride",
    part: "products",
    title: "Ride sharing",
    kicker: "A trip is a state machine. The driver is the nearest free one. The fare is a strategy.",
    level: "advanced",
    sources: [{ label: "Ride sharing — awesome-low-level-design, hard", href: list }],
    blocks: [
      {
        type: "p",
        text: "Actors are the rider and the driver. You build a request, an assignment, trip status, and a fare. You skip traffic prediction. Matching is a strategy if they want least-loaded after nearest. The hot path is nearest_free.",
      },
      {
        type: "py",
        caption: "Manhattan distance. busy is the set of driver ids already on a trip. A driver in that set is not a candidate.",
        code: `NEXT = {
    "requested": {"assigned", "cancelled"},
    "assigned": {"ongoing", "cancelled"},
    "ongoing": {"done"},
    "done": set(),
    "cancelled": set(),
}

def advance(status, nxt):
    if nxt not in NEXT[status]:
        raise ValueError(f"{status} -> {nxt}")
    return nxt

def nearest_free(drivers, rider, busy):
    best = None
    best_d = None
    for driver in drivers:
        if driver["id"] in busy:
            continue
        dist = abs(driver["x"] - rider["x"]) + abs(driver["y"] - rider["y"])
        if best_d is None or dist < best_d:
            best, best_d = driver, dist
    return best

class PerKm:
    def __init__(self, base, per_km):
        self.base = base
        self.per_km = per_km

    def fare(self, km):
        return self.base + self.per_km * km`,
      },
      {
        type: "callout",
        tone: "rule",
        title: "The extension",
        text: "An airport flat fare is another strategy. The trip stores the strategy it was priced with, so a later change of the default does not rewrite an ongoing trip. A cancelled trip after assignment returns that driver to the free set.",
      },
    ],
  },
];
