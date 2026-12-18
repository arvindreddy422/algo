import type { LldPage } from "./types";

const approach = "https://byteatlas.app/low-level-design/how-to-approach-an-lld-interview";
const awesome = "https://github.com/ashishps1/awesome-low-level-design";
const problems = "https://codefarm.in/guides/lld/06-lld-interview-problems";

export const roundPages: LldPage[] = [
  {
    n: 1,
    slug: "how-to-read",
    part: "round",
    title: "What a low-level round actually grades",
    kicker: "Classes with behavior, a path that can fail, and a model that absorbs one new rule.",
    level: "foundation",
    sources: [
      { label: "How to approach an LLD interview — ByteAtlas", href: approach },
      { label: "awesome-low-level-design — problem list, easy to hard", href: awesome },
      { label: "LLD interview problems — codefarm", href: problems },
      { label: "Design patterns catalog — Refactoring Guru", href: "https://refactoring.guru/design-patterns" },
    ],
    blocks: [
      {
        type: "p",
        text: "Low-level design is the object model of one product, written in a language you can run. This section uses Python. The interviewer is listening for who owns each rule, and whether a follow-up adds a class or forces you to rewrite the diagram.",
      },
      {
        type: "p",
        text: "Public problem lists agree on a spine even when the names differ. Foundations are OOP, relationships, SOLID, and a short set of patterns. The systems start at parking, vending, a library, a cache, and a board game, then move to an elevator, seat booking, splitwise, a rate limiter, and a ride. Awesome-low-level-design sorts those into easy, medium, and hard. Open practice lists keep parking, splitwise, movie seats, LRU, and a rate limiter at the top of what companies actually ask.",
      },
      {
        type: "callout",
        tone: "rule",
        title: "The spine of this section",
        text: "Name the round. Write the scope. Put rules in methods. Reach for a pattern only when you can say the sentence it replaces. Code the path that rejects. Take one extension.",
      },
      {
        type: "p",
        text: "Read the pages in order the first time. Each URL is one page. Arrow keys turn the page when focus is outside a code block. The cheat sheet is the retype menu for the same material. This section is the explanation.",
      },
      {
        type: "callout",
        tone: "say",
        title: "Opening line",
        text: "I will restate the success path, write what I am building and what I am leaving out, then code the method that can fail.",
      },
    ],
  },
  {
    n: 2,
    slug: "two-formats",
    part: "round",
    title: "Two rounds that share a method",
    kicker: "An OOD discussion and a machine-coding round grade different artifacts. Ask which one you are in.",
    level: "foundation",
    sources: [
      { label: "OOD discussion versus machine coding — ByteAtlas", href: approach },
      { label: "Problem list by difficulty — designbeyondcode", href: "https://designbeyondcode.com/lld/problems/" },
    ],
    blocks: [
      {
        type: "p",
        text: "Both rounds start from a product sentence. They diverge on what “done” means. In a discussion you can leave a class named and only fill in the hot path. In machine coding the program has to run the main flows, including one rejection, before the interviewer asks for a change.",
      },
      {
        type: "table",
        caption: "Say the plan out loud in the first minute so they can steer you.",
        headers: ["", "OOD discussion", "Machine coding"],
        rows: [
          ["Length", "45–60 minutes", "60–120 minutes, 90 is common"],
          ["Room", "Whiteboard, doc, or a plain editor", "Your IDE. It has to run."],
          ["You hand over", "Requirements, classes, one sequence, the method that can fail", "Models, the service, a driver or tests, then one change"],
          ["Their job", "Push on a choice", "Often quiet, then review the run and ask for a new rule"],
          ["Usual prompts", "Parking, elevator, library, chess", "Splitwise, seats, LRU, rate limiter, snake"],
          ["What fails the round", "Boxes with no methods", "A wide design that never runs"],
        ],
      },
      {
        type: "callout",
        tone: "rule",
        title: "Working beats complete",
        text: "Three flows that run score higher than ten features that crash. Build the core, run it, then add one feature and run it again.",
      },
    ],
  },
  {
    n: 3,
    slug: "seven-moves",
    part: "round",
    title: "Seven moves, then the clock",
    kicker: "The same sequence on every prompt. Only the minutes move.",
    level: "foundation",
    sources: [{ label: "Step timings for both formats — ByteAtlas", href: approach }],
    blocks: [
      {
        type: "ul",
        items: [
          "Restate the success path in one sentence.",
          "Write functional requirements, then two things you will not build.",
          "Underline nouns. Those are candidate classes. Merge the ones that are the same idea.",
          "Underline verbs. A verb becomes a method on the class that owns the rule.",
          "Mark lifetimes. The part dies with the owner: composition. It lives on: association. It truly is one and can stand in: inheritance.",
          "Name at most two patterns, each tied to a requirement you already wrote.",
          "Trace the success path and one rejection before you say you are done.",
        ],
      },
      {
        type: "table",
        caption: "A 35-minute slot starts the hot path by minute 12. Speak the sequence in one minute.",
        headers: ["Minutes", "OOD, 45–60", "Machine coding, 90"],
        rows: [
          ["Clarify", "0–5 actors and the success path", "0–10, and write the out-of-scope line"],
          ["Entities", "5–12 nouns and verbs", "about 5 minutes"],
          ["Classes", "12–22 relationships, at most two patterns", "about 10 minutes, then stop drawing"],
          ["Hot path", "28–45 including the rejection", "45–50 minutes of code"],
          ["Check", "Say the rejection out loud", "10 minutes of the driver"],
          ["Extend", "45–60 a new class or strategy", "10 minutes, one new rule"],
        ],
      },
      {
        type: "callout",
        tone: "say",
        title: "The sentence",
        text: "The nouns are the classes. The verbs are the methods. I will code the path that can fail, and leave the rest named.",
      },
    ],
  },
  {
    n: 4,
    slug: "scope",
    part: "round",
    title: "Requirements you can point at",
    kicker: "Five things you will build, two you will not, and the rule you are least sure of.",
    level: "foundation",
    sources: [{ label: "Who owns this data — ByteAtlas", href: approach }],
    blocks: [
      {
        type: "p",
        text: "A requirement is a behavior a caller can observe. “The system should be scalable” is not one. “A car parks in the smallest spot that fits, and a full lot refuses the car” is one. Write the second kind.",
      },
      {
        type: "p",
        text: "Ask the rule you are least sure of before you draw. For a lot, that is spot size and whether two gates can park at once. For seats, it is whether a hold expires. For a ride, it is who assigns the driver. For money, it is cents and who pays the remainder.",
      },
      {
        type: "table",
        caption: "A useful test while you are listing classes: who owns this data, and who is allowed to change it.",
        headers: ["Prompt", "Write this", "Leave this named"],
        rows: [
          ["Parking lot", "Floors, sizes, park, leave, a ticket, a fee, a full lot", "Cameras, the card network"],
          ["Movie seats", "Show, seat states, hold, pay, all-or-nothing", "Recommendations, the trailer"],
          ["Splitwise", "Equal, exact, percent, balances, settle", "A payment gateway, chat"],
          ["Ride", "Request, nearest free driver, trip states, a fare strategy", "Maps traffic, surge research"],
        ],
      },
      {
        type: "callout",
        tone: "trap",
        title: "A god class",
        text: "If one class parks the car, prices the ticket, charges the card, and emails the receipt, the next requirement rewrites that class. Split the class at the reason it would change. The lot finds a spot. A fee object prices a stay. A payment object charges.",
      },
    ],
  },
];
