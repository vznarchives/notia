import { describe, expect, it } from "vitest";
import {
  analyzeComponent,
  analyzeCourse,
  analyzeScheme,
  letterFor,
  solveNeeded,
  type Component,
  type ResultStatus,
  type GradeItem,
  type Scheme,
} from "@/domain/grades";

const comp = (c: Partial<Component> & Pick<Component, "categoryKey" | "weight">): Component => ({
  name: c.categoryKey,
  expectedCount: null,
  dropLowest: 0,
  isBonus: false,
  minRequiredPct: null,
  ...c,
});

let n = 0;
const item = (categoryKey: string, score?: number | null, max = 100, status: ResultStatus = "graded"): GradeItem => ({
  id: `i${n++}`,
  title: `${categoryKey} ${n}`,
  categoryKey,
  result: score === undefined ? null : { score: score ?? null, maxPoints: max, status },
});

describe("simple weighted scheme", () => {
  const scheme: Scheme = {
    id: "s",
    name: "Only",
    components: [comp({ categoryKey: "hw", weight: 20, expectedCount: 4 }), comp({ categoryKey: "mid", weight: 30, expectedCount: 1 }), comp({ categoryKey: "fin", weight: 50, expectedCount: 1 })],
  };

  it("computes graded-to-date, secured, remaining, max", () => {
    const items = [item("hw", 80), item("hw", 100), item("mid", 70), item("fin")];
    const a = analyzeScheme(scheme, items);
    // to-date: hw avg 90 (w20), mid 70 (w30) → (1800+2100)/50 = 78
    expect(a.gradedToDate).toBeCloseTo(78, 6);
    // secured: hw (80+100+0+0)/4 = 45 → 9; mid 70 → 21; final 0 → 30
    expect(a.secured).toBeCloseTo(30, 6);
    // remaining: hw 2/4 of 20 = 10; final 50 → 60
    expect(a.remainingWeight).toBeCloseTo(60, 6);
    // max: hw (80+100+100+100)/4=95 → 19; mid 21; final 50 → 90
    expect(a.maxPossible).toBeCloseTo(90, 6);
    // projected: hw remaining at 90 → (80+100+90+90)/4 = 90 → 18; mid 21; final at overall 78 → 39 → 78
    expect(a.projected).toBeCloseTo(78, 6);
  });

  it("secured + remaining = max when everything is out of 100 and no drops", () => {
    const items = [item("hw", 50), item("mid", 60)];
    const a = analyzeScheme(scheme, items);
    expect(a.secured + a.remainingWeight).toBeCloseTo(a.maxPossible, 6);
  });

  it("solves the uniform score needed for a target", () => {
    const items = [item("hw", 80), item("hw", 100), item("mid", 70), item("fin")];
    const a = analyzeScheme(scheme, items);
    // need 85: 30 + 0.6x ≥ 85 → x ≥ 91.67 → 91.7
    const r = solveNeeded(a.finalAt, 85);
    expect(r).toEqual({ kind: "needed", pct: 91.7 });
    expect(a.finalAt(91.7)).toBeGreaterThanOrEqual(85);
    expect(a.finalAt(91.6)).toBeLessThan(85);
  });

  it("reports out of reach and already secured", () => {
    const items = [item("hw", 0), item("hw", 0), item("hw", 0), item("hw", 0), item("mid", 10)];
    const a = analyzeScheme(scheme, items);
    expect(solveNeeded(a.finalAt, 85).kind).toBe("out_of_reach");
    expect(solveNeeded(a.finalAt, 2)).toEqual({ kind: "secured" });
  });

  it("warns when weights do not add to 100", () => {
    const bad: Scheme = { id: "b", name: "b", components: [comp({ categoryKey: "x", weight: 60 })] };
    expect(analyzeScheme(bad, []).weightWarning).toMatch(/60/);
  });

  it("returns null projection with no graded work", () => {
    const a = analyzeScheme(scheme, [item("fin")]);
    expect(a.gradedToDate).toBeNull();
    expect(a.projected).toBeNull();
    expect(a.secured).toBe(0);
    expect(a.maxPossible).toBe(100);
  });
});

describe("drop lowest", () => {
  const c = comp({ categoryKey: "q", weight: 10, expectedCount: 12, dropLowest: 2 });

  it("does not drop until more items are graded than will count", () => {
    const items = [item("q", 100), item("q", 50)];
    const a = analyzeComponent(c, items);
    expect(a.kept).toBe(10);
    expect(a.toDatePct).toBe(75);
  });

  it("drops the lowest when graded exceeds kept", () => {
    const scores = [100, 100, 100, 100, 100, 100, 100, 100, 100, 100, 0, 20];
    const a = analyzeComponent(c, scores.map((s) => item("q", s)));
    expect(a.toDatePct).toBe(100);
    expect(a.securedPct).toBe(100);
    expect(a.remainingSlots).toBe(0);
  });

  it("secured % with drops = top-k of known with remaining at 0", () => {
    const a = analyzeComponent(c, [item("q", 100), item("q", 80)]);
    // top 10 of [100,80,0×10] = 180/10 = 18
    expect(a.securedPct).toBe(18);
    // max: top 10 of [100,80,100×10] = 100×10/10 = 100
    expect(a.maxPct).toBe(100);
  });

  it("excused items shrink the denominator", () => {
    const c2 = comp({ categoryKey: "a", weight: 20, expectedCount: 6, dropLowest: 1 });
    const items = [item("a", 100), item("a", null, 100, "excused")];
    const a = analyzeComponent(c2, items);
    expect(a.slots).toBe(5);
    expect(a.kept).toBe(4);
  });

  it("missed_zero counts as 0 and can be dropped", () => {
    const c2 = comp({ categoryKey: "a", weight: 20, expectedCount: 3, dropLowest: 1 });
    const a = analyzeComponent(c2, [item("a", 90), item("a", 80), item("a", null, 100, "missed_zero")]);
    expect(a.toDatePct).toBe(85);
  });

  it("no_score_recorded is NOT treated as zero, but is flagged", () => {
    const a = analyzeComponent(c, [item("q", 100), item("q", null, 10, "no_score_recorded")]);
    expect(a.gradedCount).toBe(1);
    expect(a.unrecordedPastDue).toBe(1);
    expect(a.toDatePct).toBe(100);
  });
});

describe("bonus marks", () => {
  it("bonus points within an assessment can exceed 100% of that item", () => {
    const s: Scheme = { id: "s", name: "s", components: [comp({ categoryKey: "fin", weight: 100, expectedCount: 1 })] };
    const a = analyzeScheme(s, [item("fin", 103, 100)]);
    expect(a.gradedToDate).toBeCloseTo(103);
    expect(a.secured).toBe(100); // capped
  });

  it("a bonus component adds on top of 100 and is capped", () => {
    const s: Scheme = {
      id: "s",
      name: "s",
      components: [comp({ categoryKey: "x", weight: 100, expectedCount: 1 }), comp({ categoryKey: "b", weight: 5, expectedCount: 1, isBonus: true })],
    };
    const a = analyzeScheme(s, [item("x", 90), item("b", 100)]);
    expect(a.totalWeight).toBe(100);
    expect(a.weightWarning).toBeNull();
    expect(a.secured).toBeCloseTo(95);
    const b = analyzeScheme(s, [item("x", 98), item("b", 100)]);
    expect(b.secured).toBe(100);
  });
});

describe("PHYS204-style best-of with eligibility and minimum final", () => {
  const quizzes = comp({ categoryKey: "quizzes", weight: 10, expectedCount: 12, dropLowest: 2 });
  const assigns = comp({ categoryKey: "assignments", weight: 20, expectedCount: 6, dropLowest: 1 });
  const A: Scheme = {
    id: "A",
    name: "Option A",
    components: [quizzes, assigns, comp({ categoryKey: "midterm", weight: 20, expectedCount: 1 }), comp({ categoryKey: "final", weight: 50, expectedCount: 1, minRequiredPct: 50 })],
  };
  const B: Scheme = {
    id: "B",
    name: "Option B",
    eligibility: { categoryKey: "midterm", minPct: 30 },
    components: [quizzes, assigns, comp({ categoryKey: "midterm", weight: 0, expectedCount: 1 }), comp({ categoryKey: "final", weight: 70, expectedCount: 1, minRequiredPct: 50 })],
  };

  it("takes the higher of the eligible options", () => {
    const items = [
      ...Array.from({ length: 12 }, () => item("quizzes", 100)),
      ...Array.from({ length: 6 }, () => item("assignments", 100)),
      item("midterm", 21, 29), // 72.4%
      item("final", 95),
    ];
    const c = analyzeCourse([A, B], items);
    const a = c.schemes[0].finalAt(0);
    const b = c.schemes[1].finalAt(0);
    // A: 10 + 20 + 20*0.7241 + 47.5 = 91.98; B: 10 + 20 + 66.5 = 96.5
    expect(a).toBeCloseTo(10 + 20 + 20 * (21 / 29) + 47.5, 6);
    expect(b).toBeCloseTo(96.5, 6);
    expect(c.secured).toBeCloseTo(96.5, 6);
    expect(c.requirements[0]).toMatchObject({ categoryKey: "final", state: "met" });
  });

  it("option B is ineligible below 30% on the midterm", () => {
    const c = analyzeCourse([A, B], [item("midterm", 25)]);
    expect(c.schemes[1].eligibility).toBe("ineligible");
  });

  it("needed-for-target uses the most favourable eligible scheme", () => {
    const items = [
      ...Array.from({ length: 10 }, () => item("quizzes", 100)),
      ...Array.from({ length: 5 }, () => item("assignments", 100)),
      item("midterm", 21, 29),
    ];
    const c = analyzeCourse([A, B], items);
    const r = c.neededFor(85);
    // Under A: 30 + 14.48 + 0.5x ≥ 85 → x ≥ 81.03; under B: 30 + 0.7x ≥ 85 → x ≥ 78.57
    // (remaining quizzes/assignment slots are dropped/zero-impact at top-k)
    expect(r.kind).toBe("needed");
    if (r.kind === "needed") {
      expect(r.scheme).toBe("Option B");
      expect(r.pct).toBeCloseTo(78.6, 1);
    }
    // minimum requirement: need 50 on the final
    const req = c.requirements.find((x) => x.categoryKey === "final")!;
    expect(req.state).toBe("pending");
    expect(req.needed).toEqual({ kind: "needed", pct: 50 });
  });
});

describe("MATH203-style best-of (a) 10/30/60 vs (b) 10/90", () => {
  const schemes: Scheme[] = [
    { id: "a", name: "(a)", components: [comp({ categoryKey: "asg", weight: 10, expectedCount: 2 }), comp({ categoryKey: "mid", weight: 30, expectedCount: 1 }), comp({ categoryKey: "fin", weight: 60, expectedCount: 1 })] },
    { id: "b", name: "(b)", components: [comp({ categoryKey: "asg", weight: 10, expectedCount: 2 }), comp({ categoryKey: "mid", weight: 0, expectedCount: 1 }), comp({ categoryKey: "fin", weight: 90, expectedCount: 1 })] },
  ];
  it("weak midterm → (b) wins when the final is stronger", () => {
    const items = [item("asg", 100), item("asg", 100), item("mid", 50), item("fin", 90)];
    const c = analyzeCourse(schemes, items);
    // (a) 10 + 15 + 54 = 79 ; (b) 10 + 81 = 91
    expect(c.secured).toBeCloseTo(91, 6);
    expect(c.projected).toBeCloseTo(91, 6);
  });
  it("graded-to-date never mixes ungraded components", () => {
    const c = analyzeCourse(schemes, [item("asg", 100), item("mid", 40)]);
    // headline is the scheme with the best projection
    expect(c.headline).not.toBeNull();
    expect(c.gradedToDate).not.toBeNull();
  });
});

describe("forecast realism", () => {
  it("projects unwritten exams from exam results, not from coursework", () => {
    const quizzes = comp({ categoryKey: "q", weight: 30, expectedCount: 2 });
    const mid = comp({ categoryKey: "mid", weight: 0, expectedCount: 1, projectionGroup: "exam" });
    const fin = comp({ categoryKey: "fin", weight: 70, expectedCount: 1, projectionGroup: "exam" });
    const a = analyzeScheme({ id: "B", name: "B", components: [quizzes, mid, fin] }, [item("q", 100), item("q", 100), item("mid", 60), item("fin")]);
    // final projected at the midterm's 60%, not the 100% quiz average
    expect(a.projected).toBeCloseTo(30 + 0.7 * 60, 6);
    expect(a.projectionBasis).toMatch(/exam results/);
  });
  it("falls back to the overall average when no exam has been graded", () => {
    const quizzes = comp({ categoryKey: "q", weight: 40, expectedCount: 1 });
    const fin = comp({ categoryKey: "fin", weight: 60, expectedCount: 1, projectionGroup: "exam" });
    const a = analyzeScheme({ id: "x", name: "x", components: [quizzes, fin] }, [item("q", 80), item("fin")]);
    expect(a.projected).toBeCloseTo(80, 6);
  });
});

describe("letters", () => {
  const scale = [
    { letter: "A+", min: 90 },
    { letter: "A", min: 85 },
    { letter: "A-", min: 80 },
    { letter: "F", min: 0 },
  ];
  it("never rounds up", () => {
    expect(letterFor(84.99, scale)).toBe("A-");
    expect(letterFor(85, scale)).toBe("A");
    expect(letterFor(null, scale)).toBeNull();
  });
});
