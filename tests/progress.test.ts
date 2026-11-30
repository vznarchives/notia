import { describe, expect, it } from "vitest";
import { coveragePercentage, masteryPercentage, progressSummary, topicNextStep, type TopicProgressEvidence } from "@/domain/progress";
const topic = (values: Partial<TopicProgressEvidence> = {}): TopicProgressEvidence => ({ coverage: "not_started", band: "not_enough_evidence", score: null, attempts: 0, reviewDue: false, openMistakes: 0, ...values });
describe("Progress reporting", () => {
  it("counts saved assessments immediately while keeping mastery and untested topics distinct",()=>{
    const s=progressSummary([topic({attempts:1}),topic({attempts:2}),topic({attempts:3,band:"proficient",score:.8}),topic()]);
    expect(s).toMatchObject({total:4,assessed:3,assessedPercent:75,mastered:1,learning:2,unassessed:1});
    expect(s.mastered+s.learning+s.unassessed).toBe(s.total);
  });
  it("does not treat unassessed topics as zero-scoring or mastered, even with a cached score", () => {
    expect(masteryPercentage(topic({ score: 1 }))).toBeNull();
    expect(masteryPercentage(topic({ band: "emerging", score: 0 }))).toBe(0);
    const summary = progressSummary([topic({ score: 1 }), topic({ coverage: "completed" }), topic({ band: "proficient", score: 0.8 }), topic({ band: "secure", score: 0.9 })]);
    expect(summary.mastered).toBe(2); expect(summary.masteredPercent).toBe(50);
    expect(progressSummary([topic({attempts:1})]).unassessed).toBe(0);
    expect(summary.unassessed).toBe(2); expect(summary.notMastered).toBe(2);
  });
  it("keeps coverage independent from mastery and handles an empty syllabus", () => {
    expect(coveragePercentage("completed")).toBe(100); expect(coveragePercentage("practised")).toBe(60);
    expect(progressSummary([topic({ coverage: "completed" })]).masteredPercent).toBe(0);
    expect(progressSummary([]).masteredPercent).toBe(0);
  });
  it("prioritizes mistakes and due reviews and explains partial evidence", () => {
    expect(topicNextStep(topic({ openMistakes: 1, reviewDue: true }))).toContain("incorrect answer");
    expect(topicNextStep(topic({ reviewDue: true }))).toContain("scheduled review");
    expect(topicNextStep(topic({ attempts: 2 }))).toContain("1 more answer");
    expect(topicNextStep(topic({ attempts: 5 }))).toContain("recent question evidence");
  });
});
