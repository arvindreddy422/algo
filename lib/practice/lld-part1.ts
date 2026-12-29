import type { PracticeProblem } from "./types";

export const lldProblemsPart1: PracticeProblem[] = [
  {
    number: 1,
    slug: "tic-tac-toe",
    track: "lld",
    title: "Tic-Tac-Toe & Generalized N×N Win Engine",
    tier: "Beginner",
    difficulty: "Easy",
    timeboxMinutes: 45,
    topics: ["OOP Modeling", "O(1) Win Check", "Strategy", "Validation"],
    summary: "Model a turn-based N×N board game with clean domain exceptions, pluggable players (human/bot), and O(1) win/draw detection.",
    openingPrompt:
      "Design and implement an extensible N×N Tic-Tac-Toe game engine in memory. Two players take turns placing marks until someone wins or the board ends in a draw.",
    generalConversation: [
      {
        question: "Is the board fixed at 3×3 or should it support an arbitrary N×N grid?",
        answer: "Support arbitrary N×N (default 3). Make win checking scale cleanly without scanning the whole board on every move.",
      },
      {
        question: "Should we handle UI rendering, or just a clean game service + driver?",
        answer: "In-memory game engine with a thin CLI/driver showing a win, a draw, and an invalid move.",
      },
      {
        question: "Could we have a bot player later?",
        answer: "Yes—design the Player abstraction so a Human or RandomBot/MinimaxBot can plug in cleanly.",
      },
    ],
    functionalRequirements: [
      "Initialize an N×N board with 2+ players (unique Piece/Symbol per player).",
      "Execute `make_move(player, row, col)` validating bounds, empty cell, turn order, and game-not-finished state.",
      "Detect win (row, column, main diagonal, anti-diagonal) and draw (`moves == N*N`) immediately after each move.",
      "Support undoing the last move or resetting a match cleanly.",
    ],
    nonFunctionalRequirements: [
      "O(1) time per `make_move` win check (using row/col/diagonal counters per player).",
      "Zero silent boolean failures on illegal moves—raise explicit domain exceptions (`InvalidMoveError`, `GameOverError`).",
      "Clean separation between `Board`, `Player` strategy, and `Game` orchestrator.",
    ],
    outOfScope: [
      "Network multiplayer, persistent database match history, or complex GUI.",
    ],
    followUps: [
      "How would you extend this to 3+ players on a larger N×N board with K-in-a-row win condition?",
      "How do you support `undo()` while preserving O(1) win-check counters?",
      "If two concurrent threads call `make_move` at once (web API), where does the single lock live?",
    ],
    hints: [
      {
        level: 1,
        title: "Core Entities & State Ownership",
        content: "Separate `Piece` (enum), `Board` (grid + move count), `Player` (owns `Piece` + `MoveStrategy`), and `Game` (turn queue, status: `IN_PROGRESS | WON | DRAW`, move history stack).",
      },
      {
        level: 2,
        title: "O(1) Win Detection Formula",
        content: "Maintain `rows[player][r]`, `cols[player][c]`, `diag[player]`, and `antiDiag[player]`. On `(r, c)`, increment each matching counter; if any hits `N`, that player wins in O(1).",
      },
      {
        level: 3,
        title: "Domain Invariants & Traps",
        content: "Check `game.status != IN_PROGRESS` *before* checking cell occupancy so moves after game over return `GameOverError`. For `undo()`, pop `(r, c, player)` from a history stack and decrement the same counters.",
      },
    ],
    useChecklist: [
      "O(1) row/col/diagonal counters per player",
      "Explicit domain exceptions (`InvalidMoveError`, `GameOverError`)",
      "`MoveStrategy` / `Player` protocol for Human vs. Bot",
      "Move history stack for clean `undo()`",
    ],
    avoidChecklist: [
      "O(N²) full-board scan on every move",
      "Mixing `input()` / `print()` I/O inside `Board` or `Game` core logic",
      "Returning generic `False` on illegal moves without reason",
    ],
    references: [
      { title: "Tic-Tac-Toe & ATM Dispenser", href: "/lld/tic-tac-toe-and-atm", kind: "Solution" },
      { title: "Strategy Pattern", href: "/lld/strategy", kind: "Pattern" },
      { title: "LLD Cheatsheet: O(1) Win Check", href: "/cheatsheets/lld", kind: "Guide" },
    ],
  },
  {
    number: 2,
    slug: "connect-four",
    track: "lld",
    title: "Connect Four (2D Gravity Grid & Win Engine)",
    tier: "Beginner",
    difficulty: "Easy",
    timeboxMinutes: 45,
    topics: ["2D Grid", "State Validation", "Directional Scan", "Clean OOP"],
    summary: "Design a 6×7 gravity-drop grid game with column-top tracking, explicit turn rules, and 4-axis win scanning.",
    openingPrompt:
      "Build the backend engine for Connect Four on a 6×7 board where players drop discs into a column and win by connecting 4 in a row.",
    generalConversation: [
      {
        question: "Do players choose both row and column, or only the column?",
        answer: "Only the column—the disc falls to the lowest unoccupied row in that column.",
      },
      {
        question: "Should board dimensions and target streak length (4) be configurable?",
        answer: "Yes, default 6 rows × 7 cols and connect-4, parameterized via constructor.",
      },
    ],
    functionalRequirements: [
      "`drop_disc(player, col)` places the disc in the lowest empty row of `col`.",
      "Reject moves to full columns, out-of-range columns, wrong player turn, or finished games.",
      "Check 4-in-a-row horizontally, vertically, and along both diagonals from the newly placed cell.",
      "Track scores across a best-of-N series.",
    ],
    nonFunctionalRequirements: [
      "O(1) column drop height lookup using a `next_free_row[col]` array.",
      "Win check inspects only the 4 axes around `(row, col)` (O(K) where K=4), not the entire grid.",
    ],
    outOfScope: ["Minimax AI solver or networked WebSockets."],
    followUps: [
      "How do you support a 'pop out' variant where a player removes their own disc from the bottom of a column?",
      "How would you persist and replay a game from a compact move log?",
    ],
    hints: [
      {
        level: 1,
        title: "Column Gravity Optimization",
        content: "Keep `col_heights = [rows - 1] * cols`. When dropping into `col`, if `col_heights[col] < 0`, raise `ColumnFullError`; otherwise place at `row = col_heights[col]` and decrement.",
      },
      {
        level: 2,
        title: "4-Axis Bidirectional Scan",
        content: "Define 4 direction vectors `[(0, 1), (1, 0), (1, 1), (1, -1)]`. For each `(dr, dc)`, count contiguous matching discs in `+dir` and `-dir`; if `1 + pos + neg >= target`, declare winner.",
      },
      {
        level: 3,
        title: "Match Series Orchestration",
        content: "Separate `Grid` (pure board physics) from `Match` / `Tournament` (tracks rounds won and resets the grid cleanly between rounds).",
      },
    ],
    useChecklist: [
      "`col_heights` array for O(1) drop placement",
      "4 direction vectors scanning outward from `(r, c)`",
      "Clean `Grid` vs. `Match` separation",
    ],
    avoidChecklist: [
      "Looping from row 0..5 on every drop",
      "Hardcoding 6, 7, and 4 magic numbers inside win logic",
    ],
    references: [
      { title: "Machine Coding Ladder: Connect Four", href: "/machine-coding", kind: "Solution" },
      { title: "Encapsulation & Domain Rules", href: "/lld/wallet", kind: "Pattern" },
    ],
  },
  {
    number: 3,
    slug: "snake-and-ladder",
    track: "lld",
    title: "Snake & Ladder Board Game Engine",
    tier: "Beginner",
    difficulty: "Easy",
    timeboxMinutes: 45,
    topics: ["Polymorphism", "Queue / Turns", "Config Validation", "Strategy"],
    summary: "Model a configurable Snake & Ladder board using polymorphic Jumpers, cycle detection, and overshoot strategies.",
    openingPrompt:
      "Design a multiplayer Snake & Ladder game engine supporting custom board sizes, snakes, ladders, and configurable dice rules.",
    generalConversation: [
      {
        question: "What happens if a player rolls past square 100 (overshoot)?",
        answer: "By default stay in place, but make overshoot behavior configurable (stay vs. bounce back).",
      },
      {
        question: "Can snakes or ladders chain together, or form an infinite loop?",
        answer: "Validate board setup at construction time to reject overlapping starts or cycles!",
      },
    ],
    functionalRequirements: [
      "Support N-square board (default 100), M players, and K dice (`Dice` strategy / injected RNG for deterministic tests).",
      "Model snakes (`start > end`) and ladders (`start < end`) uniformly as board transitions.",
      "Advance turns in FIFO order, support bonus turn on rolling a 6 (optional rule), and declare winner on reaching final square.",
    ],
    nonFunctionalRequirements: [
      "Cycle and invalid-jump validation during board initialization (fail fast before game starts).",
      "Deterministic testing by injecting a scripted/fake `Dice`.",
    ],
    outOfScope: ["2D coordinate graphics rendering."],
    followUps: [
      "How do you add special power-up cells (e.g., 'skip next turn', 'extra roll', 'swap with leader') without modifying the core turn loop?",
      "How do you detect a snake-ladder cycle during board setup?",
    ],
    hints: [
      {
        level: 1,
        title: "Unify Snakes & Ladders",
        content: "Both are `Jump(start, end)` entries in a `dict[int, Jump]` on `Board`. Validate `1 < start < size` and no duplicate `start` squares.",
      },
      {
        level: 2,
        title: "Cycle Detection at Setup",
        content: "Follow `curr = jumps[curr].end` with a `visited` set for every jump start; if `curr` revisits a square in `visited`, raise `BoardCycleError`.",
      },
      {
        level: 3,
        title: "Injected Dice for Deterministic Tests",
        content: "Define a `Dice` protocol (`roll() -> int`). Pass `FakeDice([4, 6, 2])` in unit tests so turn transitions and overshoot never rely on `random.randint`.",
      },
    ],
    useChecklist: [
      "Unified `Jump` / `BoardEffect` map instead of separate snake & ladder loops",
      "Cycle validation at board creation",
      "Injectable `Dice` protocol for deterministic testing",
    ],
    avoidChecklist: [
      "Calling `random.randint` directly inside `Game.play_turn()`",
      "Allowing unbounded `while pos in jumps:` loops without cycle checks",
    ],
    references: [
      { title: "Snake and Ladder Design", href: "/lld/snake", kind: "Solution" },
      { title: "One Loop, Many Types (Polymorphism)", href: "/lld/chorus", kind: "Pattern" },
    ],
  },
  {
    number: 4,
    slug: "shopping-cart-pricing",
    track: "lld",
    title: "Shopping Cart & Pluggable Pricing Rules",
    tier: "Beginner",
    difficulty: "Medium",
    timeboxMinutes: 60,
    topics: ["Strategy", "Chain of Responsibility", "Integer Cents", "Open/Closed"],
    summary: "Build an e-commerce cart & checkout pricing pipeline supporting stackable coupons, BOGO rules, tax, and zero float drift.",
    openingPrompt:
      "Design a shopping cart and pricing engine that computes itemized subtotals, applies promotional discounts and taxes, and stays open for new promo types.",
    generalConversation: [
      {
        question: "What promo types should work right now?",
        answer: "Percentage off cart, fixed amount off over threshold, BOGO / buy-X-get-Y on specific SKUs, and regional tax.",
      },
      {
        question: "Can multiple promos stack, and in what order?",
        answer: "Yes—apply item-level promos first, then cart-level discounts (capped at >= 0), then tax on the discounted subtotal.",
      },
    ],
    functionalRequirements: [
      "Add/update/remove line items (`sku`, `unit_price_cents`, `qty`) in a `Cart`.",
      "Apply an ordered pipeline of `PricingRule` implementations producing itemized `DiscountLine` breakdown.",
      "Support non-stackable vs. stackable coupon priorities and minimum cart threshold checks.",
    ],
    nonFunctionalRequirements: [
      "All money stored and calculated strictly in integer minor units (`cents: int`), never `float`.",
      "Adding a new rule (e.g., VIP tier discount) requires zero changes to `Cart` or `PricingEngine` (Open/Closed Principle).",
    ],
    outOfScope: ["Inventory reservation or external payment gateway HTTP calls."],
    followUps: [
      "How do you pick the best single coupon automatically when coupons are mutually exclusive?",
      "How do you allocate a $10 cart-wide coupon proportionally across 3 line items for partial refunds without losing a penny?",
    ],
    hints: [
      {
        level: 1,
        title: "Immutable Quote Snapshot",
        content: "Keep `Cart` mutating only items/coupons; `PricingEngine.quote(cart)` returns an immutable `PriceQuote(subtotal_cents, discounts, tax_cents, total_cents)`.",
      },
      {
        level: 2,
        title: "Ordered Rule Pipeline",
        content: "Give each `PricingRule` a `phase` (`ITEM | CART | TAX`) or sort rules deterministically so item BOGO never gets double-counted before cart percentage.",
      },
      {
        level: 3,
        title: "Penny-Exact Rounding & Floors",
        content: "Clamp discounts with `min(discount, running_total)` so total never goes negative. For proportional refund splits, distribute remainder pennies one by one to the largest remainders.",
      },
    ],
    useChecklist: [
      "Integer cents everywhere (`price_cents: int`)",
      "`PricingRule` protocol (Open/Closed pipeline)",
      "Ordered phases (`ITEM` -> `CART` -> `TAX`) & floor at 0",
    ],
    avoidChecklist: [
      "Using `float` for currency (`0.1 + 0.2 != 0.3`)",
      "`if coupon.type == 'BOGO': ... elif ...` inside `Cart.total()`",
    ],
    references: [
      { title: "Open/Closed & Cart Design", href: "/lld/open-closed", kind: "Pattern" },
      { title: "Cents & Explicit Failures", href: "/lld/failures", kind: "Guide" },
      { title: "Machine Coding: Pricing Cart", href: "/machine-coding", kind: "Solution" },
    ],
  },
  {
    number: 5,
    slug: "parking-lot",
    track: "lld",
    title: "Multi-Level Parking Lot System",
    tier: "Beginner",
    difficulty: "Medium",
    timeboxMinutes: 60,
    topics: ["Strategy", "Factory", "O(1) Availability", "Thread Safety"],
    summary: "Classic OOP round: multi-floor parking garage with vehicle/spot sizing, pluggable allocation & pricing strategies, and display boards.",
    openingPrompt:
      "Design a multi-floor parking lot system with multiple entry and exit gates, supporting bikes, cars, and trucks with flexible hourly/flat pricing.",
    generalConversation: [
      {
        question: "Can a smaller vehicle park in a larger spot if its size is full?",
        answer: "Let's make that an allocation policy—by default exact fit or smallest fitting spot (`BIKE -> COMPACT -> LARGE`).",
      },
      {
        question: "How many entry/exit gates, and can cars enter concurrently?",
        answer: "Multiple gates; concurrent `park()` calls must never assign the same spot to two vehicles.",
      },
      {
        question: "What pricing rules should we support?",
        answer: "Hourly tiered pricing (e.g., first 2h flat, then per-hour) and weekend/EV surcharge via Strategy.",
      },
    ],
    functionalRequirements: [
      "`park(vehicle, gate_id) -> Ticket`: finds nearest/best available fitting spot and marks it occupied atomically.",
      "`unpark(ticket_id, exit_gate_id) -> Receipt`: frees spot, calculates fee via `PricingStrategy`, records payment.",
      "Live `DisplayBoard` per floor showing free spots by `SpotType` in O(1).",
    ],
    nonFunctionalRequirements: [
      "Thread-safe spot assignment under concurrent gate entries.",
      "O(1) or O(log S) spot lookup using per-floor / per-type min-heaps or free sets instead of scanning every spot.",
      "Decouple allocation (`NearestFirst`, `BestFit`) and pricing (`Hourly`, `Flat`) via interfaces.",
    ],
    outOfScope: ["License plate OCR hardware or distributed multi-lot replication."],
    followUps: [
      "How do you add EV charging spots with an extra per-kWh fee without rewriting `ParkingSpot`?",
      "What if a driver loses their ticket—how do you support lookup by license plate?",
      "How do you ensure a spot isn't freed until payment succeeds, or handle failed payments cleanly?",
    ],
    hints: [
      {
        level: 1,
        title: "Ownership Hierarchy",
        content: "`ParkingLot` owns `Floor[]` and active `Ticket` map; `Floor` owns `ParkingSpot[]` and free-spot indexes (`free_by_type[SpotType]`); `Gate` delegates to `ParkingLotService`.",
      },
      {
        level: 2,
        title: "Separate Allocation from Billing",
        content: "Keep `SpotAllocationStrategy.find_spot(lot, vehicle)` and `PricingStrategy.calculate(ticket, exit_time)` completely independent of `Spot` and `Ticket`.",
      },
      {
        level: 3,
        title: "Atomic Park & Observer Display Board",
        content: "Wrap `find_spot` + `spot.occupy(vehicle)` + `floor.decrement_counter()` under a lock (or floor-level lock). Notify `DisplayBoard` via Observer or read directly from O(1) floor counters.",
      },
    ],
    useChecklist: [
      "O(1) free-spot sets/heaps + per-floor availability counters",
      "Pluggable `AllocationStrategy` & `PricingStrategy`",
      "Atomic check-and-occupy around `spot` assignment",
      "Injected `Clock` for deterministic billing tests",
    ],
    avoidChecklist: [
      "Scanning all floors & spots linearly on every `park()`",
      "Putting payment gateway I/O inside the spot-allocation lock",
      "Boolean flags everywhere instead of explicit `TicketStatus` & domain exceptions",
    ],
    references: [
      { title: "Parking Lot Deep Dive", href: "/lld/parking", kind: "Solution" },
      { title: "Strategy Pattern", href: "/lld/strategy", kind: "Pattern" },
      { title: "One Lock Around Check & Act", href: "/lld/one-lock", kind: "Concurrency" },
    ],
  },
  {
    number: 6,
    slug: "amazon-locker",
    track: "lld",
    title: "Amazon Locker & Pickup Hub",
    tier: "Beginner",
    difficulty: "Medium",
    timeboxMinutes: 60,
    topics: ["Size Matching", "OTP State Machine", "Expiry Cleanup", "Injected Clock"],
    summary: "Model package drop-off by couriers, size-up compartment fallback, OTP generation/verification, and expired package returns.",
    openingPrompt:
      "Design an Amazon Locker bank system where couriers deposit packages of various sizes and customers pick them up using a time-limited OTP.",
    generalConversation: [
      {
        question: "If all Medium compartments are full, can a Medium package go into a Large compartment?",
        answer: "Yes—use smallest available compartment `>= package.size`.",
      },
      {
        question: "How long is a pickup code valid, and what happens on expiration?",
        answer: "Valid for 3 days (configurable). Expired packages must be marked `EXPIRED` and collected by a courier to free the compartment.",
      },
    ],
    functionalRequirements: [
      "`deposit(package) -> Assignment(compartment_id, otp)`: finds smallest free compartment `>= package.size`, locks it, issues OTP.",
      "`pickup(compartment_id, otp) -> Package`: verifies OTP and expiry, opens compartment, marks compartment free.",
      "`collect_expired(now) -> list[Package]`: releases expired compartments for return-to-sender.",
    ],
    nonFunctionalRequirements: [
      "Zero `time.sleep` in tests—inject a `Clock` interface for deterministic 3-day expiry testing.",
      "Protect against brute-force OTP guesses (max attempts -> lock compartment or require courier reset).",
    ],
    outOfScope: ["Hardware solenoid GPIO drivers or SMS/email delivery."],
    followUps: [
      "How do you support customer returns (customer drops a package for courier pickup)?",
      "What if the locker has multiple banks across a city—how do you assign the nearest bank with capacity?",
    ],
    hints: [
      {
        level: 1,
        title: "Core Entities",
        content: "`Compartment(id, size, status)`, `Package(id, size)`, `LockerSlotToken(otp, package_id, expires_at, failed_attempts)`, and `LockerBank`.",
      },
      {
        level: 2,
        title: "Size-Up Allocation",
        content: "Order `Size` enum `(SMALL=1, MEDIUM=2, LARGE=3)`. Iterate sizes from `package.size` upward and pop from `free_compartments[size]`.",
      },
      {
        level: 3,
        title: "Check Expiry Inside Pickup",
        content: "Do not rely solely on a background sweep: `pickup()` must check `clock.now() > token.expires_at` before releasing the package.",
      },
    ],
    useChecklist: [
      "Injected `Clock` for expiry verification",
      "Size-up compartment lookup via `free_by_size` queues",
      "Explicit `CompartmentState` (`FREE | OCCUPIED | EXPIRED_HOLD`)",
    ],
    avoidChecklist: [
      "Only checking expiry in a cron sweep (stale reads between sweeps)",
      "Storing plain global mutable state without `LockerBank` encapsulation",
    ],
    references: [
      { title: "Machine Coding: Amazon Locker", href: "/machine-coding", kind: "Solution" },
      { title: "Clocks, Fakes & Concurrency Tests", href: "/lld/testing-and-wiring", kind: "Guide" },
    ],
  },
  {
    number: 7,
    slug: "vending-machine",
    track: "lld",
    title: "Vending Machine (State Pattern & Change Guard)",
    tier: "Intermediate",
    difficulty: "Medium",
    timeboxMinutes: 60,
    topics: ["State Pattern", "Inventory", "Rollback / Refund", "Invariants"],
    summary: "Model a multi-state vending machine that checks both item stock and exact change availability before dispensing.",
    openingPrompt:
      "Design a vending machine supporting item selection, inserting coins/notes, dispensing items, returning exact change, and cancelling mid-transaction.",
    generalConversation: [
      {
        question: "What if the machine has the item, the user inserted $2 for a $1.25 item, but the machine lacks $0.75 in change?",
        answer: "Must detect insufficient change *before* dispensing the item, reject/cancel, and refund the user's inserted coins!",
      },
      {
        question: "Can an operator restock items and coins while idle?",
        answer: "Yes—allow admin restock only in `IDLE` or `MAINTENANCE` state.",
      },
    ],
    functionalRequirements: [
      "States: `IDLE` -> `HAS_MONEY` -> `DISPENSING` (plus `OUT_OF_STOCK` / `CANCELLED` refund).",
      "Support `insert_coin(denom)`, `select_item(code)`, `dispense()`, and `cancel_and_refund()`.",
      "Maintain both `Inventory` (item slots & quantities) and `CashBox` (coin counts per denomination).",
    ],
    nonFunctionalRequirements: [
      "Atomic dispense: never deduct item inventory unless change computation succeeds first.",
      "State-specific invalid transitions raise explicit errors (`InvalidStateError`) rather than huge `if/elif` trees.",
    ],
    outOfScope: ["Card terminal NFC protocol or physical motor sensors."],
    followUps: [
      "Greedy change-making fails for weird coin sets (e.g., coins `[1, 3, 4]` for `6`). How do you handle arbitrary coin denominations?",
      "If a user inserts two $1 coins and cancels, should they get the exact coins back or equivalent value?",
    ],
    hints: [
      {
        level: 1,
        title: "State Pattern Layout",
        content: "Define `MachineState` interface (`insert_coin`, `select_item`, `dispense`, `cancel`) with concrete classes `IdleState`, `HasMoneyState`, `DispensingState` holding a reference to `VendingMachine`.",
      },
      {
        level: 2,
        title: "Change Check Before Commit",
        content: "Compute `change_plan = cash_box.plan_change(inserted_total - item.price, temp_inserted_coins)` *before* mutating item quantity or cash_box.",
      },
      {
        level: 3,
        title: "Greedy vs. Bounded DP for Change",
        content: "For standard US/INR coin denominations greedy largest-first is optimal; for arbitrary coin sets use bounded coin-change DP over `cash_box` counts.",
      },
    ],
    useChecklist: [
      "State pattern (`IdleState`, `HasMoneyState`, `DispensingState`)",
      "Compute & verify exact change *before* deducting item stock",
      "Integer cents for all denominations & prices",
    ],
    avoidChecklist: [
      "Dispensing the item first and crashing halfway through making change",
      "Giant nested `if state == ... and action == ...` monolith",
    ],
    references: [
      { title: "Vending Machine Deep Dive", href: "/lld/vending", kind: "Solution" },
      { title: "State Pattern", href: "/lld/state", kind: "Pattern" },
    ],
  },
  {
    number: 8,
    slug: "atm-dispenser",
    track: "lld",
    title: "ATM Cash Dispenser & Card Session",
    tier: "Intermediate",
    difficulty: "Medium",
    timeboxMinutes: 60,
    topics: ["Chain of Responsibility", "State Pattern", "Security Invariants", "Transactions"],
    summary: "Combine State Pattern (card/PIN/session) with Chain of Responsibility for denomination note dispensing and atomic balance updates.",
    openingPrompt:
      "Design an ATM system supporting card insertion, PIN verification with lockout, balance inquiry, and cash withdrawal across multiple bill denominations.",
    generalConversation: [
      {
        question: "What denominations exist and how should bills be dispensed?",
        answer: "E.g. $100, $50, $20, $10 (or ₹2000, ₹500, ₹200, ₹100). Minimize total notes using available ATM cassette inventory.",
      },
      {
        question: "What happens if PIN fails 3 times, or ATM lacks notes to form the requested amount?",
        answer: "3 failed PINs lock the card; un-formable amounts (like $15) or empty cassettes reject withdrawal without debiting the bank account!",
      },
    ],
    functionalRequirements: [
      "Session states: `IDLE` -> `CARD_INSERTED` -> `AUTHENTICATED` -> `EJECTED`.",
      "PIN verification with max-attempt lockout (`PinGate`) and card ejection on cancel.",
      "Cash withdrawal verifies: (1) amount is valid multiple, (2) account balance sufficient, (3) ATM cassettes can form exact sum—then debits account and dispenses notes.",
    ],
    nonFunctionalRequirements: [
      "Account debit and ATM cassette deduction must roll back cleanly if dispensing cannot complete.",
      "Extensible denomination pipeline (`Chain of Responsibility`) so adding/removing a note denomination takes one node.",
    ],
    outOfScope: ["ISO-8583 banking wire protocol or physical card reader hardware."],
    followUps: [
      "How do you handle the case where the bank account was debited, and the physical dispenser jams mid-dispense?",
      "Why can greedy Chain of Responsibility fail if the ATM has `$50 x 1, $20 x 3` and the user asks for `$60`?",
    ],
    hints: [
      {
        level: 1,
        title: "Two Distinct Patterns",
        content: "Use **State** for the user session (`Idle -> HasCard -> Authenticated`) and **Chain of Responsibility** (`NoteHandler(denom, next)`) for cash allocation.",
      },
      {
        level: 2,
        title: "Dry-Run Before Mutating Cassettes",
        content: "Have the dispenser chain compute a `dispense_plan: dict[int, int]` first (or roll back remainder > 0) before committing both account debit and cassette decrement.",
      },
      {
        level: 3,
        title: "Greedy Trap ($60 with $50+$20s)",
        content: "Point out to the interviewer that greedy `$50` leaves `$10` unpayable when `3×$20` would work—mention bounded backtracking / DP as the clean fix.",
      },
    ],
    useChecklist: [
      "State pattern for Card/PIN/Session lifecycle",
      "Chain of Responsibility (with dry-run / rollback on remainder != 0)",
      "Separate `BankService` port from `CashDispenser` hardware abstraction",
    ],
    avoidChecklist: [
      "Debiting the user's account before checking whether ATM cassettes can form the amount",
      "Mutating cassette counts inside the chain before confirming `remainder == 0`",
    ],
    references: [
      { title: "Tic-Tac-Toe & ATM Dispenser", href: "/lld/tic-tac-toe-and-atm", kind: "Solution" },
      { title: "State Pattern", href: "/lld/state", kind: "Pattern" },
      { title: "If You See This, Grab That", href: "/lld/grab", kind: "Pattern" },
    ],
  },
  {
    number: 9,
    slug: "library-management",
    track: "lld",
    title: "Library Management System",
    tier: "Intermediate",
    difficulty: "Medium",
    timeboxMinutes: 60,
    topics: ["Catalog vs Copy Modeling", "Indexing", "Notifications", "Fines"],
    summary: "Separate abstract Book metadata from physical BookItem barcodes, enforce checkout quotas, and trigger reservation notifications.",
    openingPrompt:
      "Design a library management system supporting book catalog search, physical copy checkouts, returns, overdue fines, and waitlisted reservations.",
    generalConversation: [
      {
        question: "If there are 5 physical copies of 'DDIA', how do we track which exact copy a member borrowed?",
        answer: "Model `Book` (ISBN/title/author metadata) separately from `BookItem` (unique barcode, rack location, status).",
      },
      {
        question: "What limits apply to members?",
        answer: "Max 5 active borrowed books per member, 14-day loan window, $1/day overdue fine, and FIFO reservation queue.",
      },
    ],
    functionalRequirements: [
      "Search catalog by title, author, subject, or ISBN.",
      "Checkout and return physical `BookItem` by barcode; enforce member active loan cap and block checkout if reserved by someone ahead in queue.",
      "Reserve an out-of-stock `Book`; notify the first waitlisted member when any copy is returned.",
    ],
    nonFunctionalRequirements: [
      "O(1) lookup by barcode and inverted indexes for title/author search.",
      "Injected `Clock` for overdue fine calculations.",
    ],
    outOfScope: ["Full-text search Lucene engine or physical RFID gate hardware."],
    followUps: [
      "When a reserved book is returned and Member A is notified, how long is it held for A before moving to Member B?",
      "How do you handle a member renewing a book when someone else has an active reservation?",
    ],
    hints: [
      {
        level: 1,
        title: "Book vs. BookItem Separation",
        content: "Never put `borrowed_by` or `rack` on `Book`. `Book` is the catalog title; `BookItem` is the physical barcode instance with `status: AVAILABLE | LOANED | RESERVED | LOST`.",
      },
      {
        level: 2,
        title: "Reservation Queue & Observer",
        content: "Keep a `deque[MemberId]` per `Book` (ISBN). On `return_item(barcode, now)`, compute fine, and if queue is non-empty, mark `BookItem` `RESERVED` (not `AVAILABLE`) and emit a `NotificationEvent`.",
      },
      {
        level: 3,
        title: "Hold Expiration Edge Case",
        content: "Store `hold_expires_at` on the reservation; renewals fail if `len(reservations) > 0`.",
      },
    ],
    useChecklist: [
      "`Book` (metadata) vs. `BookItem` (physical barcode) split",
      "FIFO `deque` reservation queue per ISBN",
      "Observer / `Notifier` interface for waitlist alerts",
    ],
    avoidChecklist: [
      "Conflating `Book` and `BookItem` into one class",
      "Making a returned reserved book `AVAILABLE` so a walk-in steals it before the waitlisted member",
    ],
    references: [
      { title: "Library Design", href: "/lld/library", kind: "Solution" },
      { title: "Observer Pattern", href: "/lld/observer", kind: "Pattern" },
    ],
  },
  {
    number: 10,
    slug: "async-logging-framework",
    track: "lld",
    title: "Logging Framework (Filter Chain, Formatter & Async Sinks)",
    tier: "Intermediate",
    difficulty: "Medium",
    timeboxMinutes: 60,
    topics: ["Chain of Responsibility", "Observer / Sinks", "Singleton / Factory", "Async Queue"],
    summary: "Build a structured logging framework with level filtering, pluggable formatters (JSON/Text), and thread-safe async sinks.",
    openingPrompt:
      "Design an extensible logging framework (like Python `logging` or Go `slog`) supporting log levels, custom formatters, and multiple output destinations.",
    generalConversation: [
      {
        question: "What log levels and output sinks are needed?",
        answer: "DEBUG, INFO, WARN, ERROR, FATAL; Console, File (with rotation hook), and Remote/Memory sinks.",
      },
      {
        question: "Should log writes block application request threads if a file/remote sink is slow?",
        answer: "Support both synchronous mode and an async buffered dispatcher with graceful flush on shutdown!",
      },
    ],
    functionalRequirements: [
      "Configure minimum `LogLevel` globally and/or per sink.",
      "Format `LogRecord(ts, level, msg, fields)` via `Formatter` (`TextFormatter`, `JsonFormatter`).",
      "Dispatch records to multiple `LogSink`s (Console, File, Remote) with thread safety.",
    ],
    nonFunctionalRequirements: [
      "Non-blocking / bounded async queue option so slow sinks don't stall callers (configurable drop-oldest vs. block backpressure).",
      "Zero interleaved partial lines when multiple threads log simultaneously.",
    ],
    outOfScope: ["Distributed log aggregation cluster (ELK/Loki)."],
    followUps: [
      "How do you guarantee buffered logs aren't lost on process exit (`flush()` / `close()`)?",
      "How would you add PII redaction (masking `password`, `token`, credit cards) cleanly?",
    ],
    hints: [
      {
        level: 1,
        title: "Core Abstractions",
        content: "Separate `LogRecord` (immutable data), `Filter` (level/PII redactor), `Formatter` (Strategy: `format(record) -> str`), and `Sink` (Observer: `write(formatted)`).",
      },
      {
        level: 2,
        title: "Async Background Worker",
        content: "Use a bounded `Queue` + dedicated consumer thread. Put a sentinel (`None`) on `shutdown()` and `join()` the worker so queued records drain completely.",
      },
      {
        level: 3,
        title: "Per-Sink Formatting vs. Global",
        content: "A ConsoleSink might use human Text while FileSink uses JSON—attach `Formatter` + `min_level` to each `Handler/Sink` or wrap via Chain of Responsibility.",
      },
    ],
    useChecklist: [
      "`LogRecord` -> `Filter` -> `Formatter` -> `Sink` separation",
      "Bounded async queue + sentinel `shutdown()` flush",
      "Thread-safe sink writes (no torn lines)",
    ],
    avoidChecklist: [
      "Unbounded async log queue (OOM under disk stall)",
      "Hardcoding singleton global logger with no dependency injection for tests",
    ],
    references: [
      { title: "Machine Coding: Logging Framework", href: "/machine-coding", kind: "Solution" },
      { title: "Factory, Builder & Singleton", href: "/lld/creational", kind: "Pattern" },
    ],
  },
  {
    number: 11,
    slug: "restaurant-pos",
    track: "lld",
    title: "Restaurant Management & Kitchen POS",
    tier: "Intermediate",
    difficulty: "Medium",
    timeboxMinutes: 60,
    topics: ["State Machine", "Command / Kitchen Queue", "Billing", "Concurrency"],
    summary: "Model table reservations, dine-in orders with item-level kitchen status transitions, split billing, and menu management.",
    openingPrompt:
      "Design a restaurant POS and table management system covering table seating, ordering items to the kitchen, order modifications, and bill settlement.",
    generalConversation: [
      {
        question: "Can a guest add or cancel an item after the order was sent to the kitchen?",
        answer: "They can add items anytime; they can cancel an item only if its kitchen status is still `PENDING` (not `PREPARING` or `SERVED`).",
      },
      {
        question: "Can large parties combine two tables or split one bill across 3 cards?",
        answer: "Focus on clean single-table orders + multi-payment split receipts first; keep table-merging as an extension.",
      },
    ],
    functionalRequirements: [
      "Track `Table` status (`FREE`, `RESERVED`, `OCCUPIED`) and assign seating by capacity.",
      "Build `Order` with `OrderItem`s whose states transition `PENDING -> PREPARING -> READY -> SERVED` (or `CANCELLED` from `PENDING`).",
      "Generate itemized `Bill` with tax/tip/service charge and accept split payments (`Cash`, `Card`).",
    ],
    nonFunctionalRequirements: [
      "Enforce valid `OrderItem` state transitions so a `SERVED` dish cannot be cancelled.",
      "Observer notification when kitchen marks an item `READY` for the waiter.",
    ],
    outOfScope: ["Inventory supply-chain procurement or POS receipt printer drivers."],
    followUps: [
      "How do you route drinks to the Bar station and hot entrees to the Grill station automatically?",
      "How do you handle splitting a bill unevenly (e.g., Alice pays for her steak + half of the shared appetizer)?",
    ],
    hints: [
      {
        level: 1,
        title: "Separate Table, Order & KitchenTicket",
        content: "A `Table` holds an active `OrderId`. Each `Order` contains `OrderItem`s; submitting new items emits a `KitchenTicket` (Command) to the kitchen queue.",
      },
      {
        level: 2,
        title: "Item-Level State Machine",
        content: "Put status transition validation on `OrderItem`: `cancel()` succeeds only if `status == PENDING`; `mark_ready()` succeeds only from `PREPARING`.",
      },
      {
        level: 3,
        title: "Split Payments on Bill",
        content: "Track `payments: list[Payment]` on `Bill`; `remaining_cents = total_cents - sum(payments)` prevents overcharging.",
      },
    ],
    useChecklist: [
      "Item-level state machine (`PENDING -> PREPARING -> READY -> SERVED`)",
      "Separate `Order` from `Bill` / multi-payment settlement",
      "Kitchen station routing via Observer / strategy",
    ],
    avoidChecklist: [
      "Treating the entire Order as one single status (blocks partial serving/cancellations)",
      "Allowing table release before `Bill.is_settled()`",
    ],
    references: [
      { title: "State Pattern", href: "/lld/state", kind: "Pattern" },
      { title: "LLD Cheatsheet: Restaurant", href: "/cheatsheets/lld", kind: "Guide" },
    ],
  },
  {
    number: 12,
    slug: "hotel-booking",
    track: "lld",
    title: "Hotel Room Booking & Date-Range Inventory",
    tier: "Intermediate",
    difficulty: "Medium",
    timeboxMinutes: 60,
    topics: ["Interval Overlap", "Concurrency Locks", "Pricing Strategy", "Booking Lifecycle"],
    summary: "Model room-type availability across date intervals, prevent double-bookings under concurrency, and support seasonal pricing & cancellations.",
    openingPrompt:
      "Design a hotel booking system where guests search available rooms for `[check_in, check_out)` dates, create reservations, check in/out, and cancel with refund rules.",
    generalConversation: [
      {
        question: "Are dates half-open `[check_in, check_out)` so one guest checks out the same morning another checks in?",
        answer: "Yes! `[check_in, check_out)` means `a.start < b.end and b.start < a.end` is the exact overlap condition.",
      },
      {
        question: "Should guests book a generic RoomType (e.g., Deluxe) and get assigned a physical Room at check-in, or pick a specific Room?",
        answer: "Book by `RoomType` for flexibility, or assign a concrete `Room` atomically—explain why booking by `RoomType` improves occupancy!",
      },
    ],
    functionalRequirements: [
      "`search_available(hotel_id, check_in, check_out, room_type)` returns count/list of available rooms.",
      "`book(...)` creates a `CONFIRMED` reservation without double-booking under concurrent requests.",
      "`check_in`, `check_out`, and `cancel` with time-based cancellation fee policy.",
    ],
    nonFunctionalRequirements: [
      "Strict overlap invariant: zero overlapping `CONFIRMED` / `CHECKED_IN` bookings for the same physical `Room`.",
      "Pluggable night-by-night pricing (weekday vs. weekend vs. holiday rate).",
    ],
    outOfScope: ["Channel manager integrations (Booking.com/Expedia webhooks)."],
    followUps: [
      "If guests book `Deluxe` (type) instead of Room #402, how do you verify capacity without greedy interval packing failures?",
      "How do you handle a 10-minute payment hold during checkout?",
    ],
    hints: [
      {
        level: 1,
        title: "Half-Open Interval Math",
        content: "Represent stays as `[check_in, check_out)` (`date`). Two intervals overlap iff `start1 < end2 and start2 < end1`.",
      },
      {
        level: 2,
        title: "Room-Level vs. RoomType Capacity",
        content: "For physical rooms, check existing active bookings for overlap under a lock per room (or hotel). For `RoomType` inventory, track daily booked counts `booked[room_type][day]` and ensure `< total_rooms[room_type]` for every night in range.",
      },
      {
        level: 3,
        title: "Night-by-Night Pricing",
        content: "Iterate each date `d` from `check_in` to `check_out - 1` and sum `rate_strategy.night_rate(room_type, d)` in integer cents.",
      },
    ],
    useChecklist: [
      "Half-open interval overlap check `s1 < e2 and s2 < e1`",
      "Lock per `room_id` or `room_type` during check-and-reserve",
      "Nightly `PricingStrategy` + `CancellationPolicy`",
    ],
    avoidChecklist: [
      "Inclusive `[check_in, check_out]` overlap (blocks same-day turnover!)",
      "Checking availability outside the lock and inserting without re-checking",
    ],
    references: [
      { title: "One Lock Around Check & Act", href: "/lld/one-lock", kind: "Concurrency" },
      { title: "LLD Cheatsheet: Hotel & Meeting Scheduler", href: "/cheatsheets/lld", kind: "Guide" },
    ],
  },
  {
    number: 13,
    slug: "notification-service",
    track: "lld",
    title: "Multi-Channel Notification & Retry Engine",
    tier: "Intermediate",
    difficulty: "Medium",
    timeboxMinutes: 60,
    topics: ["Strategy / Channels", "Template Engine", "Retries & DLQ", "User Preferences"],
    summary: "Design an extensible notification dispatcher supporting Email, SMS, Push, user opt-out preferences, rate throttling, and retries.",
    openingPrompt:
      "Design a notification service that accepts domain events (e.g., OrderShipped, OTPRequested) and delivers messages across Email, SMS, and Push respecting user preferences.",
    generalConversation: [
      {
        question: "Do all notifications obey user opt-outs, or should critical ones like OTP bypass them?",
        answer: "Categorize notifications into `TRANSACTIONAL/CRITICAL` (cannot opt out) vs. `MARKETING/DIGEST` (respects user channel opt-out).",
      },
      {
        question: "What if the SMS provider fails transiently?",
        answer: "Retry with exponential backoff up to `max_retries`, then route to a Dead-Letter store or fallback channel.",
      },
    ],
    functionalRequirements: [
      "Register channel adapters (`EmailSender`, `SmsSender`, `PushSender`) behind a unified `NotificationChannel` interface.",
      "Render templated payloads, check user channel preferences, and deduplicate by `idempotency_key`.",
      "Dispatch asynchronously with retry tracking and DLQ recording on permanent failure.",
    ],
    nonFunctionalRequirements: [
      "Adding WhatsApp or Slack takes implementing one `NotificationChannel` class.",
      "Slow third-party vendor I/O must never hold global locks.",
    ],
    outOfScope: ["SMTP wire server or APNs/FCM TLS socket details."],
    followUps: [
      "How do you prevent flooding a user with 50 marketing notifications in 5 minutes (per-user frequency cap)?",
      "How do you support fallback: try Push first, and if undelivered in 30s, send SMS?",
    ],
    hints: [
      {
        level: 1,
        title: "Clean Pipeline",
        content: "`NotificationService.send(req)` -> check idempotency -> check `PreferenceStore` -> render `Template` -> enqueue `DeliveryTask` -> worker calls `ChannelAdapter.send()`.",
      },
      {
        level: 2,
        title: "Priority Queues for Critical vs. Bulk",
        content: "Separate high-priority queue (OTPs, fraud alerts) from bulk marketing queue so a promotional blast never delays 2FA codes.",
      },
      {
        level: 3,
        title: "Idempotency & Retries",
        content: "Track `DeliveryAttempt(idempotency_key, channel, attempt_no, status)`. Never hold locks while calling external `ChannelAdapter.send()`.",
      },
    ],
    useChecklist: [
      "`NotificationChannel` protocol + `Priority` classification",
      "Separate critical vs. bulk dispatch queues",
      "Idempotency deduplication & DLQ on exhausted retries",
    ],
    avoidChecklist: [
      "Calling external HTTP/SMS adapters synchronously inside a user request or lock",
      "Hardcoding `if channel == 'EMAIL': ...` branches inside the dispatcher",
    ],
    references: [
      { title: "In-Memory File System & Notifications", href: "/lld/file-system-and-notifications", kind: "Solution" },
      { title: "Small Interfaces & Injected Vendors", href: "/lld/seams", kind: "Pattern" },
    ],
  },
];
