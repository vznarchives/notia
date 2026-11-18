import { and, eq, isNull, sql } from "drizzle-orm";
import { z } from "zod";
import type { Db } from "@/db/create";
import * as t from "@/db/schema";
import { addPracticeExam, addMistake } from "@/server/journal";
import { recomputeMastery } from "@/server/study";
import { autoAdvanceCoverage, COVERAGE_ORDER, type CoverageState } from "@/domain/mastery";
const uuid = z.string().uuid();
export const learningEventSchema = z.object({
    eventId: uuid, courseId: uuid, kind: z.enum(["lesson", "mock_exam"]), title: z.string().trim().min(1).max(200),
    occurredAt: z.string().datetime({ offset: true }), source: z.string().trim().min(1).max(500),
    minutes: z.number().int().min(0).max(600).default(0),
    coverage: z.array(z.object({ topicId: uuid, state: z.enum(["introduced", "learning", "practised"]) }).strict()).max(100).default([]),
    attempts: z.array(z.object({ topicId: uuid, question: z.string().min(1).max(4000), studentAnswer: z.string().min(1).max(4000), correctAnswer: z.string().min(1).max(4000), correct: z.boolean(), difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]), hintLevel: z.enum(["none", "hint", "solution"]), explanation: z.string().max(2000).optional() }).strict()).max(100).default([]),
    exam: z.object({ marks: z.number().min(0), totalMarks: z.number().positive(), difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]).default(2) }).strict().optional(),
}).strict().superRefine((e, ctx) => {
    if (e.kind === "mock_exam" && !e.exam)
        ctx.addIssue({ code: "custom", message: "Mock exams need marks and total marks" });
    if (e.kind === "lesson" && e.exam)
        ctx.addIssue({ code: "custom", message: "A lesson cannot carry an exam result" });
    if (e.exam && e.exam.marks > e.exam.totalMarks)
        ctx.addIssue({ code: "custom", message: "Marks exceed total" });
});
export async function courseContext(db: Db, userId: string, courseId?: string) {
    const courses = await db.select({ id: t.courses.id, code: t.courses.code, title: t.courses.title }).from(t.courses).where(and(eq(t.courses.userId, userId), isNull(t.courses.archivedAt), courseId ? eq(t.courses.id, courseId) : undefined));
    if (courseId && !courses.length)
        throw new Error("Course not found");
    const topics = courseId ? await db.select({ id: t.syllabusTopics.id, title: t.syllabusTopics.title, source: t.syllabusTopics.sourceRef, status: t.syllabusTopics.status }).from(t.syllabusTopics).where(and(eq(t.syllabusTopics.userId, userId), eq(t.syllabusTopics.courseId, courseId))) : [];
    return { courses, topics };
}
/** An explicit submitted event; no access to official grade mutations. */
export async function saveLearningEvent(db: Db, userId: string, raw: unknown) {
    const event = learningEventSchema.parse(raw), when = new Date(event.occurredAt);
    if (when.getTime() > Date.now() + 60000 || when.getTime() < Date.UTC(2000, 0, 1))
        throw new Error("Invalid learning date");
    return db.transaction(async (tx) => {
        await courseContext(tx as unknown as Db, userId, event.courseId);
        const touched = [...new Set([...event.coverage.map(x => x.topicId), ...event.attempts.map(x => x.topicId)])].sort();
        for (const id of touched) {
            const [topic] = await tx.select().from(t.syllabusTopics).where(and(eq(t.syllabusTopics.id, id), eq(t.syllabusTopics.userId, userId), eq(t.syllabusTopics.courseId, event.courseId)));
            if (!topic)
                throw new Error("A topic is missing or belongs to another course");
            await tx.execute(sql `select id from syllabus_topics where id=${id} for update`);
        }
        const payload = JSON.parse(JSON.stringify(event));
        const [inserted] = await tx.insert(t.learningEvents).values({ userId, eventKey: event.eventId, courseId: event.courseId, payload }).onConflictDoNothing().returning();
        if (!inserted) {
            const [prior] = await tx.select().from(t.learningEvents).where(and(eq(t.learningEvents.userId, userId), eq(t.learningEvents.eventKey, event.eventId)));
            if (JSON.stringify(prior.payload) !== JSON.stringify(payload)) {
                // PostgreSQL jsonb key order is not preserved.
                if (JSON.stringify(learningEventSchema.parse(prior.payload)) !== JSON.stringify(event))
                    throw new Error("This event ID was already used for different results");
            }
            return { duplicate: true, result: prior.result };
        }
        const topicIds = [...new Set(event.attempts.map(a => a.topicId))];
        let examId: string | undefined;
        if (event.exam) {
            const exam = await addPracticeExam(tx as unknown as Db, userId, { courseId: event.courseId, name: event.title, takenOn: event.occurredAt.slice(0, 10), marks: event.exam.marks, totalMarks: event.exam.totalMarks, difficulty: event.exam.difficulty, durationMin: event.minutes || null, topicIds: [...new Set([...touched])], notes: `ChatGPT graded · ${event.source}` });
            examId = exam.id;
        }
        for (const a of event.attempts) {
            await tx.insert(t.questionAttempts).values({ userId, topicId: a.topicId, correct: a.correct, difficulty: a.difficulty, hintLevel: a.hintLevel, attemptedAt: when });
            if (!a.correct)
                await addMistake(tx as unknown as Db, userId, { topicId: a.topicId, question: a.question, studentAnswer: a.studentAnswer, correctAnswer: a.correctAnswer, explanation: a.explanation, category: "other" });
        }
        for (const c of event.coverage) {
            const [old] = await tx.select().from(t.topicCoverage).where(eq(t.topicCoverage.topicId, c.topicId));
            if (!old || COVERAGE_ORDER.indexOf(c.state) > COVERAGE_ORDER.indexOf(old.state as typeof c.state))
                await tx.insert(t.topicCoverage).values({ userId, topicId: c.topicId, state: c.state, setBy: "user" }).onConflictDoUpdate({ target: t.topicCoverage.topicId, set: { state: c.state, updatedAt: new Date() } });
        }
        for (const id of topicIds) {
            const [old] = await tx.select().from(t.topicCoverage).where(eq(t.topicCoverage.topicId, id));
            const attempts = event.attempts.filter(a => a.topicId === id);
            const state = autoAdvanceCoverage((old?.state ?? "not_started") as CoverageState, { loggedAttempts: attempts.length, independentCorrectMedHard: attempts.filter(a => a.correct && a.hintLevel === "none" && a.difficulty >= 2).length, studiedMinutes: 0 });
            await tx.insert(t.topicCoverage).values({ userId, topicId: id, state, setBy: "system" }).onConflictDoUpdate({ target: t.topicCoverage.topicId, set: { state, updatedAt: new Date() } });
        }
        const mastery = [];
        for (const id of topicIds)
            mastery.push({ topicId: id, ...await recomputeMastery(tx as unknown as Db, userId, id) });
        if (event.minutes)
            await tx.insert(t.studySessions).values({ userId, courseId: event.courseId, mode: "chatgpt", status: "completed", startedAt: new Date(when.getTime() - event.minutes * 60000), endedAt: when, focusedMinutes: event.minutes, notes: `${event.title} · ${event.source}` });
        const result = { eventId: event.eventId, examId, topicsUpdated: touched.length, attemptsSaved: event.attempts.length, mastery: mastery.map(m => ({ topicId: m.topicId, band: m.band, score: m.score })), officialGradesChanged: false };
        await tx.update(t.learningEvents).set({ result }).where(eq(t.learningEvents.id, inserted.id));
        return { duplicate: false, result };
    });
}
