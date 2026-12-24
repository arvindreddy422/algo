export type LadderTierId =
  | "tier-1-warmup"
  | "tier-2-structure"
  | "tier-3-concurrency"
  | "tier-4-transactions"
  | "tier-5-workflows"
  | "tier-6-capstone";

export type LadderTier = {
  id: LadderTierId;
  badge: string;
  title: string;
  subtitle: string;
  targetRoles: string;
};

export type MachineCodingProblem = {
  n: number;
  id: string;
  tier: LadderTierId;
  title: string;
  levelTag: string;
  askedAt: string;
  timebox: string;
  compoundsFrom: string;
  unlocksNext: string;
  skills: string[];
  replacesClones: string[];
  prompt: string;
  dailyWorkLink: string;
  fileTree: string;
  fileRoles: { file: string; responsibility: string }[];
  termsAndMethods: {
    term: string;
    kind: "Class / Model" | "Protocol / ABC" | "Method / Signature" | "Error / Rule";
    purpose: string;
  }[];
  codeCaption: string;
  code: string;
  testIdeas: string[];
  interviewFollowUps: string[];
};

export type CoveringArchetypeRow = {
  archetype: string;
  ladderProblemId: string;
  ladderTitle: string;
  sources: string;
  clonesCovered: string;
  coreSkillUnlocked: string;
};

export type CodeReviewDrill = {
  id: string;
  title: string;
  domain: string;
  severity: "Critical · Race / Money" | "High · Security / Auth" | "High · Reliability / Deadlock" | "Medium · Design / Performance";
  prContext: string;
  buggyCode: string;
  lang: "python" | "go";
  reviewPrompt: string;
  bugs: string[];
  fixedCode: string;
};

export const FAKE_CLOCK_TEST_SNIPPET = `import threading

class FakeClock:
    def __init__(self, start: float = 100.0) -> None:
        self.now = start
    def __call__(self) -> float:
        return self.now
    def advance(self, seconds: float) -> None:
        self.now += seconds

def test_ttl_and_concurrency() -> None:
    clock = FakeClock()
    cache = TTLLRUCache(capacity=2, clock=clock)
    cache.put("session", "u1", ttl_s=10.0)
    clock.advance(11.0)
    assert cache.get("session") is None        # deterministic, 0ms sleep!

    errors: list[Exception] = []
    def worker(i: int) -> None:
        try:
            cache.put(f"k{i % 3}", i, ttl_s=30.0)
            cache.get(f"k{i % 3}")
        except Exception as exc:
            errors.append(exc)

    threads = [threading.Thread(target=worker, args=(i,)) for i in range(20)]
    for t in threads: t.start()
    for t in threads: t.join()
    assert not errors`;
