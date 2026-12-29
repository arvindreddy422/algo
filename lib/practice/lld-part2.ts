import type { PracticeProblem } from "./types";

export const lldProblemsPart2: PracticeProblem[] = [
  {
    number: 14,
    slug: "ttl-lru-cache",
    track: "lld",
    title: "Thread-Safe LRU / LFU + TTL Cache",
    tier: "Advanced",
    difficulty: "Medium",
    timeboxMinutes: 75,
    topics: ["Doubly Linked List", "HashMap", "Injected Clock", "Striped Locks"],
    summary: "Build an O(1) capacity-bounded cache with per-key TTL expiration, lazy + active eviction, injected FakeClock, and thread safety.",
    openingPrompt:
      "Design an in-memory, thread-safe LRU cache with per-entry TTL support and O(1) `get`/`put` operations. Show how you test expiry without flaky sleeps.",
    generalConversation: [
      {
        question: "Should expired keys count toward capacity before they are evicted?",
        answer: "Great edge case: lazily evict expired keys on `get()` and also evict expired entries before evicting valid LRU items on `put()` (or run a reaper).",
      },
      {
        question: "How is concurrency handled if reads vastly outnumber writes?",
        answer: "Note that even `get()` mutates LRU node order (so it needs a write lock), whereas sharding into N segments reduces contention!",
      },
    ],
    functionalRequirements: [
      "`get(key) -> Value | None`: returns value if present and not expired, promoting entry to MRU.",
      "`put(key, value, ttl_seconds=None)`: inserts/updates entry, evicting expired items first then LRU item if at capacity.",
      "`delete(key)` and `purge_expired()`.",
    ],
    nonFunctionalRequirements: [
      "O(1) `get` and `put` using HashMap + custom Doubly Linked List (or `OrderedDict` in Python; explain manual DLL!).",
      "Injected `Clock` protocol for deterministic TTL unit tests.",
      "Thread-safe under concurrent `get`/`put` (mention lock sharding + `RLock`/mutex).",
    ],
    outOfScope: ["Distributed Memcached/Redis cluster sharding over TCP."],
    followUps: [
      "How do you evolve this to **LFU (Least Frequently Used)** in O(1) time?",
      "Why does an `RWLock` read-lock fail on `LRU.get()`, and how does lock striping or approximate LRU solve it?",
      "What happens if 500 threads miss on the same hot key simultaneously (`singleflight` / thundering herd)?",
    ],
    hints: [
      {
        level: 1,
        title: "Dummy Head & Tail Sentinels",
        content: "Use dummy `head` and `tail` nodes in your doubly linked list so `_remove(node)` and `_add_front(node)` never need null-pointer edge checks.",
      },
      {
        level: 2,
        title: "Lazy Expiry + TTL Min-Heap (Optional)",
        content: "Store `expires_at` on each node. On `get()`, if `clock.now() >= node.expires_at`, unlink and delete it, returning `None`.",
      },
      {
        level: 3,
        title: "Striped Shards for Concurrency",
        content: "Partition into `num_shards` independent `CacheShard` instances (`hash(key) % num_shards`), each with its own lock and `cap // num_shards` capacity.",
      },
      {
        level: 4,
        title: "O(1) LFU Extension",
        content: "Map `freq -> OrderedDict[key, Node]` plus `min_freq: int`. Incrementing a node's frequency moves it from `buckets[f]` to `buckets[f+1]` and bumps `min_freq` if `buckets[min_freq]` becomes empty.",
      },
    ],
    useChecklist: [
      "Sentinel `head`/`tail` doubly linked list + dict",
      "Injected `Clock` (`FakeClock.advance(secs)`) instead of `time.sleep`",
      "Shard-level locking (`hash(key) % shards`) to cut contention",
      "Lazy expiry on `get()` before returning",
    ],
    avoidChecklist: [
      "Calling `time.sleep()` in unit tests",
      "Using an `RLock` shared-read mode while mutating linked list pointers on `get()`",
      "O(N) scanning the map to find the LRU or expired item",
    ],
    references: [
      { title: "LRU & LFU Caches Deep Dive", href: "/lld/lru", kind: "Solution" },
      { title: "Machine Coding: TTL LRU Cache", href: "/machine-coding", kind: "Solution" },
      { title: "Clocks & Concurrency Tests", href: "/lld/testing-and-wiring", kind: "Concurrency" },
    ],
  },
  {
    number: 15,
    slug: "rate-limiter",
    track: "lld",
    title: "Pluggable Rate Limiter (Token Bucket & Sliding Window)",
    tier: "Advanced",
    difficulty: "Medium",
    timeboxMinutes: 75,
    topics: ["Strategy", "Token Bucket", "Sliding Window", "Striped Locks", "Clock Injection"],
    summary: "Design a multi-algorithm per-tenant rate limiter supporting Token Bucket, Sliding Window Log/Counter, injected clock, and stale-key eviction.",
    openingPrompt:
      "Design an in-memory, thread-safe rate limiter library for an API gateway that enforces per-client quotas and lets teams swap rate-limiting algorithms cleanly.",
    generalConversation: [
      {
        question: "Which algorithms should we support out of the box?",
        answer: "Token Bucket (allows controlled bursts) and Sliding Window Counter/Log (smooth window boundary).",
      },
      {
        question: "What should `allow(client_id)` return?",
        answer: "A structured `RateLimitDecision(allowed: bool, remaining: int, retry_after_ms: int)` so HTTP middleware can emit `429` + `Retry-After`.",
      },
    ],
    functionalRequirements: [
      "Configure per-tier or per-route rules (`capacity`, `refill_rate`, or `max_requests` per `window_seconds`).",
      "`allow(key) -> RateLimitDecision`: atomically evaluate and consume 1 token/slot.",
      "Hot-swap algorithms per endpoint via `RateLimitPolicy` / Strategy.",
    ],
    nonFunctionalRequirements: [
      "O(1) memory & time per check for Token Bucket and Sliding Window Counter.",
      "Per-key or striped locking so Tenant A never blocks Tenant B.",
      "Memory-leak protection: evict idle client buckets after TTL.",
    ],
    outOfScope: ["Distributed Redis Lua scripts (cover in follow-up)."],
    followUps: [
      "Why does Fixed Window Counter allow 2× burst at boundary edges, and how does Sliding Window Counter fix it?",
      "How do you clean up millions of one-time anonymous IP buckets without stalling requests?",
      "How would you scale this across 10 stateless API gateway instances?",
    ],
    hints: [
      {
        level: 1,
        title: "Token Bucket Math (No Background Refill Thread Needed!)",
        content: "Store `(tokens: float, last_refill_ts: float)`. On each `allow()`, calculate `elapsed = now - last_refill_ts`, `tokens = min(cap, tokens + elapsed * rate)`. Zero background timers needed!",
      },
      {
        level: 2,
        title: "Striped Locks Over One Global Lock",
        content: "Keep an array of 64 `Lock` stripes (`locks[hash(key) & 63]`). Lock only the stripe for `key` during `allow(key)`.",
      },
      {
        level: 3,
        title: "Sliding Window Counter Formula",
        content: "Keep `prev_count` and `curr_count` buckets. Estimate usage as `prev_count * (1 - elapsed_in_curr / window) + curr_count` in O(1) space.",
      },
      {
        level: 4,
        title: "Structured Decision Object",
        content: "When `tokens < 1.0`, compute `retry_after_ms = ceil((1.0 - tokens) / rate * 1000)` so callers don't guess backoff.",
      },
    ],
    useChecklist: [
      "Lazy token refill using `elapsed * rate` (no per-client timer thread)",
      "64-stripe lock array for concurrency",
      "Injected `Clock` + `RateLimitDecision(allowed, remaining, retry_after_ms)`",
    ],
    avoidChecklist: [
      "Spawning a background timer thread per user/key",
      "One global lock wrapping every tenant's `allow()` call",
      "Using wall-clock `time.time()` instead of monotonic/injected clock",
    ],
    references: [
      { title: "Rate Limiter Deep Dive", href: "/lld/limiter", kind: "Solution" },
      { title: "Machine Coding: Pluggable Rate Limiter", href: "/machine-coding", kind: "Solution" },
      { title: "LLD Cheatsheet: Token Bucket", href: "/cheatsheets/lld", kind: "Guide" },
    ],
  },
  {
    number: 16,
    slug: "wallet-ledger",
    track: "lld",
    title: "Wallet & Double-Entry Ledger Service",
    tier: "Advanced",
    difficulty: "Medium",
    timeboxMinutes: 75,
    topics: ["Double-Entry Ledger", "Deadlock-Free Locking", "Idempotency", "Integer Cents"],
    summary: "Build a concurrent digital wallet & transfer engine with canonical lock ordering, idempotency keys, and immutable ledger entries.",
    openingPrompt:
      "Design an in-memory digital wallet service supporting deposits, withdrawals, peer-to-peer transfers, and transaction history without race conditions or deadlocks.",
    generalConversation: [
      {
        question: "What happens if Alice transfers $50 to Bob at the exact same millisecond Bob transfers $30 to Alice?",
        answer: "Both transfers must complete safely with zero deadlock and accurate final balances!",
      },
      {
        question: "What if a client retries a timed-out `transfer()` call with the same request ID?",
        answer: "Support `idempotency_key` so retries return the original outcome without double-charging.",
      },
    ],
    functionalRequirements: [
      "`create_wallet(owner_id)`, `deposit(wallet_id, amount_cents, idem_key)`, `withdraw(...)`, `transfer(from_id, to_id, amount_cents, idem_key)`.",
      "Record immutable double-entry `LedgerEntry` rows (debit `from`, credit `to`) for every movement.",
      "Validate `amount_cents > 0`, `from != to`, and sufficient balance before debiting.",
    ],
    nonFunctionalRequirements: [
      "Deadlock-free concurrent transfers via sorted lock acquisition (`min(a, b)` then `max(a, b)`).",
      "Zero floating-point math (`amount_cents: int`).",
      "Idempotent retries under concurrent duplicate requests.",
    ],
    outOfScope: ["Multi-currency FX conversion or external ACH banking rails."],
    followUps: [
      "How do you handle a failed idempotency request vs. an in-flight duplicate request?",
      "How would you prevent 'phantom reads' when generating an end-of-day audit sum across all wallets?",
    ],
    hints: [
      {
        level: 1,
        title: "Immutable Ledger vs. Cached Balance",
        content: "Every transfer appends two `LedgerEntry` objects (`-amount` on `from`, `+amount` on `to`) inside the same critical section as updating cached balances.",
      },
      {
        level: 2,
        title: "Canonical Lock Ordering (Coffman Deadlock Prevention)",
        content: "Before transferring between `A` and `B`, acquire `first, second = (A, B) if A.id < B.id else (B, A)`. Lock `first`, then `second`.",
      },
      {
        level: 3,
        title: "Idempotency Record States",
        content: "Store `IdempotencyRecord(key, status: IN_FLIGHT | SUCCEEDED | FAILED, receipt)`. Check/insert under an idempotency lock before executing the transfer.",
      },
    ],
    useChecklist: [
      "Canonical sorted lock order (`min(id), max(id)`) for transfers",
      "Immutable double-entry `LedgerEntry` log",
      "Idempotency key guard + `amount_cents > 0` invariant",
    ],
    avoidChecklist: [
      "Locking `from` then `to` in caller order (AB/BA deadlock!)",
      "Allowing negative or `0` transfer amounts to reverse funds",
      "Using `float` balances",
    ],
    references: [
      { title: "Machine Coding: Wallet & Ledger", href: "/machine-coding", kind: "Solution" },
      { title: "Encapsulation & Cents", href: "/lld/failures", kind: "Pattern" },
      { title: "Concurrency Toolkit: Lock Ordering", href: "/cheatsheets/lld", kind: "Concurrency" },
    ],
  },
  {
    number: 17,
    slug: "transactional-kv",
    track: "lld",
    title: "Transactional In-Memory Key-Value Store",
    tier: "Advanced",
    difficulty: "Medium",
    timeboxMinutes: 75,
    topics: ["Stack / Overlay", "Transactions", "Tombstone Sentinels", "Atomicity"],
    summary: "Implement a key-value store supporting nested BEGIN, SET, DELETE, COMMIT, and ROLLBACK without copying the entire database.",
    openingPrompt:
      "Design an in-memory key-value store supporting `SET`, `GET`, `DELETE`, `COUNT`, and nested transactions (`BEGIN`, `COMMIT`, `ROLLBACK`).",
    generalConversation: [
      {
        question: "If I call `BEGIN` twice, then `ROLLBACK`, which transaction rolls back?",
        answer: "Only the innermost active transaction! `COMMIT` merges the innermost transaction into its parent (or base store if depth == 1).",
      },
      {
        question: "Can we copy the whole key-value dictionary on every `BEGIN`?",
        answer: "No—assume 100k keys in the base store and tiny writes per transaction. Use a diff/overlay stack.",
      },
    ],
    functionalRequirements: [
      "`set(k, v)`, `get(k)`, `delete(k)`, `count_value(v)`.",
      "`begin()` starts a nested transaction scope; `rollback()` discards only the current scope; `commit()` merges current scope up one level (or commits all, clarify and support single-level merge cleanly).",
      "Raise `NoActiveTransactionError` on `commit()`/`rollback()` when no transaction is open.",
    ],
    nonFunctionalRequirements: [
      "O(1) `begin()` and `rollback()` (no full-map deep copy).",
      "Handle `DELETE` inside a nested transaction shadowing an existing key in an outer layer using a distinct `DELETED` tombstone sentinel (not `None` if `None` is a valid value).",
    ],
    outOfScope: ["Disk WAL durability or MVCC across concurrent client threads."],
    followUps: [
      "How do you support `count_value(v)` in O(1) even with nested overlays and deletes?",
      "If two concurrent threads run independent transactions, how would you upgrade this to Optimistic Concurrency Control (OCC) with read/write sets?",
    ],
    hints: [
      {
        level: 1,
        title: "Overlay Stack + Tombstone",
        content: "Maintain `base: dict[str, Any]` and `tx_stack: list[dict[str, Any]]`. Define `_TOMBSTONE = object()` so `delete(k)` writes `tx_stack[-1][k] = _TOMBSTONE`.",
      },
      {
        level: 2,
        title: "Top-Down Lookup",
        content: "`get(k)` scans `reversed(tx_stack)` first: if `k` is found and value is `_TOMBSTONE`, immediately stop and return missing! Otherwise return value; fall back to `base`.",
      },
      {
        level: 3,
        title: "O(1) `count_value(v)` with Shadow Counts",
        content: "Keep `value_counts` delta maps per stack frame (or maintain `prev_val` adjustment on `set`/`delete` inside the active frame) so `count_value` never scans all keys.",
      },
    ],
    useChecklist: [
      "Overlay stack (`list[dict]`) for O(1) `begin`/`rollback`",
      "Distinct `_TOMBSTONE` sentinel object for shadowed deletes",
      "Explicit `NoActiveTransactionError` when stack is empty",
    ],
    avoidChecklist: [
      "Deep-copying the entire `base` store on `BEGIN`",
      "Using `None` as a delete marker when callers might `set(k, None)` or miss",
    ],
    references: [
      { title: "Machine Coding: Transactional KV", href: "/machine-coding", kind: "Solution" },
      { title: "None is for a Miss, Not a Lie", href: "/lld/failures", kind: "Pattern" },
    ],
  },
  {
    number: 18,
    slug: "meeting-scheduler",
    track: "lld",
    title: "Calendar & Meeting Room Scheduler",
    tier: "Advanced",
    difficulty: "Medium",
    timeboxMinutes: 75,
    topics: ["Interval Conflicts", "Concurrency Locks", "Notifications", "Strategy"],
    summary: "Design a corporate meeting room scheduler handling conflict checks, room capacity matching, attendee invites, and recurring slots.",
    openingPrompt:
      "Design a meeting room booking system where employees book rooms for `[start, end)` intervals, check free rooms for N attendees, and cancel/reschedule.",
    generalConversation: [
      {
        question: "Should the system pick a room automatically or let the user pick one?",
        answer: "Support both: `find_available_rooms(start, end, min_capacity)` and `book_room(room_id, organizer, attendees, start, end)`.",
      },
      {
        question: "What if two people try to book the same room for overlapping times simultaneously?",
        answer: "Must allow exactly one booking and reject the other cleanly.",
      },
    ],
    functionalRequirements: [
      "Rooms have `id`, `name`, `capacity`, and optional `amenities` (projector, whiteboard).",
      "Check half-open interval `[start, end)` conflicts on the room (and optionally warn on attendee double-bookings).",
      "Maintain booking history (`last_N_bookings`) and notify attendees on book/cancel/update.",
    ],
    nonFunctionalRequirements: [
      "O(log B) or fast conflict checking using sorted intervals (`bisect`) instead of scanning every historical booking forever.",
      "Per-room lock during conflict-check + insert.",
    ],
    outOfScope: ["CalDAV / Google Calendar external OAuth sync."],
    followUps: [
      "How do you support recurring meetings (e.g., every Monday for 12 weeks) atomically when week 7 has a conflict?",
      "How would you implement 'find the earliest 30-min slot today where all 4 attendees and a room are free'?",
    ],
    hints: [
      {
        level: 1,
        title: "Half-Open Intervals + Per-Room Calendar",
        content: "Keep `RoomCalendar` owning sorted `(start, end, booking_id)` intervals and a room-level lock.",
      },
      {
        level: 2,
        title: "Binary Search Conflict Check",
        content: "Use `bisect_left` on `start` to inspect only the immediate neighbor before and after the insertion point—checking `s1 < e2 and s2 < e1` in O(log B).",
      },
      {
        level: 3,
        title: "Recurring Conflict Policy",
        content: "Validate all occurrences before committing any (all-or-nothing), or return partial conflicts explicitly based on policy.",
      },
    ],
    useChecklist: [
      "`[start, end)` half-open overlap rule",
      "Sorted interval lookup (`bisect`) + per-room lock",
      "Observer notifications for invite/cancel events",
    ],
    avoidChecklist: [
      "Scanning every cancelled/past meeting across years on every booking",
      "Using inclusive endpoints that forbid back-to-back `10:00–11:00` and `11:00–12:00` meetings",
    ],
    references: [
      { title: "One Lock Around Check & Act", href: "/lld/one-lock", kind: "Concurrency" },
      { title: "LLD Cheatsheet: Meeting Scheduler", href: "/cheatsheets/lld", kind: "Guide" },
    ],
  },
  {
    number: 19,
    slug: "movie-seat-booking",
    track: "lld",
    title: "Movie Ticket Booking & Seat Hold Engine",
    tier: "Advanced",
    difficulty: "Hard",
    timeboxMinutes: 75,
    topics: ["Sorted Seat Locks", "TTL Holds", "Payment Outside Lock", "State Machine"],
    summary: "Prevent double-booked cinema seats under high contention using deterministic sorted locking, temporary TTL holds, and async-safe payment confirmation.",
    openingPrompt:
      "Design a movie ticket booking system (like BookMyShow) where concurrent users select multiple seats, hold them for 5 minutes during payment, and confirm or release.",
    generalConversation: [
      {
        question: "What happens if User A selects `[B4, B5]` and User B selects `[B5, B4]` simultaneously?",
        answer: "They must never deadlock, and only one user may hold `B5`!",
      },
      {
        question: "Should we hold the seat lock while waiting for the external payment gateway HTTP call?",
        answer: "No! Never hold in-memory locks across network I/O—use a `HELD(expires_at)` state transition instead.",
      },
    ],
    functionalRequirements: [
      "Browse `Show`s and seat map showing `AVAILABLE`, `HELD`, and `BOOKED` status.",
      "`hold_seats(user_id, show_id, seat_ids, now) -> Hold`: atomically holds all requested seats (all-or-nothing) for `hold_ttl`.",
      "`confirm_booking(hold_id, payment_receipt, now) -> Booking`: verifies hold belongs to user and hasn't expired, transitions to `BOOKED`.",
      "`release_expired_holds(now)` frees stale holds automatically.",
    ],
    nonFunctionalRequirements: [
      "Deadlock-free multi-seat locking (sort `seat_ids` before locking, or lock per `Show`).",
      "Payment gateway calls happen strictly *outside* any lock.",
      "Injected `Clock` for deterministic hold-expiry tests.",
    ],
    outOfScope: ["Distributed Redis Redlock across multiple regions."],
    followUps: [
      "What if User A's hold expires at `t=300s`, User B grabs `B5` at `t=301s`, and User A's payment webhook arrives late at `t=305s`?",
      "How do you support dynamic seat pricing (Recliner vs. Regular + Weekend surge)?",
    ],
    hints: [
      {
        level: 1,
        title: "Two-Phase Hold -> Confirm Pattern",
        content: "1) Under lock, verify every seat is `AVAILABLE` (or `HELD` with expired TTL), mark all `HELD` with `hold_id` & `expires_at`, release lock. 2) Call payment outside lock. 3) Re-acquire lock and verify `seat.hold_id == hold_id and now <= hold.expires_at` before marking `BOOKED`.",
      },
      {
        level: 2,
        title: "All-or-Nothing + Deadlock Prevention",
        content: "Deduplicate and sort `seat_ids` (`sorted(set(seat_ids))`) before acquiring per-seat locks so `[B5, B4]` and `[B4, B5]` lock in identical order.",
      },
      {
        level: 3,
        title: "Late Webhook Refund Handling",
        content: "If `confirm_booking()` sees the hold expired or was overwritten by another `hold_id`, reject confirmation and trigger an asynchronous payment refund!",
      },
    ],
    useChecklist: [
      "Sorted seat IDs before locking + all-or-nothing check",
      "Two-phase `HELD(ttl)` -> external payment -> verify `hold_id` -> `BOOKED`",
      "No network I/O inside any lock",
      "Injected `Clock` for TTL expiry tests",
    ],
    avoidChecklist: [
      "Holding a mutex while awaiting Stripe/Razorpay HTTP calls",
      "Partial seat holds (holding `B4` when `B5` is already taken)",
      "Skipping `hold_id` re-verification on payment confirmation",
    ],
    references: [
      { title: "Movie Seats Deep Dive", href: "/lld/seats", kind: "Solution" },
      { title: "Machine Coding: Seat Booking Holds", href: "/machine-coding", kind: "Solution" },
      { title: "One Lock Around Check & Act", href: "/lld/one-lock", kind: "Concurrency" },
    ],
  },
  {
    number: 20,
    slug: "splitwise",
    track: "lld",
    title: "Splitwise Expense Splitter & Debt Simplification",
    tier: "Advanced",
    difficulty: "Medium",
    timeboxMinutes: 75,
    topics: ["Strategy", "Integer Penny Math", "Graph Simplification", "Domain Validation"],
    summary: "Model group expenses with Equal, Exact, and Percentage splits (zero penny loss) plus pairwise balances and min-transfer settlement.",
    openingPrompt:
      "Design an expense-sharing application (like Splitwise) supporting Equal, Exact, and Percentage splits, group balances, and debt simplification.",
    generalConversation: [
      {
        question: "How do you split $100 (`10000` cents) equally among 3 people without losing 1 cent?",
        answer: "Use integer division (`3333` each) and assign the remainder (`1` cent) deterministically to the first `rem` participants!",
      },
      {
        question: "Should 'simplify debts' mutate historical expenses or only compute a minimal settlement plan?",
        answer: "Keep raw expenses immutable and compute net balances per user -> greedy two-pointer (or min-cashflow) settlement plan.",
      },
    ],
    functionalRequirements: [
      "Create `User`s and `Group`s.",
      "`add_expense(payer, amount_cents, participants, split_strategy, metadata)` validating percentages sum to `100.00%` (10000 bps) or exact shares sum to `amount_cents`.",
      "Show pairwise balances (`A owes B`) and simplified `simplify_debts(group_id) -> list[Settlement]`.",
    ],
    nonFunctionalRequirements: [
      "Zero penny drift across splits (`sum(shares) == total_cents` invariant asserted always).",
      "Extensible `SplitStrategy` so adding Share-Ratio splits takes one class.",
    ],
    outOfScope: ["Multi-currency FX rates or payment app UPI execution."],
    followUps: [
      "What is the complexity of greedy creditor/debtor matching (`O(U log U)`) vs. exact minimum number of transactions (`NP-complete` subset-sum)?",
      "How do you handle an expense paid jointly by 2 payers (Alice paid $60, Bob paid $40)?",
    ],
    hints: [
      {
        level: 1,
        title: "Net Balance vs. Pairwise Matrix",
        content: "Track each user's `net_balance` inside the group (`+` means owed money, `-` means owes money). Sum of all `net_balance`s in a group is always `0`.",
      },
      {
        level: 2,
        title: "Exact Penny Remainder Allocation",
        content: "`base, rem = divmod(total_cents, n)`: give `base + (1 if i < rem else 0)` to participant `i`. For percentages, convert to basis points (`10000` = `100%`) and distribute remaining cents cleanly.",
      },
      {
        level: 3,
        title: "Greedy Two-Pointer / Heap Settlement",
        content: "Put negative balances in `debtors` and positive in `creditors` (or max-heaps). Match largest debtor with largest creditor for `min(|debt|, credit)` until both lists empty.",
      },
    ],
    useChecklist: [
      "Integer cents + deterministic remainder penny distribution",
      "`SplitStrategy` (`Equal`, `Exact`, `Percent` in basis points)",
      "Immutable expense log + net-balance heap/two-pointer simplification",
    ],
    avoidChecklist: [
      "Floating-point percentages (`33.33% * 3 = 99.99%` losing pennies)",
      "Deleting or rewriting raw expense history during debt simplification",
    ],
    references: [
      { title: "Splitwise Deep Dive", href: "/lld/splitwise", kind: "Solution" },
      { title: "Machine Coding: Expense Splitter", href: "/machine-coding", kind: "Solution" },
      { title: "Cents & Explicit Failures", href: "/lld/failures", kind: "Guide" },
    ],
  },
  {
    number: 21,
    slug: "in-memory-filesystem",
    track: "lld",
    title: "In-Memory File System & Search Filters",
    tier: "Advanced",
    difficulty: "Medium",
    timeboxMinutes: 75,
    topics: ["Composite Pattern", "Specification Pattern", "Path Normalization", "Tree Traversal"],
    summary: "Model directories and files uniformly with Composite, normalize POSIX paths, and compose Specification search filters.",
    openingPrompt:
      "Design an in-memory file system supporting `mkdir`, `create_file`, `write`, `read`, `ls`, `rm`, and composable file search (like Linux `find` by name, size, extension).",
    generalConversation: [
      {
        question: "Should `ls('/a/b/file.txt')` return `['file.txt']` like Unix `ls`, and `mkdir('/a/b/c')` support `-p` recursive creation?",
        answer: "Yes! Support `mkdir_p` semantics, clean path normalization (`..`, `.`, trailing `/`), and sorted `ls()` output.",
      },
      {
        question: "How should search queries like 'size > 5MB AND (ext == .log OR ext == .txt)' be modeled?",
        answer: "Use the Specification pattern (`AndSpec`, `OrSpec`, `NotSpec`, `MinSizeSpec`, `ExtSpec`)!",
      },
    ],
    functionalRequirements: [
      "`mkdir(path)`, `add_content(path, text)`, `read_content(path)`, `ls(path) -> list[str]`, `delete(path)`.",
      "Composable `find(root_path, spec) -> list[str]` search filter.",
      "Track size on files and recursive size on directories.",
    ],
    nonFunctionalRequirements: [
      "Uniform `FSNode` abstraction (`File` leaf vs. `Directory` composite).",
      "Reject creating a file over an existing directory or navigating through a file (`NotADirectoryError`).",
    ],
    outOfScope: ["Inode block allocation, POSIX permissions bitmasks, or disk persistence."],
    followUps: [
      "How would you add hard links or symlinks (`ln -s`) without causing infinite loops in `find` or `du`?",
      "How do you support `mv` / `rename` safely when moving a directory into its own descendant?",
    ],
    hints: [
      {
        level: 1,
        title: "Composite Tree",
        content: "`FSNode` base/protocol with `name`, `size() -> int`, `is_dir() -> bool`. `Directory` holds `children: dict[str, FSNode]`.",
      },
      {
        level: 2,
        title: "Path Normalization",
        content: "Resolve segments by splitting on `/`, skipping empty/`.` segments, and popping on `..` (clamped at root). Never rely on brittle string slicing.",
      },
      {
        level: 3,
        title: "Specification Pattern for `find`",
        content: "Define `Spec.matches(node) -> bool` plus combinators `And(a, b)`, `Or(a, b)`, `Not(a)`. Traverse subtree with DFS/BFS collecting matching paths.",
      },
    ],
    useChecklist: [
      "Composite pattern (`FSNode` -> `File` & `Directory`)",
      "Specification pattern (`AndSpec`, `OrSpec`, `SizeSpec`, `ExtensionSpec`)",
      "Explicit `NotADirectoryError` / `PathNotFoundError`",
    ],
    avoidChecklist: [
      "Storing flat `dict[full_path, content]` which makes `ls` and recursive `rm`/`mv` O(all files)",
      "Hardcoding filter flags like `find(ext=..., min_size=...)` that break on `OR` queries",
    ],
    references: [
      { title: "In-Memory File System & Notifications", href: "/lld/file-system-and-notifications", kind: "Solution" },
      { title: "Machine Coding: File System", href: "/machine-coding", kind: "Solution" },
    ],
  },
  {
    number: 22,
    slug: "stock-order-book",
    track: "lld",
    title: "Stock Exchange Order Book & Matching Engine",
    tier: "Advanced",
    difficulty: "Hard",
    timeboxMinutes: 90,
    topics: ["Price-Time Priority", "Heaps / Sorted Levels", "State Machine", "Cents / Ticks"],
    summary: "Design a limit order book matching buy and sell orders via strict Price-Time Priority (FIFO per price level) with partial fills and cancellations.",
    openingPrompt:
      "Design an in-memory stock exchange order matching engine supporting Buy/Sell Limit and Market orders with Price-Time Priority and order cancellation.",
    generalConversation: [
      {
        question: "How are ties broken when two buy orders have the exact same limit price?",
        answer: "Price-Time Priority: best price first (highest Bid / lowest Ask), then earliest timestamp/sequence number (FIFO).",
      },
      {
        question: "Can an order be partially filled and stay resting on the book?",
        answer: "Yes! Remainder quantity rests on the book as `PARTIALLY_FILLED` until matched or cancelled.",
      },
    ],
    functionalRequirements: [
      "`place_order(side, order_type, price_ticks, qty) -> list[Trade]` matching immediately against opposite book.",
      "`cancel_order(order_id)` in O(1) or O(log P) without scanning the entire price queue.",
      "Query best bid/ask and order status (`OPEN`, `PARTIALLY_FILLED`, `FILLED`, `CANCELLED`).",
    ],
    nonFunctionalRequirements: [
      "Integer price ticks (`int`) and integer share quantities (`int`).",
      "Fast matching (`O(log P)` per price level consumed) and lazy/O(1) cancellation.",
    ],
    outOfScope: ["Multi-symbol distributed partitioning or FIX wire protocol parsing."],
    followUps: [
      "How do you support `IOC` (Immediate-or-Cancel) and `FOK` (Fill-or-Kill) order types?",
      "How do you implement Stop-Loss orders that trigger only once `last_traded_price` crosses a threshold?",
    ],
    hints: [
      {
        level: 1,
        title: "Book Data Structures",
        content: "Separate `bids` (max-heap of active price levels) and `asks` (min-heap of active price levels), each mapping `price -> deque[Order]` for FIFO time priority.",
      },
      {
        level: 2,
        title: "O(1) Cancel via Status Flag / Lazy Deletion",
        content: "Keep `orders_by_id[order_id] -> Order`. On `cancel()`, set `order.status = CANCELLED` and `order.remaining = 0`; the matcher skips cancelled orders at the front of the price `deque` in amortized O(1).",
      },
      {
        level: 3,
        title: "Price-Cross Condition",
        content: "A Buy Limit order matches while `incoming.remaining > 0` and `best_ask <= incoming.price`. Execution price is always the **resting** maker order's price!",
      },
    ],
    useChecklist: [
      "Max-heap bids + min-heap asks + FIFO `deque` per price level",
      "Resting (maker) price execution rule",
      "Integer ticks + O(1) lazy cancel via `orders_by_id` map",
    ],
    avoidChecklist: [
      "Re-sorting a flat list of orders on every incoming order",
      "Using `float` prices in heap keys",
    ],
    references: [
      { title: "LLD Cheatsheet: Stock Brokerage", href: "/cheatsheets/lld", kind: "Guide" },
      { title: "Cents & Explicit Domain Rules", href: "/lld/failures", kind: "Pattern" },
    ],
  },
  {
    number: 23,
    slug: "pubsub-broker",
    track: "lld",
    title: "In-Memory Pub/Sub Broker (Consumer Groups, Offsets & DLQ)",
    tier: "Capstone",
    difficulty: "Hard",
    timeboxMinutes: 90,
    topics: ["Observer / PubSub", "Offsets & Consumer Groups", "Retries & DLQ", "Worker Threads"],
    summary: "Build a Kafka-like in-memory topic broker with append-only logs, independent consumer group offsets, retry policies, and Dead-Letter Queues.",
    openingPrompt:
      "Design an in-memory Pub/Sub message broker supporting multiple topics, consumer groups with independent offsets, retries on handler failure, and a Dead-Letter Queue.",
    generalConversation: [
      {
        question: "If Consumer Group A and Consumer Group B subscribe to topic `orders`, do both receive every message?",
        answer: "Yes (fan-out across groups), while consumers *within* the same group share/offset-track progress.",
      },
      {
        question: "What happens if a consumer crashes or throws an exception processing a message?",
        answer: "Retry up to `max_retries` (with backoff), then move the message to `<topic>.dlq` so the main consumer isn't blocked forever.",
      },
    ],
    functionalRequirements: [
      "`create_topic(name)`, `publish(topic, payload) -> offset`.",
      "`subscribe(topic, group_id, handler)` with independent offset tracking per `(topic, group_id)`.",
      "Support `seek(topic, group_id, offset)` replay, bounded retries, and automatic DLQ routing.",
    ],
    nonFunctionalRequirements: [
      "Slow or failing subscriber in Group A must **not** stall publisher or Group B.",
      "Clean shutdown draining in-flight deliveries without deadlock.",
    ],
    outOfScope: ["Disk segment compaction or Raft cluster replication."],
    followUps: [
      "How do you add partitions (`hash(key) % num_partitions`) so two consumers in the *same* group process messages in parallel while preserving per-key order?",
      "How do you prevent an attacker or runaway producer from causing OOM (`max_retention_messages` / backpressure)?",
    ],
    hints: [
      {
        level: 1,
        title: "Append-Only Log + Offset Cursor",
        content: "Model `Topic` as a lock-protected append-only `list[Message]` (ring buffer/deque if bounded). Each `Subscription(group_id)` keeps its own `next_offset` + `Condition` wakeup.",
      },
      {
        level: 2,
        title: "Never Hold Topic Lock During Handler Execution",
        content: "Under lock, read message at `next_offset` (or wait on `Condition`); release lock *before* invoking `handler(msg)` so slow handlers never block `publish()`.",
      },
      {
        level: 3,
        title: "Retry + DLQ Wrapper",
        content: "Run handler inside a retry loop (`attempt 1..max_retries`); on exhaustion, publish `DeadLetter(orig_topic, offset, payload, err)` to the DLQ topic and advance `next_offset`.",
      },
    ],
    useChecklist: [
      "Append-only topic log + independent per-group `offset`",
      "Release lock before invoking subscriber callbacks",
      "Retry loop + Dead-Letter Queue + `seek(offset)` replay",
    ],
    avoidChecklist: [
      "Calling `subscriber.on_message()` while holding the topic mutex (classic deadlock!)",
      "Deleting messages on read (breaks multi-group fan-out & replay)",
    ],
    references: [
      { title: "Pub/Sub Message Broker Deep Dive", href: "/lld/pubsub-broker", kind: "Solution" },
      { title: "Machine Coding: Pub/Sub Broker", href: "/machine-coding", kind: "Solution" },
      { title: "Observer Pattern", href: "/lld/observer", kind: "Pattern" },
    ],
  },
  {
    number: 24,
    slug: "delayed-task-scheduler",
    track: "lld",
    title: "Delayed Task Scheduler & Worker Pool",
    tier: "Capstone",
    difficulty: "Hard",
    timeboxMinutes: 90,
    topics: ["Min-Heap", "Condition Variable", "Worker Pool", "Zero Busy-Wait"],
    summary: "Build a zero-busy-wait delayed & recurring task scheduler using a min-heap, Condition.wait(timeout), cancellation, and worker threads.",
    openingPrompt:
      "Design an in-memory delayed task scheduler (`schedule_after`, `schedule_at`, `schedule_every`, `cancel`) backed by a bounded worker pool—with zero polling loops.",
    generalConversation: [
      {
        question: "If the next task is 10 minutes away and a new task arrives due in 2 seconds, how does the dispatcher wake up?",
        answer: "Use a `Condition` variable: `schedule()` pushes to the min-heap and calls `cond.notify()` so the dispatcher wakes immediately and recalculates `wait(timeout)`!",
      },
      {
        question: "What happens if a task callback takes 5 seconds—should it stall other due tasks?",
        answer: "No! The dispatcher only pops due tasks and hands them off to a bounded worker pool.",
      },
    ],
    functionalRequirements: [
      "`schedule_at(run_at, fn)`, `schedule_after(delay_s, fn)`, `schedule_every(interval_s, fn)`.",
      "`cancel(task_id)` preventing execution if not yet started.",
      "Graceful `shutdown(wait=True)` waking the dispatcher immediately.",
    ],
    nonFunctionalRequirements: [
      "Zero `while True: sleep(0.01)` polling—sleep precisely until `heap[0].run_at - clock.now()` using `Condition.wait(timeout)`.",
      "Tie-break equal `run_at` timestamps with a monotonic sequence counter.",
    ],
    outOfScope: ["Cron expression string parser (mention as an easy wrapper)."],
    followUps: [
      "What happens if a `schedule_every(10s)` task takes 15 seconds to run—fixed-rate vs. fixed-delay?",
      "How do you ensure user task exceptions don't crash worker threads?",
    ],
    hints: [
      {
        level: 1,
        title: "Min-Heap Entry Tuple",
        content: "Heap items `(run_at, seq_id, Task)`—`seq_id` guarantees Python/Go never tries to compare two `Task` objects when `run_at` ties.",
      },
      {
        level: 2,
        title: "Dispatcher Wait Loop",
        content: "Under `cond` lock: if heap empty, `cond.wait()`. Else `delay = heap[0].run_at - now()`. If `delay > 0`, `cond.wait(timeout=delay)` and re-loop (spurious wakeups or earlier task arrived!).",
      },
      {
        level: 3,
        title: "Dispatch Outside Lock + Worker Pool",
        content: "Pop due tasks into a local list (or push to worker queue), release `cond` lock, and never run `task.fn()` while holding the scheduler lock.",
      },
    ],
    useChecklist: [
      "Min-heap `(run_at, seq, task)` + `Condition.wait(timeout)`",
      "Separate dispatcher thread from bounded worker pool",
      "Lazy `cancelled` flag + graceful `shutdown()` wakeup",
    ],
    avoidChecklist: [
      "Polling `sleep(0.05)` in a tight loop (wastes CPU and adds jitter)",
      "Executing `task.fn()` on the dispatcher thread or inside the heap lock",
    ],
    references: [
      { title: "Delayed Task Scheduler Deep Dive", href: "/lld/task-scheduler", kind: "Solution" },
      { title: "Machine Coding: Task Scheduler", href: "/machine-coding", kind: "Solution" },
    ],
  },
  {
    number: 25,
    slug: "elevator-controller",
    track: "lld",
    title: "Multi-Car Elevator Controller (LOOK / SCAN)",
    tier: "Capstone",
    difficulty: "Hard",
    timeboxMinutes: 90,
    topics: ["LOOK Scheduling", "State Machine", "Dispatch Scoring", "Multi-Unit"],
    summary: "Model multiple elevator cars across N floors with directional LOOK sweeps, external hall calls vs. internal cabin buttons, and capacity limits.",
    openingPrompt:
      "Design an elevator control system for a building with F floors and E elevator cars supporting hall calls (UP/DOWN), cabin destination buttons, and efficient dispatch.",
    generalConversation: [
      {
        question: "Which scheduling algorithm should a car follow?",
        answer: "LOOK (or SCAN): keep moving in the current direction serving all stops ahead until none remain in that direction, then reverse.",
      },
      {
        question: "How do we choose which elevator gets an external hall call?",
        answer: "Use a `DispatchStrategy` scoring each car: prefer same-direction approaching cars (shortest distance), then idle cars, then opposite-direction cars.",
      },
    ],
    functionalRequirements: [
      "`request_hall(floor, direction)` picks the optimal car via `DispatchStrategy`.",
      "`press_cabin_button(car_id, dest_floor)` adds destination stop to that car's directional queues.",
      "`step()` advances simulation cleanly (doors open/close, passenger load/weight check, directional sweep).",
    ],
    nonFunctionalRequirements: [
      "Zero starvation: requests behind a moving car wait in an opposite-direction queue until the sweep reverses.",
      "Clean state transitions (`IDLE`, `MOVING_UP`, `MOVING_DOWN`, `DOOR_OPEN`, `MAINTENANCE`).",
    ],
    outOfScope: ["Motor PID control or physical weight load-cell drivers."],
    followUps: [
      "If Car 1 is `MOVING_UP` at floor 4 and someone at floor 5 presses `DOWN`, why shouldn't Car 1 stop on its way UP if it has passengers going to floor 8?",
      "How do you support express elevators (floors 1, 20–40 only) or VIP/fire-emergency override?",
    ],
    hints: [
      {
        level: 1,
        title: "Two Directional Stop Sets per Car",
        content: "Keep `up_stops` (min-heap/sorted set) and `down_stops` (max-heap/sorted set) per `ElevatorCar`. Moving UP pops lowest stop `>= current_floor` from `up_stops`.",
      },
      {
        level: 2,
        title: "Direction-Aware Hall Assignment",
        content: "A `MOVING_UP` car at floor 3 can only take an `UP` hall call at floor `>= 3` on its current sweep; a `DOWN` call at floor 5 waits for a `DOWN` or `IDLE` car (or opposite sweep).",
      },
      {
        level: 3,
        title: "LOOK Reversal Rule",
        content: "When `up_stops` becomes empty, if `down_stops` is non-empty switch to `DOWN`; else transition to `IDLE`.",
      },
    ],
    useChecklist: [
      "LOOK algorithm with separate `up_stops` & `down_stops` per car",
      "Pluggable `DispatchStrategy` scoring distance + direction alignment",
      "Clean `ElevatorState` & capacity/maintenance guards",
    ],
    avoidChecklist: [
      "FCFS across floors (causes elevator thrashing back and forth)",
      "Mixing hall-call direction with cabin destination blindly",
    ],
    references: [
      { title: "Elevator Deep Dive", href: "/lld/elevator", kind: "Solution" },
      { title: "Machine Coding: Elevator Controller", href: "/machine-coding", kind: "Solution" },
    ],
  },
  {
    number: 26,
    slug: "ride-sharing-dispatch",
    track: "lld",
    title: "Capstone: Real-Time Ride-Sharing Dispatch Engine",
    tier: "Capstone",
    difficulty: "Hard",
    timeboxMinutes: 90,
    topics: ["Hexagonal Architecture", "State Machine", "Geo / Matching", "Deadlock-Free Locks"],
    summary: "Full SDE-2 capstone combining clean ports/adapters, atomic driver matching, surge pricing, and trip state transitions under concurrency.",
    openingPrompt:
      "Design the core backend dispatch engine for a ride-sharing service (Uber/Ola): driver location updates, ride requests, driver matching, trip lifecycle, and fare calculation.",
    generalConversation: [
      {
        question: "What happens if 2 nearby riders match the exact same driver concurrently?",
        answer: "Only one `Trip` may claim an `AVAILABLE` driver atomically—never double-assign a driver!",
      },
      {
        question: "Should surge pricing and distance/ETA ranking be swappable?",
        answer: "Yes—separate `DriverMatcher` / `RankingStrategy` and `FarePricingStrategy` behind clean interfaces.",
      },
    ],
    functionalRequirements: [
      "`update_driver_location(driver_id, lat, lng)` & toggle `ONLINE`/`OFFLINE`.",
      "`request_ride(rider_id, pickup, dropoff, tier) -> Trip` matches best `AVAILABLE` driver within radius and transitions driver -> `BUSY`.",
      "Trip state machine: `REQUESTED -> DRIVER_ASSIGNED -> IN_PROGRESS -> COMPLETED` (or `CANCELLED` with cancellation fee).",
      "Compute final fare using base + distance + duration + surge multiplier.",
    ],
    nonFunctionalRequirements: [
      "Atomic driver claim: check `driver.status == AVAILABLE` + set `BUSY` inside critical section; release lock before notifying.",
      "Hexagonal separation: `domain/`, `ports/`, `strategies/`, `services/`, `adapters/`.",
    ],
    outOfScope: ["Distributed Kafka geo-ingestion or Google Maps turn-by-turn routing."],
    followUps: [
      "What if the matched driver rejects or times out after 15 seconds—how do you cascade to the next-best driver without duplicate offers?",
      "How do you replace brute-force O(D) driver scan with a Geohash / Quadtree spatial index behind a `GeoIndex` port?",
    ],
    hints: [
      {
        level: 1,
        title: "Strict State Machines on Both Driver & Trip",
        content: "Driver states: `OFFLINE | AVAILABLE | BUSY`. Trip states: `REQUESTED | MATCHED | IN_PROGRESS | COMPLETED | CANCELLED`. Illegal jumps throw domain errors.",
      },
      {
        level: 2,
        title: "Candidate Ranking -> Atomic Claim Loop",
        content: "Query `GeoIndex` for nearby candidates sorted by `DriverMatcher` score (distance/rating/ETA), then try claiming them in order under per-driver lock until one succeeds.",
      },
      {
        level: 3,
        title: "Rejection / Timeout Cascade",
        content: "Store `rejected_driver_ids: set[str]` on the `Trip` so retrying match skips drivers who already declined or timed out.",
      },
      {
        level: 4,
        title: "Hexagonal Cleanliness",
        content: "Domain models have zero imports of HTTP, DB, or notification adapters—depend only on `PricingStrategy`, `DriverMatcher`, `GeoIndex`, and `EventBus` protocols.",
      },
    ],
    useChecklist: [
      "Hexagonal split (`domain/`, `ports/`, `strategies/`, `services/`)",
      "Atomic driver status claim (`AVAILABLE -> BUSY`) skipping already-rejected drivers",
      "Pluggable `GeoIndex`, `DriverMatcher`, and `FareStrategy` (surge + cents)",
    ],
    avoidChecklist: [
      "Matching a driver without atomically transitioning them to `BUSY`",
      "Putting trip business rules inside controllers or SQL repositories",
    ],
    references: [
      { title: "Ride Sharing Deep Dive", href: "/lld/ride", kind: "Solution" },
      { title: "Machine Coding Capstone: Dispatch", href: "/machine-coding", kind: "Solution" },
      { title: "What They Score in the Room", href: "/lld/score", kind: "Guide" },
    ],
  },
];
