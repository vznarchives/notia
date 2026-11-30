import { and, eq, isNull, sql } from "drizzle-orm";
import { z } from "zod";
import type { Db } from "@/db/create";
import * as t from "@/db/schema";
import { addPracticeExam, addMistake } from "@/server/journal";
import { recomputeMastery } from "@/server/study";
import { autoAdvanceCoverage, COVERAGE_ORDER, type CoverageState } from "@/domain/mastery";
import {studyDiagramSchema,validateStudyDiagram} from "@/domain/study-diagram";
import { workingReviewSchema } from "@/domain/ai-study";
const uuid = z.string().uuid();
export const learningEventSchema = z.object({
    eventId: uuid, courseId: uuid, kind: z.enum(["lesson", "mock_exam"]), title: z.string().trim().min(1).max(200),
    occurredAt: z.string().datetime({ offset: true }), source: z.string().trim().min(1).max(500),
    studyMode:z.enum(["diagnostic","review","exam"]).optional(),
    minutes: z.number().int().min(0).max(600).default(0),
    coverage: z.array(z.object({ topicId: uuid, state: z.enum(["introduced", "learning", "practised"]) }).strict()).max(100).default([]),
    attempts: z.array(z.object({ topicId: uuid, question: z.string().min(1).max(4000), studentAnswer: z.string().min(1).max(4000), correctAnswer: z.string().min(1).max(4000), correct: z.boolean(), difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]), hintLevel: z.enum(["none", "hint", "solution"]), explanation: z.string().max(2000).optional(), marks:z.number().min(0).max(100000).optional(), totalMarks:z.number().positive().max(100000).optional(), workingReview:workingReviewSchema.optional(), diagram:studyDiagramSchema.optional(), notesUsed:z.boolean().optional(), responseKind:z.enum(["answer","dont_know"]).optional() }).strict()).max(100).default([]),
    exam: z.object({ marks: z.number().min(0), totalMarks: z.number().positive(), difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]).default(2) }).strict().optional(),
}).strict().superRefine((e, ctx) => {
    for(const attempt of e.attempts) if((attempt.marks===undefined)!==(attempt.totalMarks===undefined) || (attempt.marks!==undefined && attempt.totalMarks!==undefined && attempt.marks>attempt.totalMarks)) ctx.addIssue({code:"custom",message:"Practice marks need a valid score and total"});
    for(const attempt of e.attempts) {
      if(attempt.diagram)try{validateStudyDiagram(attempt.diagram);}catch{ctx.addIssue({code:"custom",message:"Invalid question diagram"});}
      if(attempt.notesUsed && attempt.hintLevel==="none") ctx.addIssue({code:"custom",message:"Notes-assisted answers cannot count as independent"});
      if(attempt.responseKind==="dont_know" && (attempt.correct || (attempt.marks ?? 0)>0)) ctx.addIssue({code:"custom",message:"Unanswered questions cannot earn marks"});
    }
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
            const [question] = await tx.insert(t.practiceQuestions).values({ userId, courseId: event.courseId, topicId: a.topicId, prompt: a.question, difficulty: a.difficulty, origin: "ai_generated", status: "confirmed", sourceRef: event.source }).returning({ id: t.practiceQuestions.id });
            await tx.insert(t.questionAttempts).values({ userId, topicId: a.topicId, questionId: question.id, correct: a.correct, difficulty: a.difficulty, hintLevel: a.hintLevel, attemptedAt: when });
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
