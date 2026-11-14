import { describe, expect, it } from "vitest";
import { autoAdvanceCoverage, computeMastery, type AttemptEvidence } from "@/domain/mastery";
import { careForSession, growthForSession, xpForAttempt, xpForSession, XP_RULES } from "@/domain/rewards";
import {
  applyGrowth,
  EXCLUDED_SPECIES,
  isExcludedSpecies,
  STAGE_THRESHOLDS,
  stageForPoints,
  STARTER_SPECIES,
} from "@/domain/greenhouse";

const NOW = new Date("2026-11-13T15:00:00Z");
const daysAgo = (d: number) => new Date(NOW.getTime() - d * 86_400_000);
const att = (correct: boolean, difficulty: 1 | 2 | 3, hintLevel: AttemptEvidence["hintLevel"], ago: number): AttemptEvidence => ({
  correct,
  difficulty,
  hintLevel,
  attemptedAt: daysAgo(ago),
});

describe("mastery: evidence thresholds", () => {
  it("no attempts → not enough evidence, no score", () => {
    const m = computeMastery([], NOW);
    expect(m.band).toBe("not_enough_evidence");
    expect(m.score).toBeNull();
  });

  it("two perfect attempts are still not enough evidence", () => {
    const m = computeMastery([att(true, 3, "none", 0), att(true, 3, "none", 0)], NOW);
    expect(m.band).toBe("not_enough_evidence");
    expect(m.score).toBeNull();
  });

  it("three easy, old attempts are too thin once recency-weighted", () => {
    const m = computeMastery([att(true, 1, "none", 90), att(true, 1, "none", 90), att(true, 1, "none", 90)], NOW);
    expect(m.band).toBe("not_enough_evidence");
  });

  it("all-correct same-day work caps at proficient without spaced retention", () => {
    const m = computeMastery([att(true, 2, "none", 0), att(true, 2, "none", 0), att(true, 3, "none", 0)], NOW);
    expect(m.score).toBeCloseTo(1, 6);
    expect(m.band).toBe("proficient");
    expect(m.hasRetentionEvidence).toBe(false);
    expect(m.notes.join(" ")).toMatch(/spaced re-check/);
  });

  it("secure requires retention evidence and an independent medium/hard solve", () => {
    const m = computeMastery([att(true, 2, "none", 5), att(true, 2, "none", 5), att(true, 3, "none", 0)], NOW);
    expect(m.hasRetentionEvidence).toBe(true);
    expect(m.band).toBe("secure");
    const easyOnly = computeMastery([att(true, 1, "none", 10), att(true, 1, "none", 10), att(true, 1, "none", 0), att(true, 1, "none", 0)], NOW);
    expect(easyOnly.band).toBe("proficient");
  });

  it("hints and solutions earn partial credit; incorrect earns none", () => {
    const m = computeMastery([att(true, 2, "hint", 0), att(true, 2, "solution", 0), att(false, 2, "none", 0)], NOW);
    // (0.6 + 0.2 + 0) / 3
    expect(m.score).toBeCloseTo(0.8 / 3, 6);
    expect(m.band).toBe("emerging");
  });

  it("harder questions weigh more", () => {
    const hardRight = computeMastery([att(true, 3, "none", 0), att(false, 1, "none", 0), att(false, 1, "none", 0)], NOW);
    const easyRight = computeMastery([att(false, 3, "none", 0), att(true, 1, "none", 0), att(true, 1, "none", 0)], NOW);
    // 1.4/(1.4+1.2) vs 1.2/(1.4+1.2)
    expect(hardRight.score!).toBeGreaterThan(easyRight.score!);
  });

  it("recent evidence outweighs old evidence", () => {
    const improving = computeMastery([att(false, 2, "none", 60), att(false, 2, "none", 60), att(true, 2, "none", 0), att(true, 2, "none", 0)], NOW);
    const declining = computeMastery([att(true, 2, "none", 60), att(true, 2, "none", 60), att(false, 2, "none", 0), att(false, 2, "none", 0)], NOW);
    expect(improving.score!).toBeGreaterThan(0.5);
    expect(declining.score!).toBeLessThan(0.5);
  });

  it("flags stale evidence", () => {
    const m = computeMastery([att(true, 2, "none", 50), att(true, 2, "none", 50), att(true, 3, "none", 46)], NOW);
    expect(m.stale).toBe(true);
  });
});

describe("coverage auto-advance (separate from mastery)", () => {
  it("never moves backwards", () => {
    expect(autoAdvanceCoverage("completed", { loggedAttempts: 1, independentCorrectMedHard: 0, studiedMinutes: 10 })).toBe("completed");
  });
  it("advances on evidence", () => {
    expect(autoAdvanceCoverage("not_started", { loggedAttempts: 0, independentCorrectMedHard: 0, studiedMinutes: 20 })).toBe("learning");
    expect(autoAdvanceCoverage("introduced", { loggedAttempts: 2, independentCorrectMedHard: 0, studiedMinutes: 20 })).toBe("practised");
    expect(autoAdvanceCoverage("learning", { loggedAttempts: 2, independentCorrectMedHard: 1, studiedMinutes: 20 })).toBe("independently_tested");
  });
});

describe("XP anti-farming", () => {
  const base = { topicBandBefore: "developing" as const, easyAwardsToday: 0, effortAwardsThisSession: 0 };
  const a = (difficulty: 1 | 2 | 3, hintLevel: "none" | "hint" | "solution" = "none", correct = true) => ({
    correct,
    difficulty,
    hintLevel,
    attemptedAt: NOW,
  });

  it("rewards independent work most, hints half, solutions nothing", () => {
    expect(xpForAttempt(a(2), base).amount).toBe(6);
    expect(xpForAttempt(a(2, "hint"), base).amount).toBe(3);
    expect(xpForAttempt(a(2, "solution"), base).amount).toBe(0);
    expect(xpForAttempt(a(3), base).amount).toBe(10);
  });

  it("repeating a solved question within 72h earns nothing", () => {
    const r = xpForAttempt(a(3), { ...base, lastCorrectSameQuestionAt: daysAgo(1) });
    expect(r.amount).toBe(0);
    expect(r.rule).toBe("repeat_cooldown");
  });

  it("re-solving after a spaced gap earns a retention bonus", () => {
    const r = xpForAttempt(a(2), { ...base, lastCorrectSameQuestionAt: daysAgo(4) });
    expect(r.amount).toBe(6 + XP_RULES.spacedRetentionBonus);
    expect(r.rule).toBe("spaced_retrieval");
  });

  it("easy questions on strong topics are nearly worthless and capped daily", () => {
    expect(xpForAttempt(a(1), { ...base, topicBandBefore: "secure" }).amount).toBe(1);
    expect(xpForAttempt(a(1), { ...base, easyAwardsToday: 5 }).amount).toBe(0);
  });

  it("effort XP for wrong answers is capped per session", () => {
    expect(xpForAttempt(a(2, "none", false), base).amount).toBe(1);
    expect(xpForAttempt(a(2, "none", false), { ...base, effortAwardsThisSession: 5 }).amount).toBe(0);
  });

  it("session XP needs ≥10 min, caps at 9 per session and 30 per day", () => {
    expect(xpForSession(5, 0).amount).toBe(0);
    expect(xpForSession(25, 0).amount).toBe(5);
    expect(xpForSession(120, 0).amount).toBe(9);
    expect(xpForSession(45, 26).amount).toBe(4);
    expect(xpForSession(45, 30).amount).toBe(0);
  });
});

describe("greenhouse", () => {
  it("stage thresholds map correctly", () => {
    expect(stageForPoints(0)).toBe(0);
    expect(stageForPoints(STAGE_THRESHOLDS[1] - 1)).toBe(0);
    expect(stageForPoints(STAGE_THRESHOLDS[1])).toBe(1);
    expect(stageForPoints(10_000)).toBe(4);
  });

  it("growth only adds and stages never regress", () => {
    const r = applyGrowth({ points: 10, stage: 0 }, 3);
    expect(r).toEqual({ points: 13, stage: 1, advanced: true });
    // even with inconsistent input, stage never drops
    expect(applyGrowth({ points: 0, stage: 3 }, 1).stage).toBe(3);
    expect(() => applyGrowth({ points: 5, stage: 0 }, 0)).toThrow();
    expect(() => applyGrowth({ points: 5, stage: 0 }, -4)).toThrow();
  });

  it("blocks all 10 DOPA species, however they are written", () => {
    expect(EXCLUDED_SPECIES).toHaveLength(10);
    for (const s of EXCLUDED_SPECIES) expect(isExcludedSpecies(s)).toBe(s);
    expect(isExcludedSpecies("alocasia-black-velvet")).toBeTruthy();
    expect(isExcludedSpecies("MONSTERA  albo")).toBeTruthy();
    expect(isExcludedSpecies("Philodendron gloriosum")).toBeNull();
  });

  it("starter catalogue has 6 approved species and none excluded", () => {
    expect(STARTER_SPECIES).toHaveLength(6);
    for (const s of STARTER_SPECIES) expect(isExcludedSpecies(s.scientificName, s.commonName, s.slug)).toBeNull();
  });

  it("milestone growth comes only from real academic events", () => {
    expect(growthForSession({ bandBefore: "emerging", bandAfter: "emerging", coverageReachedIndependentlyTested: false })).toEqual([]);
    const g = growthForSession({ bandBefore: "developing", bandAfter: "proficient", coverageReachedIndependentlyTested: true });
    expect(g.map((x) => x.eventType).sort()).toEqual(["mastery_up", "topic_tested"]);
    expect(g.every((x) => x.points > 0)).toBe(true);
  });

  it("care resources are earned only by evidence", () => {
    const none = { independentCorrectMedHard: 0, retrievalCorrect: 0, reviewDone: false, firstCorrectOnTopic: false, coverageAdvanced: false };
    expect(careForSession(none)).toEqual([]);
    const c = careForSession({ independentCorrectMedHard: 9, retrievalCorrect: 2, reviewDone: true, firstCorrectOnTopic: false, coverageAdvanced: true });
    const by = Object.fromEntries(c.map((x) => [x.resource, x.amount]));
    expect(by).toEqual({ nutrients: 5, water: 2, light: 1 }); // nutrients capped per session
  });

});
