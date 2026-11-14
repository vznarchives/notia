import { and, asc, eq, inArray, max } from "drizzle-orm";
import type { Db } from "@/db/create";
import * as t from "@/db/schema";
import { ensureGreenhouse } from "./greenhouse";

export const LEVELS = ["chapter", "lesson", "topic", "subtopic", "objective"] as const;
export type Level = (typeof LEVELS)[number];
export const STATUSES = ["confirmed", "suggested_prerequisite", "ai_proposed", "unverified"] as const;

async function ownCourse(db: Db, userId: string, courseId: string) {
  const [c] = await db.select().from(t.courses).where(and(eq(t.courses.id, courseId), eq(t.courses.userId, userId)));
  if (!c) throw new Error("Course not found");
  return c;
}
async function ownTopic(db: Db, userId: string, topicId: string) {
  const [x] = await db.select().from(t.syllabusTopics).where(and(eq(t.syllabusTopics.id, topicId), eq(t.syllabusTopics.userId, userId)));
  if (!x) throw new Error("Topic not found");
  return x;
}

export async function createCourse(
  db: Db,
  userId: string,
  input: { code: string; title: string; section?: string; instructor?: string; color?: string; termId?: string | null },
) {
  const code = input.code.trim().toUpperCase().replace(/\s+/g, "");
  if (!code || !input.title.trim()) throw new Error("Course code and title are required");
  let termId = input.termId ?? null;
  if (!termId) {
    const [term] = await db.select().from(t.academicTerms).where(eq(t.academicTerms.userId, userId)).limit(1);
    termId = term?.id ?? null;
  }
  const [c] = await db
    .insert(t.courses)
    .values({
      userId,
      termId,
      code,
      title: input.title.trim(),
      section: input.section?.trim() || null,
      instructor: input.instructor?.trim() || null,
      color: input.color || "sage",
      sourceRef: "Entered by you",
      letterScaleStatus: "unverified",
    })
    .returning();
  // A simple editable default scheme so the grade tracker works immediately.
  await db.insert(t.gradingSchemes).values({ userId, courseId: c.id, name: "Main scheme", position: 0, sourceRef: "Created empty — add your components", status: "unverified" });
  await ensureGreenhouse(db, userId);
  return c;
}

export async function updateCourse(db: Db, userId: string, courseId: string, patch: { title?: string; section?: string | null; instructor?: string | null; color?: string; notes?: string | null; semester?: string | null }) {
  await ownCourse(db, userId, courseId);
  await db.update(t.courses).set(patch).where(eq(t.courses.id, courseId));
}

/** Archive keeps every record (syllabus, grades, plants) but removes the course from planning and dashboards. */
export async function setCourseArchived(db: Db, userId: string, courseId: string, archived: boolean) {
  await ownCourse(db, userId, courseId);
  await db.update(t.courses).set({ archivedAt: archived ? new Date() : null }).where(eq(t.courses.id, courseId));
}

export async function deleteCourse(db: Db, userId: string, courseId: string) {
  await ownCourse(db, userId, courseId);
  await db.delete(t.courses).where(eq(t.courses.id, courseId));
}

export async function addTopic(
  db: Db,
  userId: string,
  input: { courseId: string; parentId: string | null; level: Level; title: string; code?: string | null; week?: number | null },
) {
  await ownCourse(db, userId, input.courseId);
  if (!LEVELS.includes(input.level)) throw new Error("Unknown level");
  if (!input.title.trim()) throw new Error("Give it a title");
  if (input.parentId) {
    const parent = await ownTopic(db, userId, input.parentId);
    if (parent.courseId !== input.courseId) throw new Error("Parent is in another course");
    if (LEVELS.indexOf(input.level) <= LEVELS.indexOf(parent.level as Level)) throw new Error(`A ${input.level} can't sit inside a ${parent.level}`);
  }
  const [{ m }] = await db.select({ m: max(t.syllabusTopics.position) }).from(t.syllabusTopics).where(eq(t.syllabusTopics.courseId, input.courseId));
  const [row] = await db
    .insert(t.syllabusTopics)
    .values({
      userId,
      courseId: input.courseId,
      parentId: input.parentId,
      level: input.level,
      title: input.title.trim(),
      code: input.code?.trim() || null,
      week: input.week ?? null,
      position: (m ?? 0) + 1,
      status: "confirmed",
      sourceRef: "Entered by you",
    })
    .returning();
  if (input.level === "topic" || input.level === "subtopic") {
    await db.insert(t.topicCoverage).values({ userId, topicId: row.id, state: "not_started", setBy: "user" }).onConflictDoNothing();
  }
  return row;
}

export async function updateTopic(
  db: Db,
  userId: string,
  topicId: string,
  patch: { title?: string; code?: string | null; week?: number | null; status?: (typeof STATUSES)[number]; examinable?: boolean },
) {
  await ownTopic(db, userId, topicId);
  const set: Partial<typeof t.syllabusTopics.$inferInsert> = { updatedAt: new Date() };
  if (patch.title != null) {
    if (!patch.title.trim()) throw new Error("Title can't be empty");
    set.title = patch.title.trim();
  }
  if (patch.code !== undefined) set.code = patch.code?.trim() || null;
  if (patch.week !== undefined) set.week = patch.week;
  if (patch.examinable != null) set.examinable = patch.examinable;
  if (patch.status) {
    if (!STATUSES.includes(patch.status)) throw new Error("Unknown status");
    set.status = patch.status;
    if (patch.status === "confirmed") set.sourceRef = "Confirmed by you";
  }
  await db.update(t.syllabusTopics).set(set).where(eq(t.syllabusTopics.id, topicId));
}

export async function deleteTopic(db: Db, userId: string, topicId: string) {
  await ownTopic(db, userId, topicId);
  await db.delete(t.syllabusTopics).where(eq(t.syllabusTopics.id, topicId));
}

/** Swap position with the previous/next sibling. */
export async function moveTopic(db: Db, userId: string, topicId: string, dir: "up" | "down") {
  const me = await ownTopic(db, userId, topicId);
  const siblings = await db
    .select()
    .from(t.syllabusTopics)
    .where(and(eq(t.syllabusTopics.courseId, me.courseId), me.parentId ? eq(t.syllabusTopics.parentId, me.parentId) : undefined))
    .orderBy(asc(t.syllabusTopics.position));
  const sibs = siblings.filter((s) => s.parentId === me.parentId);
  const i = sibs.findIndex((s) => s.id === me.id);
  const j = dir === "up" ? i - 1 : i + 1;
  if (j < 0 || j >= sibs.length) return;
  const other = sibs[j];
  await db.update(t.syllabusTopics).set({ position: other.position }).where(eq(t.syllabusTopics.id, me.id));
  await db.update(t.syllabusTopics).set({ position: me.position }).where(eq(t.syllabusTopics.id, other.id));
}

export async function addPrerequisite(db: Db, userId: string, topicId: string, prerequisiteTopicId: string) {
  if (topicId === prerequisiteTopicId) throw new Error("A topic can't require itself");
  await ownTopic(db, userId, topicId);
  await ownTopic(db, userId, prerequisiteTopicId);
  await db
    .insert(t.topicPrerequisites)
    .values({ userId, topicId, prerequisiteTopicId, status: "confirmed", sourceRef: "Added by you" })
    .onConflictDoUpdate({ target: [t.topicPrerequisites.topicId, t.topicPrerequisites.prerequisiteTopicId], set: { status: "confirmed", sourceRef: "Added by you" } });
}

export async function setPrerequisiteStatus(db: Db, userId: string, id: string, status: "confirmed" | "remove") {
  if (status === "remove") {
    await db.delete(t.topicPrerequisites).where(and(eq(t.topicPrerequisites.id, id), eq(t.topicPrerequisites.userId, userId)));
  } else {
    await db.update(t.topicPrerequisites).set({ status: "confirmed", sourceRef: "Confirmed by you" }).where(and(eq(t.topicPrerequisites.id, id), eq(t.topicPrerequisites.userId, userId)));
  }
}

export async function addPracticeQuestion(db: Db, userId: string, topicId: string, prompt: string, difficulty: number) {
  const topic = await ownTopic(db, userId, topicId);
  if (!prompt.trim()) throw new Error("Describe the question (e.g. 'Textbook §3.6 #21')");
  const [q] = await db
    .insert(t.practiceQuestions)
    .values({ userId, courseId: topic.courseId, topicId, prompt: prompt.trim().slice(0, 500), difficulty: Math.min(3, Math.max(1, Math.round(difficulty))), origin: "user", status: "confirmed", sourceRef: "Added by you" })
    .returning();
  return q;
}

/** Full course tree with both progress systems, kept separate. */
export async function courseTree(db: Db, userId: string, courseId: string) {
  const course = await ownCourse(db, userId, courseId);
  const topics = await db.select().from(t.syllabusTopics).where(and(eq(t.syllabusTopics.courseId, courseId), eq(t.syllabusTopics.userId, userId))).orderBy(asc(t.syllabusTopics.position));
  const ids = topics.map((x) => x.id);
  const [coverage, mastery, confidence, prereqs, questions, docs, reviews] = ids.length
    ? await Promise.all([
        db.select().from(t.topicCoverage).where(inArray(t.topicCoverage.topicId, ids)),
        db.select().from(t.topicMastery).where(inArray(t.topicMastery.topicId, ids)),
        db.select().from(t.confidenceRatings).where(inArray(t.confidenceRatings.topicId, ids)),
        db.select().from(t.topicPrerequisites).where(and(eq(t.topicPrerequisites.userId, userId), inArray(t.topicPrerequisites.topicId, ids))),
        db.select().from(t.practiceQuestions).where(inArray(t.practiceQuestions.topicId, ids)),
        db.select().from(t.uploadedDocuments).where(eq(t.uploadedDocuments.courseId, courseId)),
        db.select().from(t.reviewSchedules).where(inArray(t.reviewSchedules.topicId, ids)),
      ])
    : [[], [], [], [], [], await db.select().from(t.uploadedDocuments).where(eq(t.uploadedDocuments.courseId, courseId)), []];
  const latestConfidence = new Map<string, { rating: number; at: Date }>();
  for (const c of confidence) {
    const cur = latestConfidence.get(c.topicId);
    if (!cur || c.createdAt > cur.at) latestConfidence.set(c.topicId, { rating: c.rating, at: c.createdAt });
  }
  // prerequisite topics may live in other courses
  const prereqIds = [...new Set(prereqs.map((p) => p.prerequisiteTopicId))].filter((id) => !ids.includes(id));
  const external = prereqIds.length ? await db.select().from(t.syllabusTopics).where(inArray(t.syllabusTopics.id, prereqIds)) : [];
  const allCourses = await db.select({ id: t.courses.id, code: t.courses.code }).from(t.courses).where(eq(t.courses.userId, userId));
  return {
    course,
    topics,
    coverage: Object.fromEntries(coverage.map((c) => [c.topicId, c])),
    mastery: Object.fromEntries(mastery.map((m) => [m.topicId, m])),
    confidence: Object.fromEntries([...latestConfidence.entries()].map(([k, v]) => [k, v.rating])),
    prereqs,
    externalTopics: external.map((x) => ({ ...x, courseCode: allCourses.find((c) => c.id === x.courseId)?.code ?? "" })),
    questions,
    docs,
    reviews: Object.fromEntries(reviews.map((r) => [r.topicId, r.dueOn])),
  };
}
