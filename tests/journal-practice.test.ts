/**
 * Mistake journal + practice exams over real Postgres (PGlite) with the real migrations.
 *  - Reviewing a mistake never resolves it (reading the solution is not mastery).
 *  - Resolving needs a new independent correct answer: it is saved as evidence and grows a leaf.
 *  - Practice exams never change the official grade calculation.
 */
import { beforeAll, describe, expect, it } from "vitest";
import { and, eq, sql } from "drizzle-orm";
import { createMemoryDb, type Db } from "@/db/create";
import * as t from "@/db/schema";
import { importFall2026 } from "@/server/import/fall2026";
import { courseGrades } from "@/server/grades";
import { addMistake, addPracticeExam, resolveMistake, reviewMistake } from "@/server/journal";
import { firstReview, nextReview, practicePct, REVIEW_LADDER } from "@/domain/review";

let db: Db;
let userId: string;
let topicId: string;
let courseId: string;

beforeAll(async () => {
  db = await createMemoryDb();
  const r = await db.execute(sql`insert into auth.users (email) values ('journal@example.test') returning id`);
  userId = (r as unknown as { rows: { id: string }[] }).rows[0].id;
  await importFall2026(db, userId, { now: new Date("2026-11-13T15:00:00Z") });
  const [c] = await db.select().from(t.courses).where(and(eq(t.courses.userId, userId), eq(t.courses.code, "PHYS204")));
  courseId = c.id;
  const [topic] = await db.select().from(t.syllabusTopics).where(and(eq(t.syllabusTopics.courseId, c.id), eq(t.syllabusTopics.level, "topic")));
  topicId = topic.id;
});

describe("review ladder (pure)", () => {
  it("climbs on 'clear', drops back to tomorrow on 'unsure', and caps at the top rung", () => {
    expect(firstReview("2026-11-14")).toEqual({ step: 0, nextReviewOn: "2026-11-15" });
    expect(nextReview(0, "clear", "2026-11-14")).toEqual({ step: 1, nextReviewOn: "2026-11-17" });
    expect(nextReview(3, "unsure", "2026-11-14")).toEqual({ step: 0, nextReviewOn: "2026-11-15" });
    expect(nextReview(REVIEW_LADDER.length - 1, "clear", "2026-11-14").step).toBe(REVIEW_LADDER.length - 1);
  });
  it("rejects impossible practice scores", () => {
    expect(practicePct(42, 50)).toBe(84);
    expect(practicePct(51, 50)).toBeNull();
    expect(practicePct(1, 0)).toBeNull();
  });
});

describe("mistake journal", () => {
  it("reviewing moves the date but never resolves", async () => {
    const m = await addMistake(db, userId, { topicId, question: "Incline with friction: find a", studentAnswer: "g sinθ", correctAnswer: "g(sinθ − μcosθ)", explanation: "Forgot friction", category: "setup" });
    expect(m.resolved).toBe(false);
    expect(m.nextReviewOn).not.toBeNull();
    for (let i = 0; i < 6; i++) await reviewMistake(db, userId, m.id, "clear");
    const [after] = await db.select().from(t.mistakeRecords).where(eq(t.mistakeRecords.id, m.id));
    expect(after.resolved).toBe(false);
    expect(after.reviewStep).toBe(REVIEW_LADDER.length - 1);
  });

  it("resolving saves an independent correct attempt, then grows a new leaf exactly once", async () => {
    const m = await addMistake(db, userId, { topicId, question: "Second mistake", category: "algebra" });
    const before = await db.select().from(t.questionAttempts).where(eq(t.questionAttempts.topicId, topicId));
    const r = await resolveMistake(db, userId, m.id, { difficulty: 2 });
    expect(r.alreadyResolved).toBe(false);
    const attempts = await db.select().from(t.questionAttempts).where(eq(t.questionAttempts.topicId, topicId));
    expect(attempts.length).toBe(before.length + 1);
    const added = attempts.find((a) => !before.some((b) => b.id === a.id))!;
    expect(added.correct).toBe(true);
    expect(added.hintLevel).toBe("none");
    const [row] = await db.select().from(t.mistakeRecords).where(eq(t.mistakeRecords.id, m.id));
    expect(row.resolved).toBe(true);
    expect(row.resolvedByAttemptId).toBe(added.id);
    const leaves = await db.select().from(t.plantGrowthEvents).where(eq(t.plantGrowthEvents.idempotencyKey, `growth:newleaf:${m.id}`));
    expect(leaves).toHaveLength(1);
    expect((await resolveMistake(db, userId, m.id, { difficulty: 2 })).alreadyResolved).toBe(true);
  });

  it("can't attach a mistake to another user's topic", async () => {
    const r = await db.execute(sql`insert into auth.users (email) values ('other@example.test') returning id`);
    const other = (r as unknown as { rows: { id: string }[] }).rows[0].id;
    await expect(addMistake(db, other, { topicId, question: "x", category: "other" })).rejects.toThrow(/Topic not found/);
  });
});

describe("practice exams", () => {
  it("are stored separately and never change the official grade analysis", async () => {
    const g0 = await courseGrades(db, userId, courseId);
    await addPracticeExam(db, userId, { courseId, name: "Past midterm 2024", takenOn: "2026-11-10", totalMarks: 50, marks: 12, difficulty: 3, topicIds: [topicId] });
    await addPracticeExam(db, userId, { courseId, name: "Past midterm 2023", takenOn: "2026-11-12", totalMarks: 50, marks: 49, difficulty: 2 });
    const g1 = await courseGrades(db, userId, courseId);
    expect(JSON.stringify(g1.analysis)).toBe(JSON.stringify(g0.analysis));
    expect(JSON.stringify(g1.readiness)).toBe(JSON.stringify(g0.readiness));
    const rows = await db.select().from(t.practiceExams).where(eq(t.practiceExams.userId, userId));
    expect(rows).toHaveLength(2);
  });

  it("rejects marks above the total and topics from another course", async () => {
    await expect(addPracticeExam(db, userId, { courseId, name: "Bad", takenOn: "2026-11-12", totalMarks: 10, marks: 11, difficulty: 2 })).rejects.toThrow();
    const [math] = await db.select().from(t.courses).where(and(eq(t.courses.userId, userId), eq(t.courses.code, "MATH203")));
    await expect(addPracticeExam(db, userId, { courseId: math.id, name: "Mixed", takenOn: "2026-11-12", totalMarks: 10, marks: 5, difficulty: 2, topicIds: [topicId] })).rejects.toThrow(/another course/);
  });
});
