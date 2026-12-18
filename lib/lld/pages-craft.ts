import type { LldPage } from "./types";

export const craftPages: LldPage[] = [
  {
    n: 19,
    slug: "failures",
    part: "craft",
    title: "Cents, and an exception for a broken rule",
    kicker: "Domain code raises. The driver prints. A float is the wrong type for money.",
    level: "core",
    sources: [
      { label: "decimal — docs, when the unit is not a cent", href: "https://docs.python.org/3/library/decimal.html" },
      { label: "Built-in exceptions — docs", href: "https://docs.python.org/3/library/exceptions.html" },
    ],
    blocks: [
      {
        type: "p",
        text: "A machine-coding round is graded on the run. Print statements inside Lot.park mix the rule with the demo. Raise a small error. Let main catch it and print the sentence the human sees.",
      },
      {
        type: "py",
        caption: "Integer cents. Decimal is the alternative when the problem states a currency with a fraction that is not a hundredth. Never a binary float for a balance.",
        code: `class ParkingError(Exception):
    pass

class LotFull(ParkingError):
    pass

class BadTicket(ParkingError):
    pass

def fee_cents(entered, left, per_hour):
    minutes = left - entered
    if minutes < 0:
        raise ValueError("clock went backwards")
    hours = max(1, (minutes + 59) // 60)
    return hours * per_hour`,
      },
      {
        type: "callout",
        tone: "rule",
        title: "None is for a miss, not for a lie",
        text: "park returns None when the lot is full only if you document that. Raising LotFull is clearer once the driver must tell the two cases apart: full, versus a bad ticket at the exit. Pick one style and keep it. This section raises for a broken rule and returns None for “no free spot” on the short cheat-sheet cuts.",
      },
    ],
  },
  {
    n: 20,
    slug: "one-lock",
    part: "craft",
    title: "One lock around check and act",
    kicker: "Two threads can both see the same spot free. The lock makes the scan and the take one step.",
    level: "core",
    sources: [
      { label: "threading.Lock — docs", href: "https://docs.python.org/3/library/threading.html#lock-objects" },
      { label: "Parking lot, the race — codefarm", href: "https://codefarm.in/guides/lld/06-lld-interview-problems" },
    ],
    blocks: [
      {
        type: "p",
        text: "The bug is always the same shape. Read “is it free,” then write “it is mine,” with a gap in between. A second caller does the same read. Seats, spots, inventory, and a withdraw from a balance all have this gap. Hold one lock from the check through the write.",
      },
      {
        type: "py",
        caption: "A coarse lock around a handful of list operations is the right first design. Finer locks, per floor or per seat row, are a follow-up you name and do not build unless they ask.",
        code: `import threading

class Lot:
    def __init__(self, floors):
        self.floors = floors
        self._lock = threading.Lock()

    def park(self, size, now):
        with self._lock:
            for fi, floor in enumerate(self.floors):
                for si, spot in enumerate(floor):
                    if spot.take(size):
                        return Ticket(fi, si, size, now)
            raise LotFull()`,
      },
      {
        type: "ul",
        items: [
          "The same lock guards leave, so two exits cannot charge one ticket.",
          "Do not call out to a payment network while holding the lock. Take the spot, release the lock, then charge. If the charge fails, a compensating leave runs.",
          "Inject the clock. Tests pass now. They do not sleep.",
          "Say this if they ask about many app servers: the lock is in-process. A second process needs a database row lock or a compare-and-set on the seat.",
        ],
      },
      {
        type: "callout",
        tone: "say",
        title: "The sentence",
        text: "park holds one lock around the duplicate check, the scan, and the take. The critical section is dict and list operations. I would not lock per spot unless the lot were under contention this design cannot meet.",
      },
    ],
  },
  {
    n: 21,
    slug: "driver",
    part: "craft",
    title: "A driver that shows three flows",
    kicker: "Happy path, the rejection, and one extension. Run it before you add the fourth feature.",
    level: "core",
    sources: [{ label: "Working beats complete — ByteAtlas", href: "https://byteatlas.app/low-level-design/how-to-approach-an-lld-interview" }],
    blocks: [
      {
        type: "p",
        text: "Machine coding wants a main you can run in front of them. Three prints are enough: a car gets a ticket, a second car is refused or a too-big vehicle is refused, and leave frees the spot so the next car fits. Name the classes above this function. Do not start with the driver and discover the model at the end.",
      },
      {
        type: "py",
        caption: "Spot, Lot, Ticket, LotFull, and HourlyFee are the parking page. This is only main. The fee is already injected, so a weekend rate is a new class and a one-line swap.",
        code: `def main():
    spot = Spot(size=2)
    lot = Lot([[spot]])
    fee = HourlyFee(per_hour=100)
    ticket = lot.park(size=2, now=0)
    print("parked", ticket.floor, ticket.spot)
    try:
        lot.park(size=2, now=1)
    except LotFull:
        print("full")
    print("fee", fee.price(ticket.entered, left=90))
    lot.leave(ticket)

if __name__ == "__main__":
    main()`,
      },
      {
        type: "callout",
        tone: "rule",
        title: "Order of work",
        text: "Spot and Lot first, with park and leave. Then the driver. Then the fee strategy. Then the lock, once two gates are in the requirements. Each step still runs.",
      },
    ],
  },
];
