import type { CheatSection } from "@/lib/cheatsheets/types";

export const lldSectionsPart3: CheatSection[] = [
{
    id: "systems",
    title: "09 \u00b7 The systems",
    intro: "Same card every time: actors, what you will build, what you will skip, the model, the pattern, the hot path, the extension. Code the hot path. Name the rest.",
    groups: [
    {
      title: "Parking lot",
      snippets: [
        { title: "Card", code: `Actors. driver, attendant.
Build. Floors, spot sizes, park, leave, a ticket, a fee by duration, a free count.
Skip. cameras and the card network.
Model. Lot owns floors of spots. A ticket points at a spot, a vehicle size, and an entry time.
Pattern. Strategy for the fee. A spot is free or taken.
Hot path. First free spot that is large enough.
Sequence. The parking sequence in UML.
Extend. A new size is a larger number. A new fee is a new strategy. The scan stays.`, lang: "plaintext" },
        { title: "Spot", code: `class Spot:
    def __init__(self, size):
        self.size = size
        self.vehicle = None

    def free(self):
        return self.vehicle is None

    def fits(self, size):
        return self.free() and self.size >= size

    def take(self, size):
        if not self.fits(size):
            return False
        self.vehicle = size
        return True

    def release(self):
        self.vehicle = None`, lang: "python", desc: "size, free, take, release" },
        { title: "Lot", code: `class Lot:
    # floors is a list of lists of Spot. first fit wins
    def __init__(self, floors):
        self.floors = floors

    def park(self, size):
        for fi, floor in enumerate(self.floors):
            for si, spot in enumerate(floor):
                if spot.take(size):
                    return fi, si
        return None

    def leave(self, fi, si):
        self.floors[fi][si].release()`, lang: "python", desc: "first fit across floors" }
      ]
    },
    {
      title: "Elevator",
      snippets: [
        { title: "Card", code: `Actors. rider.
Build. Many cars, a hall call up or down, a car call to a floor, move one floor at a time.
Skip. the weight sensor. Name a fire-service state and do not design it unless asked.
Model. Each car has a floor, a direction, and a set of stops. The system assigns a hall call to one car.
Pattern. State for idle, up, down, doors open. Matching strategy if they ask nearest versus least loaded.
Hot path. SCAN. Serve stops ahead. If none, reverse.
Sequence. Hall call joins a car's stops. Each tick asks next_stop and moves one floor. Open if the current floor is a stop.
Extend. A car in maintenance leaves the candidate set. SCAN does not change.`, lang: "plaintext" },
        { title: "next_stop", code: `def next_stop(floor, direction, stops):
    # SCAN: finish this direction, then reverse
    if not stops:
        return floor, direction

    def ahead(way):
        out = []
        for s in stops:
            if (s - floor) * way > 0:
                out.append(s)
        return out

    found = ahead(direction)
    if not found:
        direction = -direction
        found = ahead(direction)
    if not found:
        return floor, direction
    nxt = min(found) if direction > 0 else max(found)
    return nxt, direction`, lang: "python", desc: "SCAN, then reverse" }
      ]
    },
    {
      title: "Library",
      snippets: [
        { title: "Card", code: `Actors. member, librarian.
Build. Search, many copies, checkout with a due date, return, a late fine, a borrow limit.
Skip. recommendations.
Model. Book is the title. The copy is the barcode. A loan links a member and a copy.
Pattern. Strategy for the fine. Observer when a returned copy should notify the next reservation.
Hot path. Refuse a member at the limit. Otherwise take the first copy that is in.
Extend. A new fine is a new strategy. The catalog method stays.`, lang: "plaintext" },
        { title: "checkout_copy", code: `def checkout_copy(copies, member, limit, now, days):
    if len(member["loans"]) >= limit:
        return None
    for copy in copies:
        if copy["status"] == "in":
            copy["status"] = "out"
            loan = {"id": copy["id"], "due": now + days}
            member["loans"].append(loan)
            return loan
    return None`, lang: "python", desc: "limit, then first copy in" }
      ]
    },
    {
      title: "Amazon locker",
      snippets: [
        { title: "Card", code: `Actors. courier, customer.
Build. Sizes, assign a code, deposit, pickup, expire back to empty.
Skip. truck routing.
Model. A bank owns lockers. One package and one code per locker.
Pattern. State: empty, then holding. First fit is enough. Best fit is a strategy if they ask.
Hot path. drop returns a code. pickup opens only that code, then clears it.
Extend. A sweep drops code and package when now passes the deadline.`, lang: "plaintext" },
        { title: "Locker", code: `class Locker:
    def __init__(self, size):
        self.size = size
        self.code = None
        self.package = None

    def empty(self):
        return self.package is None`, lang: "python", desc: "size, code, package" },
        { title: "LockerBank", code: `class LockerBank:
    def __init__(self, lockers):
        self.lockers = lockers
        self._seq = 1000

    def drop(self, size):
        for locker in self.lockers:
            if locker.empty() and locker.size >= size:
                self._seq += 1
                locker.package = size
                locker.code = f"OTP-{self._seq}"
                return locker.code
        return None

    def pickup(self, code):
        for locker in self.lockers:
            if locker.package is not None and locker.code == code:
                locker.package = None
                locker.code = None
                return True
        return False`, lang: "python", desc: "drop generates a unique code (use `secrets` in prod) and pickup clears both." }
      ]
    },
    {
      title: "Vending machine",
      snippets: [
        { title: "Card", code: `Actors. customer, operator.
Build. Select, insert money, dispense, change, refund, sold out, restock.
Skip. the card network.
Model. Price, quantity, credit.
Pattern. State. Idle, paying, dispensed. Credit and quantity are the state in this cut.
Hot path. select returns change only when quantity and credit are enough. Otherwise it returns nothing and keeps the credit.
Extend. A new coin is another insert. Restock adds quantity.`, lang: "plaintext" },
        { title: "Vending", code: `class Vending:
    def __init__(self, price, qty):
        self.price = price
        self.qty = qty
        self.credit = 0

    def insert(self, coin):
        if coin <= 0:
            raise ValueError("coin")
        self.credit += coin

    def select(self):
        if self.qty <= 0 or self.credit < self.price:
            return None
        change = self.credit - self.price
        self.credit = 0
        self.qty -= 1
        return change

    def refund(self):
        out = self.credit
        self.credit = 0
        return out`, lang: "python", desc: "insert, select, refund" }
      ]
    },
    {
      title: "Blackjack",
      snippets: [
        { title: "Card", code: `Actors. player, dealer.
Build. A shoe, shuffle, deal two, hit, stand, dealer hits below 17, bust, a two-card 21 pays more.
Skip. tournaments.
Model. Game, deck, hand, player. The dealer is a player with a fixed policy.
Pattern. State: bet, player turn, dealer turn, settle.
Hot path. Ace is 1. Add 10 while the hand stays at or under 21.
Extend. A split is a second hand. hand_value stays.`, lang: "plaintext" },
        { title: "hand_value", code: `def hand_value(ranks):
    # ace is 1. promote an ace by 10 while the hand stays <= 21
    total = sum(ranks)
    aces = ranks.count(1)
    while aces and total + 10 <= 21:
        total += 10
        aces -= 1
    return total`, lang: "python", desc: "ace as 1 or 11" }
      ]
    },
    {
      title: "Meeting scheduler",
      snippets: [
        { title: "Card", code: `Actors. employee.
Build. A meeting with a room and people, reject conflicts, cancel, offer a later slot.
Skip. the video vendor.
Model. A meeting is an interval, a room, and attendees. Each room and each person has a list of intervals.
Pattern. None. This is overlap.
Hot path. Half-open intervals. Touching at the endpoint is free. The room and every attendee must be free.
Sequence. Check, then append the interval to the room and to each person.
Extend. Recurrence expands to many intervals. The overlap test stays.`, lang: "plaintext" },
        { title: "overlaps", code: `def overlaps(a, b):
    # half-open [start, end). touch at the endpoint is free
    return a[0] < b[1] and b[0] < a[1]`, lang: "python", desc: "half-open overlap" },
        { title: "conflicts", code: `def conflicts(slots, new):
    return any(overlaps(s, new) for s in slots)`, lang: "python", desc: "any slot hits the new one" }
      ]
    },
    {
      title: "Movie tickets",
      snippets: [
        { title: "Card", code: `Actors. customer.
Build. City, cinema, screen, show, a seat map, hold, pay, book, cancel.
Skip. recommendations.
Model. A show owns seats. A seat is free, held, or booked. A booking lists seat ids.
Pattern. State on the seat.
Hot path. All or nothing. If any wanted seat is not free, book none.
Extend. A hold expires back to free. Payment moves held to booked. One lock wraps the check and the write.`, lang: "plaintext" },
        { title: "book_seats", code: `def book_seats(seats, wanted):
    # all or nothing. hold one lock around this in production
    if any(seats[i] != "free" for i in wanted):
        return False
    for i in wanted:
        seats[i] = "booked"
    return True`, lang: "python", desc: "all or nothing" }
      ]
    },
    {
      title: "Car rental",
      snippets: [
        { title: "Card", code: `Actors. renter, agent.
Build. Search by city and dates, vehicle type, reserve, pickup, return, a late fee.
Skip. an insurance marketplace.
Model. A store owns vehicles. A reservation is one vehicle plus an interval.
Pattern. Strategy for the daily rate. State: available, reserved, rented, maintenance.
Hot path. conflicts on that vehicle, the same test as meetings.
Extend. The late fee reads the actual return time. Overlap does not change.`, lang: "plaintext" }
      ]
    },
    {
      title: "ATM",
      snippets: [
        { title: "Card", code: `Actors. card holder.
Build. Card, PIN, lock after three failures, balance, withdraw, deposit, notes the machine can actually make.
Skip. the bank's ledger. Hide it behind account.withdraw.
Model. ATM, session, PIN gate, cash drawer, transaction.
Pattern. State: idle versus authenticated. Note planning is greedy. A chain of denomination handlers is the same loop.
Hot path. PinGate locks on the third failure. dispense returns a plan or nothing. Do not start a withdrawal the drawer cannot make.
Extend. Transfer is another transaction with the same session checks.`, lang: "plaintext" },
        { title: "PinGate", code: `class PinGate:
    def __init__(self, limit=3):
        self.limit = limit
        self.fails = 0
        self.locked = False

    def check(self, ok):
        if self.locked:
            return False
        if ok:
            self.fails = 0
            return True
        self.fails += 1
        if self.fails >= self.limit:
            self.locked = True
        return False`, lang: "python", desc: "three failures lock the card" },
        { title: "dispense", code: `def dispense(amount, notes):
    # notes: list of [value, count], largest value first
    plan = {}
    left = amount
    for value, count in notes:
        use = min(count, left // value)
        if use:
            plan[value] = use
            left -= use * value
    if left:
        return None
    return plan`, lang: "python", desc: "greedy notes, or refuse" }
      ]
    },
    {
      title: "Chess",
      snippets: [
        { title: "Card", code: `Actors. two players.
Build. Board, six piece types, turns, legal moves, check, checkmate, stalemate.
Skip. clocks and AI. Name castling and en passant as the follow-up.
Model. Game, board, a piece hierarchy, move. Each piece answers targets.
Pattern. Polymorphism for movement. State for whose turn.
Hot path. A knight jumps in an L and stays on the board. Keep a move only if a pretend move does not leave your king in check.
Extend. Castling moves the king and a rook, and fails if a crossed square is attacked.`, lang: "plaintext" },
        { title: "knight_targets", code: `def knight_targets(r, c):
    jumps = (
        (1, 2),
        (1, -2),
        (-1, 2),
        (-1, -2),
        (2, 1),
        (2, -1),
        (-2, 1),
        (-2, -1),
    )
    out = []
    for dr, dc in jumps:
        nr, nc = r + dr, c + dc
        if 0 <= nr < 8 and 0 <= nc < 8:
            out.append((nr, nc))
    return out`, lang: "python", desc: "on-board L jumps" }
      ]
    },
    {
      title: "Hotel",
      snippets: [
        { title: "Card", code: `Actors. guest, receptionist.
Build. Room types, dates, book, check-in, check-out, extras on a folio, housekeeping.
Skip. loyalty points.
Model. The hotel owns rooms. A reservation is a room plus an interval. The folio collects charges.
Pattern. conflicts again. State: available, reserved, occupied, cleaning.
Hot path. Overlap on that room, same as the car and the meeting.
Extend. Checkout moves the room to cleaning, not straight to available.`, lang: "plaintext" }
      ]
    },
    {
      title: "Amazon shopping",
      snippets: [
        { title: "Card", code: `Actors. customer, seller.
Build. Catalog, cart, checkout, payment, stock, order, shipment.
Skip. the recommendation model.
Model. The cart is mutable. The order is a copy of the lines. Stock is per sku.
Pattern. Strategy for payment and shipping. Observer when the order ships. Pricing reuses Cart and PercentOff.
Hot path. If any line is short on stock, change nothing. Otherwise copy the lines, decrement, and clear the cart.
Sequence. A later cart edit must not rewrite that order.
Extend. A coupon is another pricing strategy.`, lang: "plaintext" },
        { title: "place_order", code: `def place_order(cart, stock):
    # snapshot, then decrement. later cart edits stay local
    for sku, qty, _price in cart:
        if stock.get(sku, 0) < qty:
            return None
    order = list(cart)
    for sku, qty, _price in order:
        stock[sku] -= qty
    cart.clear()
    return order`, lang: "python", desc: "snapshot, or change nothing" }
      ]
    },
    {
      title: "Stack Overflow",
      snippets: [
        { title: "Card", code: `Actors. member, moderator.
Build. Question, answer, comment, one vote each, accept, tags, reputation, close.
Skip. jobs.
Model. A question owns answers. Votes point at a post and a user. Reputation sits on the author.
Pattern. Observer: a vote updates reputation.
Hot path. The second vote by the same user on the same post is rejected.
Extend. Undo deletes the key and subtracts the delta.`, lang: "plaintext" },
        { title: "cast_vote", code: `def cast_vote(votes, rep, user, post, delta):
    # one vote per user per post. rep is the author's score
    key = (user, post)
    if key in votes:
        return False
    votes[key] = delta
    rep[post] = rep.get(post, 0) + delta
    return True`, lang: "python", desc: "one vote, then reputation" }
      ]
    },
    {
      title: "Restaurant",
      snippets: [
        { title: "Card", code: `Actors. guest, waiter, kitchen.
Build. Tables, menu, order, kitchen status, bill, pay.
Skip. delivery. That is the food-delivery card.
Model. An order belongs to one table and has lines. A bill reads the lines.
Pattern. State. Only the next status is legal.
Hot path. placed, preparing, ready, served. Served does not move again.
Extend. The kitchen display subscribes to the jump into preparing.`, lang: "plaintext" },
        { title: "advance_status", code: `def advance_status(status):
    nxt = {
        "placed": "preparing",
        "preparing": "ready",
        "ready": "served",
    }
    if status not in nxt:
        raise ValueError(status)
    return nxt[status]`, lang: "python", desc: "only the next status" }
      ]
    },
    {
      title: "Facebook",
      snippets: [
        { title: "Card", code: `Actors. member.
Build. Profile, friend request, accept, post, comment, like, a feed of friends.
Skip. ads, and the scale of chat.
Model. The request is directed. The friendship is a pair with no direction. A post belongs to a member.
Pattern. For the interview, the feed pulls recent posts of friends. Pushing into inboxes is an observer — say which you chose.
Hot path. Accept removes the pending pair and stores a frozenset, so order does not matter.
Extend. Friends-only privacy filters that pull. The friendship set stays the source of truth.`, lang: "plaintext" },
        { title: "accept_request", code: `def accept_request(pending, friends, a, b):
    # friendship becomes symmetric. the request was directed
    if (a, b) not in pending:
        return False
    pending.remove((a, b))
    friends.add(frozenset((a, b)))
    return True`, lang: "python", desc: "directed request, symmetric friends" }
      ]
    },
    {
      title: "Stock brokerage",
      snippets: [
        { title: "Card", code: `Actors. trader.
Build. Account, limit and market orders, a match, positions, cancel.
Skip. the exchange network.
Model. An order is price, quantity, side, owner. Buys and sells are two lists.
Pattern. State: open, partial, filled, cancelled. Place and cancel are commands.
Hot path. Sort buys high to low and sells low to high. Trade while the best buy is at least the best sell, at the resting sell price.
Extend. Cancel deletes only a remaining quantity. A filled quantity stays in the position.`, lang: "plaintext" },
        { title: "match_book", code: `def match_book(buys, sells):
    # [price, qty]. buys high first, sells low first
    buys.sort(key=lambda o: -o[0])
    sells.sort(key=lambda o: o[0])
    trades = []
    bi = si = 0
    while bi < len(buys) and si < len(sells) and buys[bi][0] >= sells[si][0]:
        qty = min(buys[bi][1], sells[si][1])
        trades.append((sells[si][0], qty))
        buys[bi][1] -= qty
        sells[si][1] -= qty
        if buys[bi][1] == 0:
            bi += 1
        if sells[si][1] == 0:
            si += 1
    return trades`, lang: "python", desc: "price-time, O(1) pointer advance instead of list.pop(0)" }
      ]
    },
    {
      title: "Jigsaw",
      snippets: [
        { title: "Card", code: `Actors. player.
Build. Pieces, four edges, flat or tab or blank, a shape id, place a piece when touching edges fit.
Skip. a solver.
Model. A piece has four edges. A slot knows its neighbors.
Pattern. Composite only if a locked group should place like one piece. Say that and skip it until they ask.
Hot path. A tab fits a blank of the same shape. Two tabs do not. A flat edge does not join.
Extend. Rotation cycles the four edges. The fit test stays.`, lang: "plaintext" },
        { title: "edges_fit", code: `def edges_fit(a, b):
    # edge is (kind, shape). flat never joins. tab mates blank
    pair = {"tab": "blank", "blank": "tab"}
    if a[0] not in pair or b[0] not in pair:
        return False
    return pair[a[0]] == b[0] and a[1] == b[1]`, lang: "python", desc: "tab mates blank, same shape" }
      ]
    },
    {
      title: "Airline",
      snippets: [
        { title: "Card", code: `Actors. passenger, agent.
Build. Airports, an aircraft, a flight instance, seats, book, pay, cancel.
Skip. the fare optimizer.
Model. A flight is one departure, not the route forever. Seats belong to that departure.
Pattern. The seat rule is book_seats. Fare class is a strategy.
Hot path. Same all-or-nothing seat write as the movie.
Extend. Crew is a list on the flight. It does not share the seat map.`, lang: "plaintext" }
      ]
    },
    {
      title: "ESPNcricinfo",
      snippets: [
        { title: "Card", code: `Actors. scorer, fan.
Build. Match, teams, innings, balls, runs, wickets, a scorecard.
Skip. video.
Model. A ball carries runs, a wicket flag, and whether it counted as a legal delivery.
Pattern. Observer. The scorecard and the commentary both take the ball.
Hot path. Add runs. A wicket increments wickets. Only a legal ball increments the ball count, so a wide can score and not count.
Extend. Strike rotation is a rule on the innings, using the runs just added.`, lang: "plaintext" },
        { title: "apply_ball", code: `def apply_ball(score, runs, wicket, legal):
    score["runs"] += runs
    if wicket:
        score["wickets"] += 1
    if legal:
        score["balls"] += 1
    return score`, lang: "python", desc: "runs, wicket, legal ball" }
      ]
    },
    {
      title: "LinkedIn",
      snippets: [
        { title: "Card", code: `Actors. member.
Build. Profile, experience, connect, posts, a company, a job, an application.
Skip. ads, and recruiter-search scale.
Model. Connection reuses the directed request and the symmetric accept. An application is its own object: member, job, status.
Pattern. accept_request again.
Hot path. Accept, then store the application separately from the job posting.
Extend. Search is an index you name. It is not a new parent class.`, lang: "plaintext" }
      ]
    },
    {
      title: "Ride sharing",
      snippets: [
        { title: "Card", code: `Actors. rider, driver.
Build. Request, match a free driver, accept, start, finish, fare.
Skip. map tiles and a surge research model.
Model. A trip has a rider, a driver, and a status. A driver has a position and a busy set.
Pattern. Strategy for matching and for the fare. State: requested, accepted, ongoing, done.
Hot path. Nearest free driver. One dimension is enough to show the rule.
Extend. Cancel before accept clears the trip and does not pay.`, lang: "plaintext" },
        { title: "nearest_free", code: `def nearest_free(drivers, rider, busy):
    # pairs are (id, position). skip ids in busy
    best = None
    for did, pos in drivers:
        if did in busy:
            continue
        dist = abs(pos - rider)
        if best is None or dist < best[0]:
            best = (dist, did)
    if best is None:
        return None
    return best[1]`, lang: "python", desc: "skip busy, minimize distance" }
      ]
    },
    {
      title: "Food delivery",
      snippets: [
        { title: "Card", code: `Actors. customer, restaurant, courier.
Build. Menu, order, kitchen status, assign a courier, deliver.
Skip. restaurant ranking.
Model. The kitchen uses advance_status. The courier is chosen like a driver, with nearest_free.
Pattern. State plus the matching strategy.
Hot path. Both functions. Say whether a courier is assigned at placed or at ready, and stick to it.
Extend. Two restaurants on one order means a list of suborders. Say you are not building that unless asked.`, lang: "plaintext" }
      ]
    },
    {
      title: "Tic-Tac-Toe (O(1) win check)",
      snippets: [
        { title: "Card", code: `Actors. two players.
Build. N×N board, validated move, O(1) row/col/diag win check, draw detection.
Skip. AI opponent.
Hot path. Add +1/-1 to row[r], col[c], diag, anti_diag; abs(count) == n wins.`, lang: "plaintext" },
        { title: "TicTacToe.move", code: `class TicTacToe:
    def __init__(self, n: int = 3) -> None:
        self.n = n
        self.rows, self.cols = [0] * n, [0] * n
        self.diag = self.anti = self.moves = 0
        self.grid = [[0] * n for _ in range(n)]

    def move(self, p: int, r: int, c: int) -> str:
        if self.grid[r][c] != 0:
            raise ValueError("occupied")
        self.grid[r][c] = p
        self.moves += 1
        self.rows[r] += p
        self.cols[c] += p
        if r == c: self.diag += p
        if r + c == self.n - 1: self.anti += p
        if any(abs(v) == self.n for v in (self.rows[r], self.cols[c], self.diag, self.anti)):
            return f"WIN:{p}"
        return "DRAW" if self.moves == self.n * self.n else "NEXT"`, lang: "python", desc: "O(1) per move on any N×N board" }
      ]
    },
    {
      title: "Pub/Sub broker",
      snippets: [
        { title: "Card", code: `Actors. producer, consumer group.
Build. Topics, hash-keyed partitions, append-only log, per-group offsets, Condition wait, DLQ.
Skip. Raft consensus & disk segments.
Pattern. Observer + Condition variable for non-polling consumers.
Hot path. publish hashes key -> partition; consumer polls offset and commits ack.`, lang: "plaintext" }
      ]
    },
    {
      title: "Delayed task scheduler",
      snippets: [
        { title: "Card", code: `Actors. caller, worker pool.
Build. Schedule one-shot or recurring jobs at run_at, cancel, execute in worker pool.
Skip. distributed cron persistence.
Hot path. Min-heap of (run_at, seq) + Condition.wait(timeout) waking early if a sooner job arrives.`, lang: "plaintext" }
      ]
    },
    {
      title: "In-memory file system",
      snippets: [
        { title: "Card", code: `Actors. user / shell.
Build. mkdir -p, ls, write_file, read_file, recursive size().
Pattern. Composite (FSNode -> File | Directory).
Hot path. Traverse path segments from root; distinguish File vs Directory at leaf.`, lang: "plaintext" }
      ]
    }
    ],
  }
];
