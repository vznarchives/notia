/**
 * Spaced review for the mistake journal. Pure.
 *
 * Reviewing a mistake (re-reading it, understanding the explanation) only moves the next
 * review further out. It never resolves the mistake: reading a solution is not mastery.
 * A mistake is resolved only by a new, independent, correct answer on the same skill.
 */
import { addDays } from "./dates";

/** Days until the next review after each successful review step. */
export const REVIEW_LADDER = [1, 3, 7, 14, 30] as const;

export type ReviewOutcome = "clear" | "unsure";

export function firstReview(today: string) {
  return { step: 0, nextReviewOn: addDays(today, REVIEW_LADDER[0]) };
}

/** "clear": understood it again → next rung. "unsure": back to tomorrow, without any penalty. */
export function nextReview(step: number, outcome: ReviewOutcome, today: string) {
  const s = outcome === "clear" ? Math.min(step + 1, REVIEW_LADDER.length - 1) : 0;
  return { step: s, nextReviewOn: addDays(today, REVIEW_LADDER[s]) };
}

export const isDue = (nextReviewOn: string | null, today: string) => !!nextReviewOn && nextReviewOn <= today;

export const ERROR_CATEGORIES = [
  { key: "concept", label: "Concept misunderstood" },
  { key: "setup", label: "Set-up or diagram" },
  { key: "algebra", label: "Algebra or arithmetic" },
  { key: "units", label: "Units or sign" },
  { key: "reading", label: "Misread the question" },
  { key: "method", label: "Wrong method chosen" },
  { key: "time", label: "Ran out of time" },
  { key: "other", label: "Other" },
] as const;

export const categoryLabel = (k: string) => ERROR_CATEGORIES.find((c) => c.key === k)?.label ?? k;

/** Practice exam percentage; null if the record is impossible. */
export function practicePct(marks: number, total: number) {
  if (!(total > 0) || marks < 0 || marks > total) return null;
  return Math.round((marks / total) * 1000) / 10;
}
