/**
 * Evidence-based mastery. Pure functions.
 *
 * Mastery is computed only from logged question attempts — never from
 * self-rated confidence (kept separately) and never from time spent.
 *
 * Each attempt contributes   weight = difficultyWeight × recencyWeight
 * and earns credit           independent correct 1.0 · correct with hint 0.6 ·
 *                            correct after seeing solution 0.2 · incorrect 0
 * score = Σ weight·credit / Σ weight
 *
 * Rules
 *  - Fewer than MIN_ATTEMPTS attempts, or too little (recency-weighted) evidence
 *    → "Not enough evidence" (no score is shown).
 *  - "Secure" additionally needs spaced-retention evidence (an independent correct
 *    answer ≥ 2 days after the first attempt) and at least one independent correct
 *    answer at medium/hard difficulty. Otherwise the band is capped at "Proficient".
 */

export type HintLevel = "none" | "hint" | "solution";

export interface AttemptEvidence {
  correct: boolean;
  difficulty: 1 | 2 | 3;
  hintLevel: HintLevel;
  attemptedAt: Date;
}

export type MasteryBand = "not_enough_evidence" | "emerging" | "developing" | "proficient" | "secure";

export const BAND_ORDER: MasteryBand[] = ["not_enough_evidence", "emerging", "developing", "proficient", "secure"];

export const BAND_LABEL: Record<MasteryBand, string> = {
  not_enough_evidence: "Not assessed",
  emerging: "Emerging",
  developing: "Developing",
  proficient: "Proficient",
  secure: "Secure",
};

export const MIN_ATTEMPTS = 3;
export const MIN_EFFECTIVE_EVIDENCE = 2;
export const HALF_LIFE_DAYS = 30;
export const RETENTION_GAP_DAYS = 2;
export const STALE_AFTER_DAYS = 45;

const DIFFICULTY_WEIGHT = { 1: 0.6, 2: 1.0, 3: 1.4 } as const;
const CREDIT: Record<HintLevel, number> = { none: 1, hint: 0.6, solution: 0.2 };
const DAY = 86_400_000;

export interface MasteryResult {
  score: number | null;
  band: MasteryBand;
  attemptCount: number;
  independentCorrect: number;
  effectiveEvidence: number;
  hasRetentionEvidence: boolean;
  lastEvidenceAt: Date | null;
  stale: boolean;
  notes: string[];
}

export function computeMastery(attempts: AttemptEvidence[], now: Date = new Date()): MasteryResult {
  const sorted = [...attempts].sort((a, b) => a.attemptedAt.getTime() - b.attemptedAt.getTime());
  const notes: string[] = [];
  let wSum = 0;
  let creditSum = 0;
  let independentCorrect = 0;
  let independentCorrectMedHard = 0;
  for (const a of sorted) {
    const ageDays = Math.max(0, (now.getTime() - a.attemptedAt.getTime()) / DAY);
    const w = DIFFICULTY_WEIGHT[a.difficulty] * Math.pow(0.5, ageDays / HALF_LIFE_DAYS);
    wSum += w;
    if (a.correct) {
      creditSum += w * CREDIT[a.hintLevel];
      if (a.hintLevel === "none") {
        independentCorrect++;
        if (a.difficulty >= 2) independentCorrectMedHard++;
      }
    }
  }

  const first = sorted[0]?.attemptedAt;
  const last = sorted[sorted.length - 1]?.attemptedAt ?? null;
  const hasRetentionEvidence =
    !!first &&
    sorted.some(
      (a) => a.correct && a.hintLevel === "none" && a.attemptedAt.getTime() - first.getTime() >= RETENTION_GAP_DAYS * DAY,
    );
  const stale = !!last && (now.getTime() - last.getTime()) / DAY > STALE_AFTER_DAYS;

  if (sorted.length < MIN_ATTEMPTS || wSum < MIN_EFFECTIVE_EVIDENCE) {
    if (sorted.length === 0) notes.push("No attempts logged yet.");
    else notes.push(`${sorted.length} attempt${sorted.length === 1 ? "" : "s"} so far — a few more are needed before NOTIA estimates mastery.`);
    return {
      score: null,
      band: "not_enough_evidence",
      attemptCount: sorted.length,
      independentCorrect,
      effectiveEvidence: wSum,
      hasRetentionEvidence,
      lastEvidenceAt: last,
      stale,
      notes,
    };
  }

  const score = creditSum / wSum;
  let band: MasteryBand = score < 0.4 ? "emerging" : score < 0.7 ? "developing" : score < 0.85 ? "proficient" : "secure";
  if (band === "secure") {
    if (!hasRetentionEvidence) {
      band = "proficient";
      notes.push("Strong results — a spaced re-check (2+ days later) will confirm it's secure.");
    } else if (independentCorrectMedHard === 0) {
      band = "proficient";
      notes.push("Try a medium or hard question without hints to confirm it's secure.");
    }
  }
  if (stale) notes.push("Most evidence is over 45 days old — a quick review would refresh it.");

  return {
    score,
    band,
    attemptCount: sorted.length,
    independentCorrect,
    effectiveEvidence: wSum,
    hasRetentionEvidence,
    lastEvidenceAt: last,
    stale,
    notes,
  };
}

export function bandRank(b: MasteryBand | string): number {
  const i = BAND_ORDER.indexOf(b as MasteryBand);
  return i < 0 ? 0 : i;
}

/* ───────────── Syllabus coverage (separate progress system) ───────────── */

export type CoverageState =
  | "not_started"
  | "introduced"
  | "learning"
  | "practised"
  | "independently_tested"
  | "completed";

export const COVERAGE_ORDER: CoverageState[] = [
  "not_started",
  "introduced",
  "learning",
  "practised",
  "independently_tested",
  "completed",
];

export const COVERAGE_LABEL: Record<CoverageState, string> = {
  not_started: "Not started",
  introduced: "Introduced",
  learning: "Learning",
  practised: "Practising",
  independently_tested: "Independently tested",
  completed: "Covered",
};

/**
 * Automatic coverage advances from study evidence. Never moves backwards
 * (Nadia can still set any state manually).
 */
export function autoAdvanceCoverage(
  current: CoverageState,
  evidence: { loggedAttempts: number; independentCorrectMedHard: number; studiedMinutes: number },
): CoverageState {
  let target: CoverageState = current;
  const lift = (s: CoverageState) => {
    if (COVERAGE_ORDER.indexOf(s) > COVERAGE_ORDER.indexOf(target)) target = s;
  };
  if (evidence.studiedMinutes > 0) lift("learning");
  if (evidence.loggedAttempts > 0) lift("practised");
  if (evidence.independentCorrectMedHard > 0) lift("independently_tested");
  return target;
}

/** Self-rated confidence, 1–5. Stored and shown separately from evidence-based mastery. */
export const CONFIDENCE_LABEL: Record<number, string> = {
  1: "Unfamiliar",
  2: "Starting to understand",
  3: "Understand with help",
  4: "Usually independent",
  5: "Confident with unfamiliar problems",
};
