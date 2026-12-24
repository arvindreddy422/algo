import type { CodeReviewDrill, CoveringArchetypeRow } from "./machine-coding-types";

export const COVERING_ARCHETYPES: CoveringArchetypeRow[] = [
  {
    archetype: "1. Double-Entry Ledger & Money",
    ladderProblemId: "wallet-ledger",
    ladderTitle: "01 · Wallet & Ledger",
    sources: "FinTech · Educative · Stripe",
    clonesCovered: "Bank Account, ATM Cash Dispenser, Stock Brokerage Cash, BNPL Credit Ledger",
    coreSkillUnlocked: "Integer cents, immutable ledger entries, explicit errors, idempotency keys",
  },
  {
    archetype: "2. Overlay / Snapshot Transactions",
    ladderProblemId: "transactional-kv",
    ladderTitle: "02 · Transactional KV Store",
    sources: "Stripe · Rippling · Databricks",
    clonesCovered: "Config Override Store, Feature Flag Snapshots, Undo/Redo Document State",
    coreSkillUnlocked: "Delta stack isolation + sentinel markers without full copies",
  },
  {
    archetype: "3. 2D Board & Turn Rule Engine",
    ladderProblemId: "connect-four-board",
    ladderTitle: "03 · Connect Four",
    sources: "Hello Interview · PracHub · Educative",
    clonesCovered: "Connect Four, Tic-Tac-Toe, Snake & Ladder, Chess Validator, Minesweeper, Blackjack",
    coreSkillUnlocked: "Decoupling pure board/turn rules from I/O + O(k) win vectors",
  },
  {
    archetype: "4. Composable Pricing / Rule Chain",
    ladderProblemId: "pricing-cart-engine",
    ladderTitle: "04 · Cart & Pricing Rules",
    sources: "Educative · Amazon · Razorpay",
    clonesCovered: "Amazon Shopping Cart, Restaurant Billing, Promo/Tax Engine, BNPL Plans",
    coreSkillUnlocked: "Open-Closed `Protocol` rule chaining without `if/elif` bloat",
  },
  {
    archetype: "5. Spatial Sizing & Locker / Slot Pool",
    ladderProblemId: "parking-lot-multifile",
    ladderTitle: "05 · Parking Lot & Amazon Locker",
    sources: "Hello Interview · PracHub · Educative · LLDMastery",
    clonesCovered: "Parking Lot, Amazon Locker, Car Rental, Train Platform Manager, Vending Machine",
    coreSkillUnlocked: "Entity hierarchy + `IntEnum` sizing + pluggable allocation/fee strategies",
  },
  {
    archetype: "6. Pipeline / Sink Fan-Out",
    ladderProblemId: "async-logging-framework",
    ladderTitle: "06 · Logging Framework",
    sources: "PracHub · LLDMastery · Atlassian",
    clonesCovered: "Logging Framework, Audit Pipeline, Metrics Emitter, Multi-Channel Alerts",
    coreSkillUnlocked: "Filter chain + Formatter `Protocol` + thread-safe multi-sink fan-out",
  },
  {
    archetype: "7. O(1) Eviction + TTL + Injected Clock",
    ladderProblemId: "ttl-lru-cache",
    ladderTitle: "07 · Thread-Safe TTL LRU Cache",
    sources: "Google · Meta · Rubrik · Rippling",
    clonesCovered: "LRU Cache, LFU Cache, Session Cache, In-Memory Auth Token Store",
    coreSkillUnlocked: "DLL + HashMap + `RLock` + deterministic `clock()` unit testing",
  },
  {
    archetype: "8. Sharded Quota & Rate Limiter",
    ladderProblemId: "rate-limiter",
    ladderTitle: "08 · Pluggable Rate Limiter",
    sources: "Hello Interview · PracHub · Cloudflare",
    clonesCovered: "Token Bucket, Leaky Bucket, Sliding Window Log, Per-Tenant API Quota",
    coreSkillUnlocked: "64-stripe locking + lazy refill + `AllowResult` DTO",
  },
  {
    archetype: "9. Multi-Key Reservation & Deadlocks",
    ladderProblemId: "seat-booking-holds",
    ladderTitle: "09 · Ticket Booking & Seat Holds",
    sources: "PracHub · Educative · LLDMastery · BookMyShow",
    clonesCovered: "Movie Seats, Hotel Management, Airline Booking, Meeting Room Scheduler",
    coreSkillUnlocked: "`sorted(ids)` deadlock-free locking + lazy TTL hold reclamation",
  },
  {
    archetype: "10. Exact Rounding & Netting Graph",
    ladderProblemId: "expense-splitter",
    ladderTitle: "10 · Expense Splitter (Splitwise)",
    sources: "LLDMastery · Rippling · PhonePe",
    clonesCovered: "Splitwise, Group Expense Sharing, Payout Netting, BNPL Installment Remainder",
    coreSkillUnlocked: "`divmod` zero-penny-drift math + two-heap cash-flow minimization",
  },
  {
    archetype: "11. Hierarchical Composite Tree",
    ladderProblemId: "in-memory-filesystem",
    ladderTitle: "11 · In-Memory File System",
    sources: "PracHub · Dropbox · Databricks",
    clonesCovered: "Unix File System, Prefix Autocomplete Trie, Org Chart / Permission Tree",
    coreSkillUnlocked: "Composite pattern + stack-based `.`/`..` path canonicalization",
  },
  {
    archetype: "12. Event Broker, Retries & DLQ",
    ladderProblemId: "pubsub-dlq-broker",
    ladderTitle: "12 · Pub/Sub Broker + DLQ",
    sources: "Confluent · Databricks · Rippling",
    clonesCovered: "Kafka / SQS Clone, Webhook Dispatcher, Notification Hub, Stack Overflow Feed",
    coreSkillUnlocked: "Append-only offset logs + `Condition` wakeup + Dead Letter Queue",
  },
  {
    archetype: "13. Timed Heap & Worker Pool",
    ladderProblemId: "delayed-task-scheduler",
    ladderTitle: "13 · Delayed Task Scheduler",
    sources: "Google · Uber · Rubrik",
    clonesCovered: "Cron Scheduler, Retry Backoff Timer, Lease Reclaimer",
    coreSkillUnlocked: "Min-heap + `Condition.wait(timeout)` + cancel tombstones + clean shutdown",
  },
  {
    archetype: "14. Directional Sweep Scheduler",
    ladderProblemId: "elevator-directional-scheduler",
    ladderTitle: "14 · Elevator Controller",
    sources: "Hello Interview · Educative · LLDMastery",
    clonesCovered: "Elevator System, Disk I/O LOOK Scheduler, Warehouse Shuttle Dispatch",
    coreSkillUnlocked: "Directional stop sets + multi-worker cost scoring",
  },
  {
    archetype: "15. Hexagonal End-to-End Capstone",
    ladderProblemId: "capstone-dispatch-engine",
    ladderTitle: "15 · Ride / Delivery Dispatch",
    sources: "LLDMastery · Uber · DoorDash",
    clonesCovered: "Uber, DoorDash/Swiggy, BNPL End-to-End Checkout, LinkedIn/Marketplace",
    coreSkillUnlocked: "`domain/` + `ports/` + `adapters/` + state machine + TTL offers + events",
  },
];

export const CODE_REVIEW_DRILLS: CodeReviewDrill[] = [
  {
    id: "cr-checkout-race",
    title: "PR #1 · Checkout Inventory Decrement Race & Float Money",
    domain: "E-Commerce Checkout (PracHub / Stripe Style)",
    severity: "Critical · Race / Money",
    prContext: "A teammate opens a PR for `checkout(sku, qty, price)` before Black Friday traffic.",
    lang: "python",
    reviewPrompt: "Find the 3 production bugs in this 12-line checkout function before expanding the review.",
    buggyCode: `def checkout(inventory: dict[str, int], sku: str, qty: int, unit_price: float) -> float:
    if inventory.get(sku, 0) >= qty:
        # Simulate external payment call taking 120ms...
        charge_card(round(unit_price * qty, 2))
        inventory[sku] -= qty
        return unit_price * qty
    return 0.0`,
    bugs: [
      "**TOCTOU race condition (overselling)**: Two concurrent threads pass `inventory.get(sku) >= qty` simultaneously while `charge_card()` sleeps—driving `inventory[sku]` negative!",
      "**I/O held across state transition / wrong order**: Charging the card *before* reserving stock (or holding a lock across `charge_card()`) either leaves customers charged with 0 stock or stalls every checkout thread on payment latency.",
      "**Float money + silent failure**: `unit_price: float` causes rounding drift (`0.1 + 0.2`), and returning `0.0` on out-of-stock hides the error from callers.",
    ],
    fixedCode: `def checkout(lock: threading.Lock, inventory: dict[str, int], sku: str, qty: int, unit_cents: int, idem_key: str) -> int:
    if qty <= 0 or unit_cents <= 0:
        raise ValueError("invalid qty or amount")
    with lock:
        if inventory.get(sku, 0) < qty:
            raise OutOfStock(sku)
        inventory[sku] -= qty          # Reserve BEFORE slow network I/O!
    try:
        charge_card(unit_cents * qty, idempotency_key=idem_key)
    except PaymentFailed:
        with lock:
            inventory[sku] += qty      # Compensate reservation on payment failure
        raise
    return unit_cents * qty`,
  },
  {
    id: "cr-payment-webhook",
    title: "PR #2 · Payment Webhook Handler (Replay + Signature Bypass)",
    domain: "Webhooks & Billing (PracHub Code Review)",
    severity: "High · Security / Auth",
    prContext: "A junior engineer wires up `/webhooks/stripe` to mark orders paid and grant user credits.",
    lang: "python",
    reviewPrompt: "Spot the security hole, the duplicate-credit bug, and the timing-attack bug.",
    buggyCode: `@app.post("/webhooks/stripe")
def handle_webhook(payload: dict, x_signature: str | None = Header(None)):
    expected = hmac_sha256(WEBHOOK_SECRET, json.dumps(payload))
    if x_signature != expected:
        return {"ok": False}

    if payload["type"] == "payment.succeeded":
        order_id = payload["data"]["order_id"]
        mark_order_paid(order_id)
        add_bonus_credits(payload["data"]["user_id"], 500)
    return {"ok": True}`,
    bugs: [
      "**No signature over raw body + non-constant-time compare**: `json.dumps(payload)` alters whitespace/key order so HMAC breaks or mismatches, `!=` leaks timing, and returning `{\"ok\": False}` with HTTP `200` tells attackers/Stripe it succeeded!",
      "**No idempotency on `event_id`**: Payment providers retry webhooks at-least-once—every retry calls `add_bonus_credits(..., 500)` again, giving free money!",
      "**No timestamp replay guard**: Stolen webhook payloads can be replayed days later unless timestamp tolerance is verified.",
    ],
    fixedCode: `@app.post("/webhooks/stripe")
def handle_webhook(raw_body: bytes, x_signature: str = Header(...)):
    if not hmac.compare_digest(x_signature, hmac_sha256(WEBHOOK_SECRET, raw_body)):
        raise HTTPException(status_code=401, detail="invalid signature")
    event = json.loads(raw_body)
    if not store.mark_event_seen_once(event["id"]):  # UNIQUE constraint / Redis NX
        return {"ok": True, "deduped": True}
    if event["type"] == "payment.succeeded":
        credit_paid_order_atomically(event["data"]["order_id"], event["data"]["user_id"])
    return {"ok": True}`,
  },
  {
    id: "cr-lock-deadlock",
    title: "PR #3 · Wallet Transfer Deadlock & Swallowed Exception",
    domain: "Concurrency & Transactions",
    severity: "High · Reliability / Deadlock",
    prContext: "Code review for `transfer(src, dst, cents)` using per-account locks.",
    lang: "python",
    reviewPrompt: "Why does this freeze under concurrent transfers (`A->B` and `B->A`), and what happens if `dst.credit()` raises?",
    buggyCode: `def transfer(src: Account, dst: Account, cents: int) -> None:
    with src.lock:
        with dst.lock:
            try:
                src.debit(cents)
                dst.credit(cents)
            except Exception:
                pass`,
    bugs: [
      "**AB-BA Deadlock**: Thread 1 locks `A` then waits for `B`; Thread 2 locks `B` then waits for `A`—permanent freeze!",
      "**Self-transfer deadlock (`src is dst`)**: Re-acquiring a non-reentrant `threading.Lock()` on the same account deadlocks the thread with itself!",
      "**Bare `except Exception: pass` + non-atomic rollback**: Swallows `InsufficientFunds` silently AND if `dst.credit()` failed after `src.debit()`, money vanishes!",
    ],
    fixedCode: `def transfer(src: Account, dst: Account, cents: int) -> None:
    if src.id == dst.id or cents <= 0:
        raise InvalidTransfer()
    first, second = (src, dst) if src.id < dst.id else (dst, src)
    with first.lock, second.lock:
        src.debit(cents)
        try:
            dst.credit(cents)
        except Exception:
            src.credit(cents)          # Restore source on failure, then re-raise!
            raise`,
  },
  {
    id: "cr-feature-flag-cache",
    title: "PR #4 · Feature Flag Evaluator (Mutable Default + Cache Stampede)",
    domain: "Feature Flags & Config (PracHub)",
    severity: "Medium · Design / Performance",
    prContext: "Teammate added an in-memory TTL cache and user-segment evaluator for feature flags.",
    lang: "python",
    reviewPrompt: "Spot the classic Python mutable-default bug, the PII/security leak, and the cache-stampede risk.",
    buggyCode: `def is_enabled(flag_name: str, user_id: str, rules_cache={}) -> bool:
    if flag_name not in rules_cache:
        rules_cache[flag_name] = db.fetch_all_rules_for(flag_name)
    for rule in rules_cache[flag_name]:
        if user_id in rule.allowed_users:
            return True
    return False`,
    bugs: [
      "**Mutable default `rules_cache={}` + unbounded growth**: Shared across calls implicitly, never expires (`TTL` missing so flag toggles in DB never propagate!), and has no lock.",
      "**O(N) list scan instead of O(1) set**: Checking `user_id in rule.allowed_users` on a list of 50k beta users burns CPU on every API request.",
      "**No `flag_name` missing guard / stampede**: On cache miss under 5,000 RPS, all 5,000 threads hit `db.fetch_all_rules_for` simultaneously (thundering herd).",
    ],
    fixedCode: `class FlagEvaluator:
    def __init__(self, repo: FlagRepo, ttl_s: float = 30.0) -> None:
        self._repo, self._ttl = repo, ttl_s
        self._lock = threading.Lock()
        self._cache: dict[str, tuple[float, frozenset[str]]] = {}

    def is_enabled(self, flag_name: str, user_id: str) -> bool:
        now = time.monotonic()
        entry = self._cache.get(flag_name)
        if not entry or now >= entry[0]:
            with self._lock:
                entry = self._cache.get(flag_name)
                if not entry or now >= entry[0]:  # Double-checked lock stops stampede
                    allowed = frozenset(self._repo.fetch_allowed_users(flag_name))
                    entry = (now + self._ttl, allowed)
                    self._cache[flag_name] = entry
        return user_id in entry[1]`,
  },
  {
    id: "cr-retry-storm",
    title: "PR #5 · HTTP Client Wrapper (Retry Storm + Missing Timeout)",
    domain: "Resilience & Outbound Calls",
    severity: "High · Reliability / Deadlock",
    prContext: "A service calls an external shipping API inside a retry loop.",
    lang: "python",
    reviewPrompt: "Find why this wrapper amplifies outages into total service collapse.",
    buggyCode: `def fetch_quote(order_id: str) -> dict:
    for attempt in range(5):
        try:
            resp = httpx.post("https://ship.api/quote", json={"order_id": order_id})
            if resp.status_code == 200:
                return resp.json()
        except Exception:
            time.sleep(1)`,
    bugs: [
      "**No timeout on `httpx.post()`**: If upstream hangs, worker threads block indefinitely until all thread pools/connections exhaust!",
      "**Retrying non-idempotent `POST` & `4xx` errors**: Retries `400 Bad Request` 5 times pointlessly and risks duplicate mutations without an idempotency key.",
      "**Fixed 1s sleep with zero exponential backoff + jitter**: All failing callers wake up in lockstep every 1.0s and DDoS the recovering upstream (**thundering herd**).",
    ],
    fixedCode: `def fetch_quote(order_id: str, idem_key: str) -> dict:
    for attempt in range(3):
        try:
            resp = httpx.post(
                "https://ship.api/quote",
                json={"order_id": order_id},
                headers={"Idempotency-Key": idem_key},
                timeout=2.0,
            )
            if resp.status_code < 500 and resp.status_code != 429:
                resp.raise_for_status()
                return resp.json()
        except httpx.RequestError:
            if attempt == 2:
                raise
        time.sleep((0.2 * (2 ** attempt)) + random.uniform(0, 0.1))
    raise UpstreamUnavailable("shipping quote failed")`,
  },
  {
    id: "cr-goroutine-leak",
    title: "PR #6 · Go Worker Pool (Goroutine Leak + Context Ignored)",
    domain: "Concurrency & Resource Leaks (Go)",
    severity: "High · Reliability / Deadlock",
    prContext: "A Go PR fans out requests to 10 downstream stores and returns the fastest result.",
    lang: "go",
    reviewPrompt: "Spot why memory/goroutines leak endlessly under production traffic and why the loop variable or channel blocks.",
    buggyCode: `func firstSuccess(ctx context.Context, urls []string) (string, error) {
    ch := make(chan string)
    for _, u := range urls {
        go func() {
            res, err := callURL(context.Background(), u)
            if err == nil {
                ch <- res
            }
        }()
    }
    return <-ch, nil
}`,
    bugs: [
      "**Unbuffered `ch := make(chan string)` leaks `N-1` goroutines forever**: Once `firstSuccess` reads 1 result and returns, the other 9 goroutines block forever trying to send on `ch`!",
      "**Ignores caller `ctx` (`context.Background()`)**: Even if the HTTP client disconnects, all 10 outbound calls keep running; and if **all 10 fail**, `return <-ch` deadlocks forever!",
    ],
    fixedCode: `func firstSuccess(ctx context.Context, urls []string) (string, error) {
    ctx, cancel := context.WithCancel(ctx)
    defer cancel()
    ch := make(chan string, len(urls)) // Buffered so losers exit cleanly!
    var wg sync.WaitGroup
    for _, u := range urls {
        wg.Add(1)
        go func(target string) {
            defer wg.Done()
            if res, err := callURL(ctx, target); err == nil {
                select {
                case ch <- res:
                default:
                }
            }
        }(u)
    }
    go func() { wg.Wait(); close(ch) }()
    select {
    case res, ok := <-ch:
        if !ok { return "", errors.New("all upstreams failed") }
        return res, nil
    case <-ctx.Done():
        return "", ctx.Err()
    }
}`,
  },
];
