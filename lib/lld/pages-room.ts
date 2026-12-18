import type { LldPage } from "./types";

export const roomPages: LldPage[] = [
  {
    n: 37,
    slug: "score",
    part: "room",
    title: "What they score",
    kicker: "The scorecard is stable. The flavor of the prompt changes.",
    level: "interview",
    sources: [
      { label: "How the round is graded — ByteAtlas", href: "https://byteatlas.app/low-level-design/how-to-approach-an-lld-interview" },
      { label: "Which problems get asked — OpenGrind LLD topic", href: "https://opengrind.dev/topics/lld" },
    ],
    blocks: [
      {
        type: "table",
        caption: "Defend the model in sentences, then make the hot path real.",
        headers: ["Signal", "Hire-shaped"],
        rows: [
          ["Clarify", "Actors, the success path, the rule you were unsure about."],
          ["Scope", "Five requirements, two explicit skips."],
          ["Model", "Nouns, verbs, has-a versus is-a, lifetimes."],
          ["Patterns", "At most two, each tied to a requirement."],
          ["Sequence", "One success path, messages in order."],
          ["Code", "The hot path, including the rejection."],
          ["Extend", "A new class or strategy, not a rewrite."],
          ["Talk", "You could hand this to a teammate on Monday."],
        ],
      },
      {
        type: "table",
        caption: "The prompt changes. The scorecard does not.",
        headers: ["Room", "What they lean on"],
        rows: [
          ["Amazon", "The code, then a new requirement at the end. Pricing, a new spot size, a new payment."],
          ["Google", "What you are not building. Composition. A named tradeoff, such as first fit versus best fit."],
          ["Meta", "The sequence a person feels. Request, accept, post, feed. Pull versus push in one sentence."],
          ["A machine-coding loop", "Three flows that run, then one change. Parking, seats, splitwise, a cache, a limiter."],
          ["Uber-shaped", "A trip state machine, nearest_free, a fare strategy."],
        ],
      },
      {
        type: "callout",
        tone: "say",
        title: "If you go quiet",
        text: "I am deciding who owns this rule. The lot finds the spot. The fee prices the stay. I will code park, including the full lot, before I draw the rest.",
      },
    ],
  },
  {
    n: 38,
    slug: "extend",
    part: "room",
    title: "The extension is the real test",
    kicker: "A new rule adds a class or a strategy. If you are rewriting the model, the first cut was too narrow or too tangled.",
    level: "interview",
    sources: [{ label: "Patterns only when a requirement forces them — ByteAtlas", href: "https://byteatlas.app/low-level-design/how-to-approach-an-lld-interview" }],
    blocks: [
      {
        type: "table",
        headers: ["They say", "You add", "You do not touch"],
        rows: [
          ["Weekends cost more", "WeekendFee", "Lot.park"],
          ["Trucks need a new size", "A larger int", "The scan, if it already compares numbers"],
          ["Hold a seat for five minutes", "until on the held seat, and expire inside the lock", "The booked state"],
          ["Split by percent", "A function that returns shares", "add_expense"],
          ["Also limit by a sliding window", "A second allow object", "The middleware that calls allow"],
          ["Notify the next reader when a copy returns", "A subscriber on the return", "checkout_copy"],
          ["Nearest driver is unfair", "A least-loaded strategy", "The trip states"],
        ],
      },
      {
        type: "p",
        text: "Practice the sentence before the code. “That requirement varies the fee, so it is a new strategy. The scan still returns the first spot that fits.” Then type the class. If the only way to absorb it is a new branch inside park, say so and move the branch out while they watch. That recovery still scores.",
      },
      {
        type: "callout",
        tone: "trap",
        title: "Two patterns in search of a problem",
        text: "A parking lot does not need a factory, a singleton, an observer, and a facade to park a car. The fee strategy and the lock are the design. Extra names without a requirement read as a list you memorized.",
      },
    ],
  },
  {
    n: 39,
    slug: "blank-room",
    part: "room",
    title: "A blank file",
    kicker: "Forty minutes. The sheet stays closed. One system, from the actors to the rejection.",
    level: "interview",
    sources: [{ label: "Daily revision menu — the Python LLD cheat sheet", href: "/cheatsheets/lld" }],
    blocks: [
      {
        type: "ul",
        items: [
          "Minute 0. Pick a prompt you have not redrawn this week. Parking, seats, splitwise, LFU cache, rate limiter, pub/sub broker, or task scheduler.",
          "Minute 5. Actors, five requirements, two skips, the rule you are least sure of.",
          "Minute 12. Classes and lifetimes. At most two patterns, each with the requirement that forced it.",
          "Minute 15. One sequence, out loud.",
          "Minute 35. The hot path runs, including the rejection. Full lot, seat taken, shares that do not sum, cache eviction, no free driver.",
          "Minute 40. Take one extension from the previous page. If you rewrote the model, write down which class had two reasons to change.",
        ],
      },
      {
        type: "p",
        text: "The cheat sheet is the menu for the other days: retype one class, say one grab-map sentence, redraw one system. This page is the mock. A full system is what you write here, from the hot path outward.",
      },
      {
        type: "callout",
        tone: "say",
        title: "Close the laptop on this sentence",
        text: "The nouns are the classes. The verbs are the methods. I coded the path that can fail. The new rule is a new class.",
      },
    ],
  },
];
