import { describe, expect, it } from "vitest";
import { readiness, type ReadinessInput } from "@/domain/readiness";

const base: ReadinessInput = { topics: 20, encountered: 0, tested: 0, mastered: 0, assessed: 0, reviewsDue: 0, openMistakes: 0, lastEvidenceDays: null, latestPracticePct: null };

describe("exam readiness", () => {
  it("is not established without enough independent evidence, even with full coverage", () => {
    expect(readiness({ ...base, encountered: 20, tested: 2, assessed: 2 }).status).toBe("not_established");
    expect(readiness({ ...base, topics: 0 }).status).toBe("not_established");
  });

  it("follows the stated thresholds", () => {
    expect(readiness({ ...base, tested: 5, assessed: 5, mastered: 1 }).status).toBe("early");
    expect(readiness({ ...base, tested: 9, assessed: 9, mastered: 3 }).status).toBe("developing");
    expect(readiness({ ...base, tested: 15, assessed: 15, mastered: 11, reviewsDue: 2 }).status).toBe("on_track");
    expect(readiness({ ...base, tested: 19, assessed: 19, mastered: 16 }).status).toBe("strong");
  });

  it("steps down when evidence is old or timed practice is weak", () => {
    expect(readiness({ ...base, tested: 19, assessed: 19, mastered: 16, lastEvidenceDays: 30 }).status).toBe("on_track");
    expect(readiness({ ...base, tested: 15, assessed: 15, mastered: 11, latestPracticePct: 42 }).status).toBe("developing");
  });

  it("explains itself with the underlying numbers", () => {
    const r = readiness({ ...base, tested: 15, assessed: 15, mastered: 11, reviewsDue: 2, openMistakes: 1 });
    expect(r.why).toContain("15 of 20 topics independently tested");
    expect(r.why).toContain("2 reviews due");
  });
});
