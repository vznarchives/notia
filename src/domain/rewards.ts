/**
 * XP, botanical tokens and plant growth rules. Pure functions.
 *
 * Principles
 *  - Rewards follow real academic evidence, never time-in-app alone.
 *  - No XP farming: repeating a question soon after solving it earns nothing;
 *    easy questions on a topic that is already proficient earn very little,
 *    and are capped per topic per day.
 *  - No punitive streaks: nothing is ever taken away. XP, tokens (except
 *    deliberate spending) and plant growth only go up.
 *  - Every award is a row in an append-only ledger with a rule id + reason.
 */
import type { HintLevel, MasteryBand } from "./mastery";
import { bandRank } from "./mastery";

export interface Award {
  amount: number;
  rule: string;
  reason: string;
}

export const XP_RULES = {
  correctBase: { 1: 3, 2: 6, 3: 10 } as Record<1 | 2 | 3, number>,
  hintFactor: { none: 1, hint: 0.5, solution: 0 } as Record<HintLevel, number>,
  effortXp: 1,
  effortCapPerSession: 5,
  repeatCooldownHours: 72,
  spacedRetentionBonus: 2,
  easyOnStrongTopicXp: 1,
  easyAwardsPerTopicPerDay: 5,
  sessionXpPer5Min: 1,
  sessionXpCap: 9,
  sessionMinMinutes: 10,
  sessionXpDailyCap: 30,
} as const;

export interface AttemptXpContext {
  /** last time this exact question was answered correctly (if linked to a question) */
  lastCorrectSameQuestionAt?: Date | null;
  topicBandBefore: MasteryBand;
  /** easy-question XP awards already given on this topic today */
  easyAwardsToday: number;
  /** effort XP already given in this session */
  effortAwardsThisSession: number;
}

export function xpForAttempt(
  a: { correct: boolean; difficulty: 1 | 2 | 3; hintLevel: HintLevel; attemptedAt: Date },
  ctx: AttemptXpContext,
): Award {
  if (!a.correct) {
    if (ctx.effortAwardsThisSession >= XP_RULES.effortCapPerSession)
      return { amount: 0, rule: "effort_cap", reason: "Attempt logged (effort XP cap for this session reached)" };
    return { amount: XP_RULES.effortXp, rule: "effort", reason: "Honest attempt — mistakes are evidence too" };
  }

  if (ctx.lastCorrectSameQuestionAt) {
    const hours = (a.attemptedAt.getTime() - ctx.lastCorrectSameQuestionAt.getTime()) / 3_600_000;
    if (hours < XP_RULES.repeatCooldownHours)
      return { amount: 0, rule: "repeat_cooldown", reason: "Same question solved recently — no XP (come back in a few days for retention XP)" };
  }

  const base = XP_RULES.correctBase[a.difficulty] * XP_RULES.hintFactor[a.hintLevel];
  if (base === 0) return { amount: 0, rule: "after_solution", reason: "Solved after viewing the solution — logged as evidence, no XP" };

  if (a.difficulty === 1 && bandRank(ctx.topicBandBefore) >= bandRank("proficient")) {
    if (ctx.easyAwardsToday >= XP_RULES.easyAwardsPerTopicPerDay)
      return { amount: 0, rule: "easy_daily_cap", reason: "Easy-question cap for this topic today — try a harder one" };
    return { amount: XP_RULES.easyOnStrongTopicXp, rule: "easy_on_strong_topic", reason: "Easy question on a topic you already know well" };
  }
  if (a.difficulty === 1 && ctx.easyAwardsToday >= XP_RULES.easyAwardsPerTopicPerDay)
    return { amount: 0, rule: "easy_daily_cap", reason: "Easy-question cap for this topic today — try a harder one" };

  const amount = Math.round(base);
  const spaced = ctx.lastCorrectSameQuestionAt ? XP_RULES.spacedRetentionBonus : 0;
  const label = a.hintLevel === "none" ? "Independent correct answer" : "Correct with a hint";
  return {
    amount: amount + spaced,
    rule: spaced ? "spaced_retrieval" : a.hintLevel === "none" ? "independent_correct" : "correct_with_hint",
    reason: `${label} (${["", "easy", "medium", "hard"][a.difficulty]})${spaced ? " + spaced-retrieval bonus" : ""}`,
  };
}

export function xpForSession(focusedMinutes: number, sessionXpAlreadyToday: number): Award {
  if (focusedMinutes < XP_RULES.sessionMinMinutes)
    return { amount: 0, rule: "session_short", reason: "Short session — attempts still count" };
  const raw = Math.min(XP_RULES.sessionXpCap, Math.floor(focusedMinutes / 5) * XP_RULES.sessionXpPer5Min);
  const room = Math.max(0, XP_RULES.sessionXpDailyCap - sessionXpAlreadyToday);
  const amount = Math.min(raw, room);
  return {
    amount,
    rule: amount < raw ? "session_daily_cap" : "focus_session",
    reason: amount < raw ? `${focusedMinutes} focused minutes (daily session-XP cap reached)` : `${focusedMinutes} focused minutes`,
  };
}

/* ─────────────────────────── Botanical tokens ─────────────────────────── */

export const TOKEN_RULES = {
  topicIndependentlyTested: 3,
  masteryBandUpPerStep: 2,
  focusSession: 1, // ≥ 15 min, max 3/day
  focusSessionMinMinutes: 15,
  focusSessionDailyMax: 3,
  achievement: 5,
} as const;

/* ─────────────────────────── Plant growth ─────────────────────────── */

export const GROWTH_RULES = {
  topicIndependentlyTested: 5,
  masteryBandUpPerStep: 4,
  assessmentRecorded: 3,
  newLeafPerCorrectedMistake: 3,
  newLeafCapPerSession: 2,
} as const;

export interface SessionEvidenceSummary {
  bandBefore: MasteryBand;
  bandAfter: MasteryBand;
  coverageReachedIndependentlyTested: boolean; // first time
}

export interface GrowthAward {
  points: number;
  eventType: string;
  reason: string;
}

/** Automatic milestone growth. Everyday growth comes from care resources (below) that Nadia applies herself. */
export function growthForSession(s: SessionEvidenceSummary): GrowthAward[] {
  const out: GrowthAward[] = [];
  const steps = bandRank(s.bandAfter) - bandRank(s.bandBefore);
  if (steps > 0 && s.bandBefore !== "not_enough_evidence") {
    out.push({ points: steps * GROWTH_RULES.masteryBandUpPerStep, eventType: "mastery_up", reason: `Mastery rose to ${s.bandAfter}` });
  } else if (steps > 0 && s.bandBefore === "not_enough_evidence" && bandRank(s.bandAfter) >= bandRank("developing")) {
    out.push({ points: GROWTH_RULES.masteryBandUpPerStep, eventType: "mastery_up", reason: `First mastery estimate: ${s.bandAfter}` });
  }
  if (s.coverageReachedIndependentlyTested)
    out.push({ points: GROWTH_RULES.topicIndependentlyTested, eventType: "topic_tested", reason: "Topic independently tested for the first time" });
  return out;
}

/* ─────────────────────────── Plant care resources ─────────────────────────── */

export type CareResource = "water" | "light" | "nutrients";

export const CARE_RULES = {
  /** growth points a plant gains per unit applied */
  growth: { water: 2, light: 2, nutrients: 3 } as Record<CareResource, number>,
  nutrientsCapPerSession: 5,
} as const;

export const CARE_LABEL: Record<CareResource, { name: string; earnedBy: string }> = {
  water: { name: "Water", earnedBy: "Recalling a topic you studied on an earlier day, and doing scheduled reviews" },
  light: { name: "Light", earnedBy: "Learning something new: first correct work on a topic, or moving it forward in the syllabus" },
  nutrients: { name: "Nutrients", earnedBy: "Solving medium or hard problems on your own, with no hints" },
};

export interface CareEvidence {
  /** independent correct answers at medium/hard difficulty */
  independentCorrectMedHard: number;
  /** correct answers on a topic that already had evidence from an earlier day (retrieval) */
  retrievalCorrect: number;
  /** a scheduled spaced review for this topic was due and was done with at least one correct answer */
  reviewDone: boolean;
  /** first evidence ever on this topic, with at least one correct answer */
  firstCorrectOnTopic: boolean;
  /** syllabus coverage moved forward in this session (by evidence) */
  coverageAdvanced: boolean;
}

export interface CareAward {
  resource: CareResource;
  amount: number;
  rule: string;
  reason: string;
}

/** Care resources come only from verified study evidence — never from clicks or time alone. */
export function careForSession(e: CareEvidence): CareAward[] {
  const out: CareAward[] = [];
  if (e.independentCorrectMedHard > 0) {
    const n = Math.min(CARE_RULES.nutrientsCapPerSession, e.independentCorrectMedHard);
    out.push({ resource: "nutrients", amount: n, rule: "independent_challenge", reason: `${e.independentCorrectMedHard} medium/hard problem${e.independentCorrectMedHard === 1 ? "" : "s"} solved on your own` });
  }
  const water = (e.retrievalCorrect > 0 ? 1 : 0) + (e.reviewDone ? 1 : 0);
  if (water > 0)
    out.push({ resource: "water", amount: water, rule: e.reviewDone ? "scheduled_review" : "retrieval", reason: e.reviewDone ? "Scheduled review completed" : "Recalled a topic from an earlier day" });
  const light = (e.firstCorrectOnTopic ? 1 : 0) + (e.coverageAdvanced ? 1 : 0);
  if (light > 0)
    out.push({ resource: "light", amount: light, rule: "new_learning", reason: e.firstCorrectOnTopic ? "First correct work on a new topic" : "Moved a topic forward in the syllabus" });
  return out;
}
