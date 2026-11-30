import { COVERAGE_ORDER, type CoverageState, type MasteryBand } from "./mastery";

export interface TopicProgressEvidence {
  coverage: CoverageState;
  band: MasteryBand;
  score: number | null;
  attempts: number;
  reviewDue: boolean;
  openMistakes: number;
}
export const isMastered = (band: MasteryBand) => band === "proficient" || band === "secure";
export const percentage = (part: number, total: number) => total > 0 ? Math.round((part / total) * 100) : 0;
export const coveragePercentage = (state: CoverageState) => percentage(Math.max(0, COVERAGE_ORDER.indexOf(state)), COVERAGE_ORDER.length - 1);
export const masteryPercentage = (topic: Pick<TopicProgressEvidence, "band" | "score">) =>
  topic.band === "not_enough_evidence" || topic.score === null ? null : Math.round(Math.min(1, Math.max(0, topic.score)) * 100);

export function progressSummary(topics: TopicProgressEvidence[]) {
  const total = topics.length;
  const mastered = topics.filter(t => isMastered(t.band)).length;
  const unassessed = topics.filter(t => t.attempts === 0 && masteryPercentage(t) === null).length;
  const assessed = total - unassessed;
  return {
    assessed, assessedPercent: percentage(assessed,total), learning: Math.max(0,assessed-mastered),
    total, mastered, masteredPercent: percentage(mastered, total), notMastered: total - mastered,
    started: topics.filter(t => t.coverage !== "not_started").length,
    unassessed,
    reviewDue: topics.filter(t => t.reviewDue).length,
    openMistakes: topics.reduce((sum, t) => sum + t.openMistakes, 0),
  };
}
export function topicNextStep(topic: TopicProgressEvidence) {
  if (topic.openMistakes) return "Rework an incorrect answer without help.";
  if (topic.reviewDue) return "Complete your scheduled review.";
  if (topic.band === "not_enough_evidence") {
    if (!topic.attempts) return "Try a question to assess this topic.";
    const remaining = Math.max(0, 3 - topic.attempts);
    return remaining ? `Log at least ${remaining} more answer${remaining === 1 ? "" : "s"} to assess mastery.` : "Add recent question evidence to assess mastery.";
  }
  if (topic.band === "emerging" || topic.band === "developing") return "Practise, then try a question without hints.";
  if (topic.band === "proficient") return "Recheck after 2+ days; answer a medium or hard question independently.";
  return "Keep it fresh with spaced practice.";
}
