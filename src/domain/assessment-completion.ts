import { isoDayInTz } from "./dates";
export type CompletionMark = "done" | "missed";
export type CompletionState = CompletionMark | "open" | "closed";
export interface CompletionDeadline { dueAt: Date | null; dateStatus: string; sourceRef?: string | null }
export function assessmentCompletion(assessment: CompletionDeadline, mark: CompletionMark | null, resultStatus: string | null, now: Date, timezone: string): CompletionState {
  if (mark) return mark;
  if (resultStatus === "graded" || resultStatus === "excused") return "done";
  if (resultStatus === "missed_zero") return "missed";
  if (!assessment.dueAt || assessment.dateStatus !== "confirmed") return "open";
  const expired = assessment.sourceRef?.includes("date-only import")
    ? isoDayInTz(assessment.dueAt, timezone) < isoDayInTz(now, timezone)
    : assessment.dueAt.getTime() <= now.getTime();
  return expired ? "closed" : "open";
}
