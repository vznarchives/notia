import { and, eq } from "drizzle-orm";
import type { Db } from "@/db/create";
import * as t from "@/db/schema";
import { isoDayInTz } from "@/domain/dates";
import { ERROR_CATEGORIES, firstReview, nextReview, practicePct, type ReviewOutcome } from "@/domain/review";
import { GROWTH_RULES } from "@/domain/rewards";
import { activePlantForCourse, growPlant } from "./greenhouse";
import { recomputeMastery } from "./study";

async function today(db: Db, userId: string) {
  const [p] = await db.select({ tz: t.profiles.timezone }).from(t.profiles).where(eq(t.profiles.id, userId));
  return isoDayInTz(new Date(), p?.tz ?? "America/Montreal");
}

async function ownTopic(db: Db, userId: string, topicId: string) {
  const [topic] = await db
    .select()
    .from(t.syllabusTopics)
    .where(and(eq(t.syllabusTopics.id, topicId), eq(t.syllabusTopics.userId, userId)));
  if (!topic) throw new Error("Topic not found");
  return topic;
}

const clean = (s: string | null | undefined, max = 4000) => {
  const v = (s ?? "").trim();
  return v ? v.slice(0, max) : null;
};

export interface MistakeInput {
  topicId: string;
  question: string;
  studentAnswer?: string | null;
  correctAnswer?: string | null;
  explanation?: string | null;
  category: string;
}

export async function addMistake(db: Db, userId: string, input: MistakeInput) {
  const topic = await ownTopic(db, userId, input.topicId);
  const question = clean(input.question);
  if (!question) throw new Error("Write down the question (or a short version of it)");
  const category = ERROR_CATEGORIES.some((c) => c.key === input.category) ? input.category : "other";
  const r = firstReview(await today(db, userId));
  const [row] = await db
    .insert(t.mistakeRecords)
    .values({
      userId,
      topicId: topic.id,
      category,
      description: clean(input.explanation, 300) ?? question.slice(0, 300),
      question,
      studentAnswer: clean(input.studentAnswer),
      correctAnswer: clean(input.correctAnswer),
      explanation: clean(input.explanation),
      reviewStep: r.step,
      nextReviewOn: r.nextReviewOn,
    })
    .returning();
  return row;
}

export async function updateMistake(db: Db, userId: string, id: string, input: Partial<MistakeInput>) {
  const patch: Partial<typeof t.mistakeRecords.$inferInsert> = {};
  if (input.question !== undefined) {
    const q = clean(input.question);
    if (!q) throw new Error("The question can't be empty");
    patch.question = q;
  }
  if (input.studentAnswer !== undefined) patch.studentAnswer = clean(input.studentAnswer);
  if (input.correctAnswer !== undefined) patch.correctAnswer = clean(input.correctAnswer);
  if (input.explanation !== undefined) patch.explanation = clean(input.explanation);
  if (input.category !== undefined) patch.category = ERROR_CATEGORIES.some((c) => c.key === input.category) ? input.category : "other";
  if (input.topicId !== undefined) patch.topicId = (await ownTopic(db, userId, input.topicId)).id;
  await db.update(t.mistakeRecords).set(patch).where(and(eq(t.mistakeRecords.id, id), eq(t.mistakeRecords.userId, userId)));
}

export async function deleteMistake(db: Db, userId: string, id: string) {
  await db.delete(t.mistakeRecords).where(and(eq(t.mistakeRecords.id, id), eq(t.mistakeRecords.userId, userId)));
}

/** A spaced review: moves the next review date. Never resolves the mistake. */
export async function reviewMistake(db: Db, userId: string, id: string, outcome: ReviewOutcome) {
  const [m] = await db.select().from(t.mistakeRecords).where(and(eq(t.mistakeRecords.id, id), eq(t.mistakeRecords.userId, userId)));
  if (!m) throw new Error("Mistake not found");
  if (m.resolved) throw new Error("This mistake is already resolved");
  const r = nextReview(m.reviewStep, outcome, await today(db, userId));
  await db.update(t.mistakeRecords).set({ reviewStep: r.step, nextReviewOn: r.nextReviewOn, lastReviewedAt: new Date() }).where(eq(t.mistakeRecords.id, id));
  return r;
}

/**
 * Resolve a mistake with evidence: Nadia solved a NEW question on the same skill, on her own, correctly.
 * This saves that attempt as real mastery evidence (no hints), recomputes mastery, and grows a new leaf.
 */
export async function resolveMistake(db: Db, userId: string, id: string, input: { difficulty: 1 | 2 | 3 }) {
  return db.transaction(async (tx) => {
    const [m] = await tx.select().from(t.mistakeRecords).where(and(eq(t.mistakeRecords.id, id), eq(t.mistakeRecords.userId, userId)));
    if (!m) throw new Error("Mistake not found");
    if (m.resolved) return { alreadyResolved: true as const };
    const topic = await ownTopic(tx as unknown as Db, userId, m.topicId);
    const difficulty = [1, 2, 3].includes(input.difficulty) ? input.difficulty : 2;
    const [attempt] = await tx.insert(t.questionAttempts).values({ userId, topicId: topic.id, correct: true, difficulty, hintLevel: "none" }).returning();
    await tx.update(t.mistakeRecords).set({ resolved: true, resolvedAt: new Date(), resolvedByAttemptId: attempt.id, nextReviewOn: null }).where(eq(t.mistakeRecords.id, id));
    await recomputeMastery(tx as unknown as Db, userId, topic.id);
    let grew = false;
    const plant = await activePlantForCourse(tx as unknown as Db, userId, topic.courseId);
    if (plant) {
      const g = await growPlant(tx as unknown as Db, userId, plant.plant.id, {
        points: GROWTH_RULES.newLeafPerCorrectedMistake,
        eventType: "new_leaf",
        reason: "New leaf: you corrected an earlier mistake with a new, independent answer",
        sourceType: "mistake_record",
        sourceId: m.id,
        idempotencyKey: `growth:newleaf:${m.id}`,
      });
      grew = !!g;
    }
    return { alreadyResolved: false as const, grew };
  });
}

/* ─────────────── Practice exams (never part of official grades) ─────────────── */

export interface PracticeInput {
  courseId: string;
  name: string;
  takenOn: string;
  totalMarks: number;
  marks: number;
  difficulty: number;
  durationMin?: number | null;
  topicIds?: string[];
  notes?: string | null;
}

async function checkPractice(db: Db, userId: string, input: PracticeInput) {
  const [course] = await db.select().from(t.courses).where(and(eq(t.courses.id, input.courseId), eq(t.courses.userId, userId)));
  if (!course) throw new Error("Choose a course");
  const name = clean(input.name, 200);
  if (!name) throw new Error("Give the practice exam a name");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.takenOn)) throw new Error("Pick the date you took it");
  if (practicePct(input.marks, input.totalMarks) == null) throw new Error("Marks must be between 0 and the total");
  const difficulty = [1, 2, 3].includes(input.difficulty) ? input.difficulty : 2;
  const topicIds: string[] = [];
  for (const tid of input.topicIds ?? []) {
    const topic = await ownTopic(db, userId, tid);
    if (topic.courseId !== course.id) throw new Error("A topic belongs to another course");
    topicIds.push(topic.id);
  }
  const duration = input.durationMin != null && Number.isFinite(input.durationMin) && input.durationMin > 0 ? Math.round(input.durationMin) : null;
  return { courseId: course.id, name, takenOn: input.takenOn, totalMarks: input.totalMarks, marks: input.marks, difficulty, durationMin: duration, topicIds, notes: clean(input.notes) };
}

export async function addPracticeExam(db: Db, userId: string, input: PracticeInput) {
  const v = await checkPractice(db, userId, input);
  const [row] = await db.insert(t.practiceExams).values({ userId, ...v }).returning();
  return row;
}

export async function updatePracticeExam(db: Db, userId: string, id: string, input: PracticeInput) {
  const v = await checkPractice(db, userId, input);
  await db.update(t.practiceExams).set(v).where(and(eq(t.practiceExams.id, id), eq(t.practiceExams.userId, userId)));
}

export async function deletePracticeExam(db: Db, userId: string, id: string) {
  await db.delete(t.practiceExams).where(and(eq(t.practiceExams.id, id), eq(t.practiceExams.userId, userId)));
}
