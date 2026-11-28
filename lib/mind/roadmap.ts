export type RoadmapLink = {
  label: string;
  url: string;
  note?: string;
};

export type RoadmapStep = {
  title: string;
  detail: string;
  duration?: string;
  links?: RoadmapLink[];
};

export type RoadmapPhase = {
  id: string;
  n: number;
  title: string;
  weeks: string;
  goal: string;
  dailyMinutes: string;
  exitWhen: string[];
  steps: RoadmapStep[];
};

export type DailySlot = {
  slot: string;
  minutes: string;
  practice: string;
  how: string;
  links?: RoadmapLink[];
};

export type HabitBlock = {
  id: string;
  title: string;
  blurb: string;
  items: { name: string; detail: string; links?: RoadmapLink[] }[];
};

/** Verified March 2026-oriented links used by the Mind roadmap page. */
export const roadmapPhases: RoadmapPhase[] = [
  {
    id: "foundation",
    n: 0,
    title: "Foundation — know what hypnosis is",
    weeks: "Week 1",
    goal: "Replace myths with clinical framing before you practice.",
    dailyMinutes: "45–60 min",
    exitWhen: [
      "You can explain hypnosis as focused attention + suggestion (not sleep / not mind control).",
      "You watched one Spiegel briefing and skimmed the APA overview.",
      "You picked one practice target for the next 21 days.",
    ],
    steps: [
      {
        title: "Watch: Huberman Lab Essentials — David Spiegel on hypnosis",
        duration: "≈30–40 min",
        detail:
          "Best free science briefing: how hypnosis works in the brain, hypnotizability, pain, sleep, stress, and when to use a clinician vs self-practice.",
        links: [
          {
            label: "Huberman Lab — Essentials (Nov 2025)",
            url: "https://www.hubermanlab.com/episode/essentials-hypnosis-enhance-mental-physical-health-performance-david-spiegel",
          },
          {
            label: "YouTube — Essentials",
            url: "https://www.youtube.com/watch?v=SOo4yNoaAoc",
          },
          {
            label: "Full interview (Feb 2022, deeper)",
            url: "https://www.hubermanlab.com/episode/dr-david-spiegel-using-hypnosis-to-enhance-mental-and-physical-health-and-performance",
            note: "Optional same week if you want the long version",
          },
        ],
      },
      {
        title: "Read: APA Monitor — science of clinical hypnosis",
        duration: "15–20 min",
        detail:
          "APA Division 30 definition and evidence summary for pain, anxiety, sleep. Use this as your myth filter.",
        links: [
          {
            label: "APA Monitor (Apr 2024)",
            url: "https://www.apa.org/monitor/2024/04/science-of-hypnosis",
          },
        ],
      },
      {
        title: "Optional app orientation: Reveri (Spiegel’s method)",
        duration: "10 min trial",
        detail:
          "Stanford psychiatrist David Spiegel’s self-hypnosis app. Useful guided sessions (~10 min). Wellness tool, not medical care.",
        links: [
          { label: "Reveri official site", url: "https://www.reveri.com/" },
          { label: "Reveri FAQ", url: "https://www.reveri.com/faq" },
        ],
      },
      {
        title: "Choose your 21-day target",
        duration: "10 min",
        detail:
          "Pick one: fall asleep faster, start deep work without delay, calm before meetings, or reduce evening scrolling. Write one present-tense suggestion you can believe.",
      },
    ],
  },
  {
    id: "learn-skill",
    n: 1,
    title: "Learn the skill — course + first practice",
    weeks: "Weeks 2–4",
    goal: "Complete a structured self-hypnosis course and run evening sessions most nights.",
    dailyMinutes: "30–45 min",
    exitWhen: [
      "Grace Method modules through self-hypnosis / suggestion are done (or equivalent process from Burke).",
      "You can self-induce without an app at least 3 nights in a row.",
      "Practice log has ≥10 entries.",
    ],
    steps: [
      {
        title: "Primary course (free): Close Your Eyes, Get Free",
        duration: "≈3 hours video + workbooks, paced over 2–3 weeks",
        detail:
          "Grace Method / Grace Smith. Subconscious habits, self-hypnosis steps, suggestion craft, 21-day journey. This is your main curriculum — practice beats binge-watching.",
        links: [
          {
            label: "Enroll free on Thinkific",
            url: "https://gracemethod.thinkific.com/courses/mentalfreedom",
          },
          {
            label: "Grace Hypnotherapy course list",
            url: "https://gracemethod.thinkific.com/collections/courses",
          },
        ],
      },
      {
        title: "Companion book: Adam Burke — Self-Hypnosis",
        duration: "1 chapter / session day",
        detail:
          "Five-step process, inductions, deepening, suggestion writing, scripts for sleep / stress / habits. Read the chapter that matches what the course just taught.",
        links: [
          {
            label: "Author page — Self-Hypnosis",
            url: "https://dradamburke.com/books/self-hypnosis/",
          },
          {
            label: "Penguin Random House listing",
            url: "https://www.penguinrandomhouse.com/books/198217/self-hypnosis-demystified-by-adam-burke/",
          },
        ],
      },
      {
        title: "Nightly self-hypnosis (start imperfect)",
        duration: "15–25 min",
        detail:
          "Settle → induce → deepen → one suggestion → emerge. Same clock time. Log date, minutes, suggestion, depth 1–5. Research favors practiced skill over audio-only listening.",
        links: [
          {
            label: "Eason & Parris self-hypnosis meta-analysis (PDF)",
            url: "https://eprints.bournemouth.ac.uk/31277/4/Eason%20and%20Parris%20in%20press.pdf",
            note: "Medium–large effects when taught as a skill + ≥3 practice sessions",
          },
          {
            label: "20-year hypnosis efficacy meta-analysis (open)",
            url: "https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2023.1330238/full",
          },
        ],
      },
    ],
  },
  {
    id: "deepen",
    n: 2,
    title: "Deepen — 21-day streak + attention control",
    weeks: "Weeks 5–8",
    goal: "Lock the evening habit, sharpen suggestions, add morning focus training.",
    dailyMinutes: "35–50 min",
    exitWhen: [
      "21 consecutive (or near-consecutive) evening sessions logged.",
      "Morning attention sit is automatic most weekdays.",
      "You have rewritten your suggestion at least once to stay believable.",
    ],
    steps: [
      {
        title: "Finish Grace Method Module 5 — 21-day journey",
        detail:
          "Stay on one target. If the suggestion feels false, shrink it until it feels true. Consistency > intensity.",
        links: [
          {
            label: "Grace Method free course",
            url: "https://gracemethod.thinkific.com/courses/mentalfreedom",
          },
        ],
      },
      {
        title: "Add: Psycho-Cybernetics — mental rehearsal",
        detail:
          "Daily short first-person rehearsal of an upcoming real situation, then take the practical step. Grounds hypnosis in self-image + behavior.",
        links: [
          {
            label: "Penguin — Updated & Expanded edition",
            url: "https://www.penguinrandomhouse.com/books/318795/psycho-cybernetics-by-maxwell-maltz-md-fics/",
          },
          {
            label: "Overview (Wikipedia)",
            url: "https://en.wikipedia.org/wiki/Psycho-Cybernetics",
          },
        ],
      },
      {
        title: "Classic free: Coué autosuggestion",
        detail:
          "Historical source of modern autosuggestion. Use the gentle bedtime phrase method; ignore disease-cure claims.",
        links: [
          {
            label: "Internet Archive — Self Mastery… (1922 scan)",
            url: "https://archive.org/details/selfmasterythrou00coum",
          },
          {
            label: "Project Gutenberg HTML (ebook #27203)",
            url: "https://www.gutenberg.org/ebooks/27203",
            note: "Gutenberg sometimes returns 503; Archive link is the backup",
          },
        ],
      },
      {
        title: "Morning focus: Huberman meditation + focus toolkit",
        detail:
          "13–20 min attention sit (breath / third-eye style focus). Pair with Focus Toolkit protocols for work blocks.",
        links: [
          {
            label: "How Meditation Works (YouTube)",
            url: "https://www.youtube.com/watch?v=wTBSGgbIvsY",
          },
          {
            label: "Focus Toolkit episode",
            url: "https://www.hubermanlab.com/episode/focus-toolkit-tools-to-improve-your-focus-and-concentration",
          },
          {
            label: "Attention + exercise + sleep review",
            url: "https://theconversation.com/how-to-boost-your-attention-and-ability-to-function-with-meditation-exercise-and-sleep-180507",
          },
        ],
      },
      {
        title: "Optional classic: Neville — Feeling Is the Secret",
        detail:
          "Short public-domain practice book on assumption / feeling before sleep. Technique only — not medical evidence.",
        links: [
          {
            label: "Internet Archive — Feeling Is the Secret",
            url: "https://archive.org/details/feeling-is-the-secret-neville-goddard",
          },
          {
            label: "Free Neville collection (Feeling Field)",
            url: "https://feelingfield.com/downloads/",
          },
        ],
      },
    ],
  },
  {
    id: "integrate",
    n: 3,
    title: "Integrate — lifestyle stack + optional depth",
    weeks: "Month 3+",
    goal: "Keep a sustainable daily stack; deepen only if you want clinical or certification depth.",
    dailyMinutes: "25–40 min",
    exitWhen: [
      "Evening hypnosis + morning sit + sleep/food rules are default weeks.",
      "You know whether you want personal practice only, or formal training next.",
    ],
    steps: [
      {
        title: "Habits system: Atomic Habits (optional read)",
        detail: "Environment design and identity habits so practice survives busy weeks.",
        links: [{ label: "jamesclear.com/atomic-habits", url: "https://jamesclear.com/atomic-habits" }],
      },
      {
        title: "Well-being course (optional): Yale Science of Well-Being",
        detail: "Rewirement challenges for happiness biases — pairs well with suggestion work.",
        links: [
          {
            label: "Coursera — Science of Well-Being",
            url: "https://www.coursera.org/learn/the-science-of-well-being",
          },
          {
            label: "Yale Online page",
            url: "https://online.yale.edu/courses/science-well-being",
          },
        ],
      },
      {
        title: "Mindfulness depth (optional): Leiden or UMass MBSR",
        detail:
          "Academic mindfulness (Coursera) or the original 8-week MBSR clinical program.",
        links: [
          {
            label: "Coursera — De-Mystifying Mindfulness",
            url: "https://www.coursera.org/learn/mindfulness",
          },
          {
            label: "UMass Memorial — MBSR",
            url: "https://www.ummhealth.org/services-treatments/center-mindfulness/mindfulness-programs/mbsr",
          },
          {
            label: "Tara Brach online courses",
            url: "https://www.tarabrach.com/online-courses/",
            note: "Free 40-day Mindfulness Daily options listed here",
          },
        ],
      },
      {
        title: "Clinical depth (optional): Trancework / Adam Eason",
        detail: "Only after you can self-induce reliably. Textbook + evidence-leaning training.",
        links: [
          { label: "Yapko books (Trancework 6th ed.)", url: "https://yapko.com/books/" },
          { label: "Adam Eason", url: "https://www.adam-eason.com/" },
        ],
      },
      {
        title: "Certification path (optional): NGH or ACHE",
        detail:
          "Lay credentials, not government licenses. Prefer live observed practice over certificate-only video courses.",
        links: [
          { label: "National Guild of Hypnotists", url: "https://www.ngh.net/" },
          {
            label: "How to choose hypnotherapy training",
            url: "https://hypnosiseducationassociation.com/post/top-10-accredited-hypnotherapy-courses-find-the-best-fit-for-you",
          },
        ],
      },
    ],
  },
];

export const dailyPractice: DailySlot[] = [
  {
    slot: "Morning",
    minutes: "13–20",
    practice: "Attention-control meditation",
    how: "Sit upright. Focus on breath or a point ~1 inch behind the forehead. When attention drifts, notice and return — that return is the training.",
    links: [
      {
        label: "Huberman — How Meditation Works",
        url: "https://www.youtube.com/watch?v=wTBSGgbIvsY",
      },
      {
        label: "Focus Toolkit",
        url: "https://www.hubermanlab.com/episode/focus-toolkit-tools-to-improve-your-focus-and-concentration",
      },
    ],
  },
  {
    slot: "Work blocks",
    minutes: "2–5×",
    practice: "Micro resets + mental rehearsal",
    how: "Three slow breaths before deep work. Before a hard meeting, run a 60-second first-person scene of calm competence (Maltz), then act.",
    links: [
      {
        label: "Psycho-Cybernetics (Penguin)",
        url: "https://www.penguinrandomhouse.com/books/318795/psycho-cybernetics-by-maxwell-maltz-md-fics/",
      },
    ],
  },
  {
    slot: "Evening",
    minutes: "15–25",
    practice: "Full self-hypnosis session",
    how: "Quiet seat, phone away. Induce → deepen → deliver one clear present-tense suggestion → emerge counting up. Same clock time daily.",
    links: [
      {
        label: "Grace Method free course",
        url: "https://gracemethod.thinkific.com/courses/mentalfreedom",
      },
      { label: "Reveri guided sessions", url: "https://www.reveri.com/" },
      { label: "Burke — Self-Hypnosis", url: "https://dradamburke.com/books/self-hypnosis/" },
    ],
  },
  {
    slot: "Bed",
    minutes: "3–5",
    practice: "Pre-sleep suggestion",
    how: "As you drift off, slowly repeat one settled phrase with feeling (Coué-style). No forcing. Phone out of reach.",
    links: [
      {
        label: "Coué — Archive.org",
        url: "https://archive.org/details/selfmasterythrou00coum",
      },
      {
        label: "Autosuggestion neuroscience review (PMC)",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8858297/",
      },
    ],
  },
];

export const habitBlocks: HabitBlock[] = [
  {
    id: "food",
    title: "Food habits for the brain",
    blurb:
      "Support attention and mood with a MIND / Mediterranean-style plate. Diet is not a hypnosis substitute.",
    items: [
      {
        name: "Eat often",
        detail:
          "Fatty fish (omega-3), eggs, blueberries, leafy greens, walnuts, olive oil, beans, whole grains. Dark chocolate ≥85% cocoa in moderation.",
        links: [
          {
            label: "Northwestern Medicine — brain foods",
            url: "https://www.nm.org/healthbeat/healthy-tips/nutrition/best-food-for-a-healthy-brain",
          },
        ],
      },
      {
        name: "Pattern",
        detail:
          "MIND pattern: greens most days, berries regularly, fish ~2×/week, nuts, olive oil as primary fat.",
        links: [
          {
            label: "Rush observational MIND study (DOI)",
            url: "https://doi.org/10.1016/j.jalz.2015.04.011",
          },
          {
            label: "NEJM 2023 MIND diet RCT (nuance)",
            url: "https://www.nejm.org/doi/10.1056/NEJMoa2302368",
            note: "No significant edge vs control when both groups got counseling — still a solid eating pattern",
          },
        ],
      },
      {
        name: "Limit",
        detail:
          "Added sugar, fried food, excess red meat, huge late meals (post-meal fog). Cut caffeine 8–10 hours before bed.",
      },
      {
        name: "Hydration",
        detail: "Steady water through the day — mild dehydration quietly tanks focus.",
      },
    ],
  },
  {
    id: "body",
    title: "Movement, sleep, weekly body",
    blurb: "Executive function and hypnotic practice both ride on sleep and cardio.",
    items: [
      {
        name: "Cardio",
        detail:
          "150+ minutes/week moderate activity, or include some higher intensity. Linked to better executive function.",
        links: [
          {
            label: "The Conversation — attention review",
            url: "https://theconversation.com/how-to-boost-your-attention-and-ability-to-function-with-meditation-exercise-and-sleep-180507",
          },
        ],
      },
      {
        name: "Sleep",
        detail:
          "Protect 7–9 hours. Short sleep slows reactions and raises errors — mind training cannot fully compensate.",
      },
      {
        name: "Weekly body-scan",
        detail:
          "Once or twice a week, MBSR-style body scan builds interoception and makes settling into hypnosis easier.",
        links: [
          {
            label: "UMass MBSR program",
            url: "https://www.ummhealth.org/services-treatments/center-mindfulness/mindfulness-programs/mbsr",
          },
          {
            label: "Harvard mindfulness overview",
            url: "https://www.harvard.edu/in-focus/mindfulness-meditation/",
          },
        ],
      },
      {
        name: "Sunday review",
        detail:
          "Read the week’s hypnosis log. Keep, shrink, or rewrite the suggestion. Note sleep and food slips.",
      },
    ],
  },
  {
    id: "mind-drills",
    title: "Mind / brain drills (stack)",
    blurb: "These run alongside hypnosis — they train attention and self-image.",
    items: [
      {
        name: "Focus muscle",
        detail: "Daily attention meditation 5–20 min. Lab reviews: even ~5 days × 20 min can improve distraction filtering.",
        links: [
          {
            label: "Attention review",
            url: "https://theconversation.com/how-to-boost-your-attention-and-ability-to-function-with-meditation-exercise-and-sleep-180507",
          },
        ],
      },
      {
        name: "Learning how you learn",
        detail: "Optional: focused vs diffuse modes — improves how you study hypnosis material itself.",
        links: [
          {
            label: "Coursera — Learning How to Learn",
            url: "https://www.coursera.org/learn/learning-how-to-learn",
          },
          {
            label: "Emory — Biohacking Your Brain’s Health",
            url: "https://www.coursera.org/learn/biohacking-your-brains-health",
          },
        ],
      },
      {
        name: "Consciousness angle (optional)",
        detail: "Sam Harris conversation + Waking Up if you want meditation as seeing the mind, not only calming it.",
        links: [
          {
            label: "Huberman × Sam Harris (YouTube)",
            url: "https://www.youtube.com/watch?v=-wIt_WsJGfw",
          },
          { label: "Waking Up", url: "https://www.wakingup.com/" },
        ],
      },
    ],
  },
];

export const sessionShape: { step: string; minutes: string; detail: string }[] = [
  { step: "Settle", minutes: "1–2", detail: "Quiet seat. Phone away. One intention for this session." },
  { step: "Induce", minutes: "3–5", detail: "Progressive relaxation, countdown, or your course’s induction. Eyes closed." },
  { step: "Deepen", minutes: "2–3", detail: "Breath, staircase image, or “deeper with each exhale.”" },
  {
    step: "Suggest",
    minutes: "5–8",
    detail: "One positive, present-tense, believable suggestion. Feel it as true. No laundry list.",
  },
  { step: "Emerge", minutes: "1–2", detail: "Count up, open eyes, write one log line." },
];

export const avoidList: string[] = [
  "Don’t start with stage-hypnosis clips or “manifest anything” miracle claims.",
  "Don’t treat Murphy / Neville as medical advice — keep techniques, drop cure stories.",
  "Don’t only listen to audio without practicing self-induction (skill > passive listening).",
  "Don’t stack five apps and three books in week 1 — one course + one book + daily drill.",
  "Don’t use hypnosis alone for trauma, clinical depression, or medical pain without a licensed clinician.",
];
