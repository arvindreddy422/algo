import type { CheatSection } from "@/lib/cheatsheets/types";

export const lldSectionsPart4: CheatSection[] = [
{
    id: "scorecard",
    title: "10 \u00b7 What they score",
    intro: "The scorecard is stable. The flavor of the prompt changes. Defend the model in sentences, then make the hot path real.",
    groups: [
    {
      title: "Signals",
      snippets: [
        
      ],
      tables: [
        {
        title: "SDE-1 vs SDE-2 vs SDE-3 bar",
        columns: ["Level", "What interviewers actually grade", "How you fail"],
        rows: [
          ["**SDE-1**", "Clean OOP nouns/verbs, encapsulation, `Enum` for states, `Strategy` for varying rules, edge-case validation, runnable happy + rejection flow.", "God class, scattered `if/elif` chains, missing error checks, or `float` money."],
          ["**SDE-2**", "Everything in SDE-1 **plus** `Protocol` test seams, full SOLID under follow-ups, `threading.Lock` around check-and-act, `Clock` injection, and lock-free external I/O.", "Holding a lock across payment/HTTP calls, global state (`Singleton`), or breaking LSP/OCP on extension."],
          ["**SDE-3**", "Everything in SDE-2 **plus** `O(1)`/`O(log N)` hot paths (`LFU`, min-heap scheduler, partitioned `PubSub`), lock striping/ordering, optimistic CAS (`version`), TTL memory bounds, and clean distributed handoffs (Redis Lua / DB `SKIP LOCKED`).", "Over-engineering toy problems with 6 patterns, ignoring memory leaks on unbounded dicts, or failing to articulate single-node vs multi-server boundaries."],
        ],
      },
        {
        title: "Hire-shaped",
        columns: ["Signal", "Hire-shaped"],
        rows: [
          ["Clarify", "actors, success path, the rule you were unsure about"],
          ["Scope", "five requirements, two explicit skips"],
          ["Model", "nouns, verbs, has-a versus is-a, lifetimes"],
          ["Patterns", "at most two, each tied to a requirement"],
          ["Sequence", "one success path, messages in order"],
          ["Code", "the hot path, including the rejection"],
          ["Extend", "a new class or strategy, not a rewrite"],
          ["Talk", "you could hand this to a teammate on Monday"]
        ],
      }
      ]
    },
    {
      title: "Company flavor",
      snippets: [
        { title: "Amazon", code: `They often want the code, not only the boxes. A new requirement at the end is the real test. Pricing, a new spot size, a new payment. If Cart and Lot are already split, you pass that moment.`, lang: "plaintext" },
        { title: "Google", code: `Clarify hard. Say what you are not building. Prefer composition. Name the tradeoff: pull feed versus push feed, first-fit versus best-fit. A tidy model beats a pile of patterns.`, lang: "plaintext" },
        { title: "Meta", code: `The sequence a person feels: request, accept, post, feed. Friendship is symmetric after accept. Say pull versus push in one sentence and code the one you chose.`, lang: "plaintext" },
        { title: "Apple and Microsoft", code: `Apple: why this object exists, and the method another class is allowed to call. Microsoft: take the hint, keep the picture and the code the same.`, lang: "plaintext" },
        { title: "ByteDance, Uber, startups", code: `ByteDance often wants the hot path finished, indexes and all. Uber is a state machine plus an assignment: trip status, nearest_free, a fare strategy. A startup wants the smallest model that can take one more rule tomorrow.`, lang: "plaintext" }
      ]
    }
    ],
  },
{
    id: "drills",
    title: "11 \u00b7 Drill menu",
    intro: "Cover the hint column. Redraw the classes for that system, then retype the function. The only peek is the one-line comment under the def.",
    groups: [
    {
      title: "Menus",
      snippets: [
        { title: "How to drill", code: `Cover the hint. Redraw, then retype. Peek only at the one-line comment under def.`, lang: "plaintext" }
      ],
      tables: [
        {
        title: "OOP and SOLID",
        columns: ["Name", "Hint (cover this)"],
        rows: [
          ["Wallet", "hide cents, deposit and withdraw"],
          ["Speaker", "abstract speak()"],
          ["Dog", "override speak"],
          ["Cat", "override speak"],
          ["chorus", "one loop, many types"],
          ["Engine", "the part"],
          ["Car", "has an engine"],
          ["User", "classmethod guest"],
          ["Rect", "width and height are independent"],
          ["widen", "the caller Rect must survive"],
          ["Printer", "print only"],
          ["Scanner", "scan only"],
          ["InkPrinter", "implements print, not scan"],
          ["NoOff", "full price"],
          ["PercentOff", "a new coupon class"],
          ["Cart", "closed to new coupons"],
          ["Checkout", "depends on charge()"],
          ["CashPayment", "one plug"],
          ["CardPayment", "the other plug"]
        ],
      },
        {
        title: "Patterns",
        columns: ["Name", "Hint (cover this)"],
        rows: [
          ["EventBus", "subscribe, then publish"],
          ["Closed", "press opens"],
          ["Open", "press closes"],
          ["Door", "holds the current state"],
          ["Bike", "one product"],
          ["Sedan", "another product"],
          ["make_vehicle", "the caller passes a string"],
          ["EmailFamily", "email channel and pack"],
          ["SmsFamily", "sms channel and pack"],
          ["Query", "the finished object"],
          ["QueryBuilder", "chain, then build"],
          ["Settings", "one instance, reset _instance in tests"],
          ["PlainNote", "the core"],
          ["TimedNote", "wraps send"],
          ["SignedNote", "wraps again"],
          ["PaiseApi", "the new interface"],
          ["RupeeAdapter", "keeps the old method name"],
          ["ShopFacade", "place() hides three calls"],
          ["Editor", "run and undo"],
          ["TypeText", "execute and undo"],
          ["Report", "run is fixed"],
          ["NameReport", "only fetch varies"],
          ["FSNode / Directory", "Composite tree uniform size()"],
          ["AuthHandler", "Chain of Responsibility"],
          ["CachedUserProxy", "Proxy transparent caching"]
        ],
      },
        {
        title: "Hot paths",
        columns: ["Name", "Hint (cover this)"],
        rows: [
          ["Spot", "size, free, take, release"],
          ["Lot", "first fit across floors"],
          ["next_stop", "SCAN, then reverse"],
          ["checkout_copy", "limit, then first copy in"],
          ["Locker", "size, code, package"],
          ["LockerBank", "drop and pickup"],
          ["Vending", "insert, select, refund"],
          ["hand_value", "ace as 1 or 11"],
          ["overlaps", "half-open overlap"],
          ["conflicts", "any slot hits the new one"],
          ["book_seats", "all or nothing"],
          ["PinGate", "three failures lock the card"],
          ["dispense", "greedy notes, or refuse"],
          ["knight_targets", "on-board L jumps"],
          ["place_order", "snapshot, or change nothing"],
          ["cast_vote", "one vote, then reputation"],
          ["advance_status", "only the next status"],
          ["accept_request", "directed request, symmetric friends"],
          ["match_book", "price-time, O(1) pointer advance"],
          ["edges_fit", "tab mates blank, same shape"],
          ["apply_ball", "runs, wicket, legal ball"],
          ["nearest_free", "skip busy, minimize distance"],
          ["LFUCache", "O(1) freq DLL buckets + min_freq"],
          ["SlidingWindowCounter", "O(1) prev_count overlap blend"],
          ["TaskScheduler", "min-heap + Condition.wait(timeout)"],
          ["TicTacToe.move", "O(1) row/col/diag counters"]
        ],
      }
      ]
    }
    ],
  },
{
    id: "after-mock",
    title: "12 \u00b7 After the mock",
    intro: "Pencil this when the round ends. Tomorrow, redraw the classes you could not name, then retype the one hot path you stumbled on.",
    groups: [
    {
      title: "Fill-in",
      snippets: [
        
      ],
      tables: [
        {
        title: "Scorecard",
        columns: ["Fill in", "What to write"],
        rows: [
          ["Date / prompt", "parking, elevator, movie, amazon, chess, ..."],
          ["Company", "the clock you were on, 45 or 60 minutes"],
          ["Skipped", "the two things you said you would not build"],
          ["Pattern", "the one you used, and the requirement that forced it"],
          ["Hot path", "the function you hesitated on"],
          ["Retype tomorrow", "one name from the drill menu"]
        ],
      }
      ]
    }
    ],
  }
];
