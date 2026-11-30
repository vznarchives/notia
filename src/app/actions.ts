"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import type { ResultStatus } from "@/domain/grades";
import type { CoverageState } from "@/domain/mastery";
import { normalizePrefs, PREFS_COOKIE } from "@/domain/prefs";
import type { CareResource } from "@/domain/rewards";
import { requireUser, signInWithPasscode, signOut } from "@/server/auth";
import { setAssessmentCompletion } from "@/server/assessment-completion";
import * as grades from "@/server/grades";
import * as gh from "@/server/greenhouse";
import * as journal from "@/server/journal";
import { importFall2026 } from "@/server/import/fall2026";
import * as planner from "@/server/planner";
import * as study from "@/server/study";
import * as syl from "@/server/syllabus";

export type ActionResult<T = undefined> = { ok: true; data?: T; message?: string } | { ok: false; error: string };

async function run<T>(fn: (ctx: { userId: string; db: Awaited<ReturnType<typeof getDb>> }) => Promise<T>, paths: string[] = ["/"]): Promise<ActionResult<T>> {
  const user = await requireUser();
  const db = await getDb();
  try {
    const data = await fn({ userId: user.id, db });
    for (const p of paths) revalidatePath(p, "layout");
    return { ok: true, data };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Something went wrong" };
  }
}

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const numOrNull = (v: unknown) => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

/* ─────────────── Auth ─────────────── */

export async function signInAction(_: unknown, f: FormData): Promise<{ error?: string }> {
  try {
    await signInWithPasscode({ passcode: String(f.get("passcode") ?? ""), remember: f.get("rememberDevice") === "on" });
  } catch (e) {
    return { error: (e as Error).message };
  }
  redirect("/");
}

export async function signOutAction() {
  await signOut();
  redirect("/login");
}

/* ─────────────── Setup ─────────────── */

export async function importFall2026Action() {
  return run(async ({ db, userId }) => {
    const r = await importFall2026(db, userId);
    await db.update(t.profiles).set({ onboardedAt: new Date() }).where(eq(t.profiles.id, userId));
    return r;
  });
}

export async function skipImportAction() {
  return run(async ({ db, userId }) => {
    await db.update(t.profiles).set({ onboardedAt: new Date() }).where(eq(t.profiles.id, userId));
  });
}

/* ─────────────── Planner ─────────────── */

export async function rescheduleTaskAction(taskId: string, day: string) {
  return run(({ db, userId }) => planner.rescheduleTask(db, userId, taskId, day));
}
export async function updateTaskAction(taskId: string, patch: { title?: string; durationMin?: number; pinned?: boolean; status?: "planned" | "done" | "skipped" }) {
  return run(({ db, userId }) => planner.updateTask(db, userId, taskId, patch));
}
export async function addTaskAction(input: { title: string; day: string; durationMin: number; courseId?: string | null; topicId?: string | null }) {
  return run(({ db, userId }) => planner.addCustomTask(db, userId, input).then(() => undefined));
}
export async function regeneratePlanAction() {
  return run(({ db, userId }) => planner.regenerateToday(db, userId).then(() => undefined));
}
export async function generateRoadmapAction(assessmentId: string) {
  return run(({ db, userId }) => planner.generateRoadmap(db, userId, assessmentId).then((r) => ({ realistic: r.realistic })));
}

/* ─────────────── Focus / study ─────────────── */

export async function startSessionAction(input: { taskId?: string | null; topicId?: string | null; courseId?: string | null; mode: string; plannedMinutes?: number | null }) {
  return run(({ db, userId }) => study.startSession(db, userId, input).then((s) => ({ sessionId: s.id })), []);
}
export async function completeSessionAction(input: study.CompleteSessionInput) {
  return run(({ db, userId }) => study.completeSession(db, userId, { ...input, now: undefined }));
}
export async function abandonSessionAction(sessionId: string) {
  return run(({ db, userId }) => study.abandonSession(db, userId, sessionId), []);
}

/* ─────────────── Syllabus ─────────────── */

export async function createCourseAction(input: { code: string; title: string; section?: string; instructor?: string; color?: string }) {
  return run(({ db, userId }) => syl.createCourse(db, userId, input).then((c) => ({ id: c.id })));
}
export async function updateCourseAction(courseId: string, patch: { title?: string; section?: string | null; instructor?: string | null; color?: string; notes?: string | null; semester?: string | null }) {
  return run(({ db, userId }) => syl.updateCourse(db, userId, courseId, patch));
}
export async function archiveCourseAction(courseId: string, archived: boolean) {
  return run(({ db, userId }) => syl.setCourseArchived(db, userId, courseId, archived));
}
export async function deleteCourseAction(courseId: string) {
  return run(({ db, userId }) => syl.deleteCourse(db, userId, courseId));
}
export async function addTopicAction(input: { courseId: string; parentId: string | null; level: syl.Level; title: string; code?: string | null; week?: number | null }) {
  return run(({ db, userId }) => syl.addTopic(db, userId, input).then(() => undefined));
}
export async function updateTopicAction(topicId: string, patch: Parameters<typeof syl.updateTopic>[3]) {
  return run(({ db, userId }) => syl.updateTopic(db, userId, topicId, patch));
}
export async function deleteTopicAction(topicId: string) {
  return run(({ db, userId }) => syl.deleteTopic(db, userId, topicId));
}
export async function moveTopicAction(topicId: string, dir: "up" | "down") {
  return run(({ db, userId }) => syl.moveTopic(db, userId, topicId, dir));
}
export async function setCoverageAction(topicId: string, state: CoverageState) {
  return run(({ db, userId }) => study.setCoverage(db, userId, topicId, state));
}
/** Everything the topic panel shows about one topic (read-only; nothing is revalidated). */
export async function topicSummaryAction(topicId: string) {
  return run(async ({ db, userId }) => {
    const [x] = await db.select().from(t.syllabusTopics).where(and(eq(t.syllabusTopics.id, topicId), eq(t.syllabusTopics.userId, userId)));
    if (!x) throw new Error("Topic not found");
    const [[course], [cov], [m], [conf], [rev], openMistakes, objectives, questions] = await Promise.all([
      db.select({ id: t.courses.id, code: t.courses.code }).from(t.courses).where(eq(t.courses.id, x.courseId)),
      db.select().from(t.topicCoverage).where(and(eq(t.topicCoverage.topicId, topicId), eq(t.topicCoverage.userId, userId))),
      db.select().from(t.topicMastery).where(and(eq(t.topicMastery.topicId, topicId), eq(t.topicMastery.userId, userId))),
      db.select().from(t.confidenceRatings).where(and(eq(t.confidenceRatings.topicId, topicId), eq(t.confidenceRatings.userId, userId))).orderBy(desc(t.confidenceRatings.createdAt)).limit(1),
      db.select().from(t.reviewSchedules).where(and(eq(t.reviewSchedules.topicId, topicId), eq(t.reviewSchedules.userId, userId))),
      db.$count(t.mistakeRecords, and(eq(t.mistakeRecords.userId, userId), eq(t.mistakeRecords.topicId, topicId), eq(t.mistakeRecords.resolved, false))),
      db.select({id: t.syllabusTopics.id, title: t.syllabusTopics.title}).from(t.syllabusTopics).where(and(eq(t.syllabusTopics.userId, userId), eq(t.syllabusTopics.parentId, topicId), eq(t.syllabusTopics.level, "objective"))).orderBy(t.syllabusTopics.position),
      db.select({id: t.practiceQuestions.id, prompt: t.practiceQuestions.prompt}).from(t.practiceQuestions).where(and(eq(t.practiceQuestions.userId,userId),eq(t.practiceQuestions.topicId,topicId),eq(t.practiceQuestions.origin,"outline_recommended"))),
    ]);
    return {
      id: x.id,
      label: `${x.code ? `${x.code} ` : ""}${x.title}`,
      sourceRef: x.sourceRef,
      scopeStatus: x.status,
      week: x.week,
      objectives,
      questions,
      course: (course ?? null) as { id: string; code: string } | null,
      coverage: (cov?.state ?? "not_started") as CoverageState,
      confidence: (conf?.rating ?? null) as number | null,
      band: m?.band ?? "not_enough_evidence",
      score: m?.score ?? null,
      attempts: m?.attemptCount ?? 0,
      lastEvidence: m?.lastEvidenceAt ? m.lastEvidenceAt.toISOString() : null,
      nextReview: (rev?.dueOn ?? null) as string | null,
      openMistakes,
    };
  }, []);
}
export async function rateConfidenceAction(topicId: string, rating: number) {
  return run(({ db, userId }) => study.rateConfidence(db, userId, topicId, rating));
}
export async function addPrerequisiteAction(topicId: string, prerequisiteTopicId: string) {
  return run(({ db, userId }) => syl.addPrerequisite(db, userId, topicId, prerequisiteTopicId));
}
export async function setPrerequisiteStatusAction(id: string, status: "confirmed" | "remove") {
  return run(({ db, userId }) => syl.setPrerequisiteStatus(db, userId, id, status));
}
export async function addQuestionAction(topicId: string, prompt: string, difficulty: number) {
  return run(({ db, userId }) => syl.addPracticeQuestion(db, userId, topicId, prompt, difficulty).then((q) => ({ id: q.id })));
}

export async function setAssessmentCompletionAction(assessmentId: string, status: "done" | "missed" | null) {
  return run(({db,userId}) => setAssessmentCompletion(db,userId,assessmentId,status), ["/courses", "/"]);
}

/* ─────────────── Grades ─────────────── */

export async function saveResultAction(assessmentId: string, input: { score: number | null; maxPoints: number; status: ResultStatus }) {
  return run(({ db, userId }) => grades.saveResult(db, userId, assessmentId, input));
}
export async function confirmResultAction(assessmentId: string) {
  return run(({ db, userId }) => grades.confirmImportedResult(db, userId, assessmentId));
}
export async function clearResultAction(assessmentId: string) {
  return run(({ db, userId }) => grades.clearResult(db, userId, assessmentId));
}
export async function updateComponentAction(componentId: string, patch: Parameters<typeof grades.updateComponent>[3]) {
  return run(({ db, userId }) => grades.updateComponent(db, userId, componentId, patch));
}
export async function addComponentAction(schemeId: string, f: FormData) {
  return run(({ db, userId }) =>
    grades.addComponent(db, userId, schemeId, {
      categoryKey: str(f, "categoryKey") || str(f, "name"),
      name: str(f, "name"),
      weight: Number(f.get("weight") ?? 0),
      expectedCount: numOrNull(f.get("expectedCount")),
      dropLowest: Number(f.get("dropLowest") || 0),
      isBonus: f.get("isBonus") === "on",
      minRequiredPct: numOrNull(f.get("minRequiredPct")),
    }),
  );
}
export async function deleteComponentAction(componentId: string) {
  return run(({ db, userId }) => grades.deleteComponent(db, userId, componentId));
}
export async function addSchemeAction(courseId: string, name: string, copyFrom?: string | null) {
  return run(({ db, userId }) => grades.addScheme(db, userId, courseId, name, copyFrom).then(() => undefined));
}
export async function deleteSchemeAction(schemeId: string) {
  return run(({ db, userId }) => grades.deleteScheme(db, userId, schemeId));
}
export async function addAssessmentAction(courseId: string, f: FormData) {
  const due = str(f, "dueAt");
  return run(({ db, userId }) =>
    grades
      .addAssessment(db, userId, courseId, {
        title: str(f, "title"),
        categoryKey: str(f, "categoryKey"),
        kind: str(f, "kind") || "other",
        dueAt: due ? new Date(due) : null,
        maxPoints: Number(f.get("maxPoints") || 100),
      })
      .then(() => undefined),
  );
}
export async function updateAssessmentAction(assessmentId: string, patch: { title?: string; dueAt?: string | null; maxPoints?: number }) {
  return run(({ db, userId }) =>
    grades.updateAssessment(db, userId, assessmentId, {
      title: patch.title,
      maxPoints: patch.maxPoints,
      dueAt: patch.dueAt === undefined ? undefined : patch.dueAt ? new Date(patch.dueAt) : null,
    }),
  );
}
export async function deleteAssessmentAction(assessmentId: string) {
  return run(({ db, userId }) => grades.deleteAssessment(db, userId, assessmentId));
}
export async function setTargetAction(courseId: string, targetPct: number | null) {
  return run(({ db, userId }) => grades.setCourseTarget(db, userId, courseId, targetPct));
}

/* ─────────────── Greenhouse ─────────────── */

export async function buyDecorationAction(slug: string) {
  return run(({ db, userId }) => gh.buyDecoration(db, userId, slug).then(() => undefined));
}
export async function buyPlantAction(slug: string, zoneId: string) {
  return run(({ db, userId }) => gh.buyPlant(db, userId, slug, zoneId).then(() => undefined));
}
export async function swapStarterAction(plantId: string, slug: string) {
  return run(({ db, userId }) => gh.swapStarter(db, userId, plantId, slug));
}
export async function setActivePlantAction(plantId: string) {
  return run(({ db, userId }) => gh.setActivePlant(db, userId, plantId));
}
export async function placeDecorationAction(itemId: string, zoneId: string | null) {
  return run(({ db, userId }) => gh.placeDecoration(db, userId, itemId, zoneId));
}
export async function renamePlantAction(plantId: string, nickname: string) {
  return run(async ({ db, userId }) => {
    await db
      .update(t.ownedPlants)
      .set({ nickname: nickname.trim().slice(0, 40) || null })
      .where(and(eq(t.ownedPlants.id, plantId), eq(t.ownedPlants.userId, userId)));
  });
}

/* ─────────────── Settings ─────────────── */

/** Display mode + sensory settings. Presentation only; never revalidates pages (so nothing re-mounts). */
export async function savePrefsAction(raw: unknown, theme: "system" | "light" | "dark") {
  return run(async ({ db, userId }) => {
    const prefs = normalizePrefs(raw);
    const th = ["system", "light", "dark"].includes(theme) ? theme : "system";
    await db.update(t.profiles).set({ uiPrefs: prefs as unknown as Record<string, unknown>, theme: th, reducedMotion: prefs.reducedMotion }).where(eq(t.profiles.id, userId));
    const store = await cookies();
    store.set(PREFS_COOKIE, JSON.stringify(prefs), { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
    store.set("notia_theme", th, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  }, []);
}

export async function updateProfileAction(input: { displayName: string; dailyStudyMinutes: number }) {
  return run(async ({ db, userId }) => {
    const mins = Math.round(input.dailyStudyMinutes);
    if (!(mins >= 15 && mins <= 600)) throw new Error("Daily study time should be between 15 and 600 minutes");
    await db.update(t.profiles).set({ displayName: input.displayName.trim() || "Nadia", dailyStudyMinutes: mins }).where(eq(t.profiles.id, userId));
  });
}

/* ─────────────── Conservatory care, notes, archive ─────────────── */

export async function applyCareAction(plantId: string, resource: CareResource) {
  return run(({ db, userId }) => gh.applyCare(db, userId, plantId, resource));
}
export async function saveZoneLayoutAction(zoneId: string, layout: unknown) {
  return run(({ db, userId }) => gh.saveZoneLayout(db, userId, zoneId, layout), []);
}
export async function loadNotesAction() {
  return run(async ({ db, userId }) => {
    const rows = await db.select().from(t.quickNotes).where(eq(t.quickNotes.userId, userId));
    rows.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
    return rows.map((r) => ({ id: r.id, body: r.body, updatedAt: r.updatedAt.toISOString() }));
  }, []);
}
export async function saveNoteAction(id: string | null, body: string) {
  return run(async ({ db, userId }) => {
    const text = body.slice(0, 20000);
    if (id) {
      await db.update(t.quickNotes).set({ body: text, updatedAt: new Date() }).where(and(eq(t.quickNotes.id, id), eq(t.quickNotes.userId, userId)));
      return { id };
    }
    const [row] = await db.insert(t.quickNotes).values({ userId, body: text }).returning();
    return { id: row.id };
  }, []);
}
export async function deleteNoteAction(id: string) {
  return run(async ({ db, userId }) => {
    await db.delete(t.quickNotes).where(and(eq(t.quickNotes.id, id), eq(t.quickNotes.userId, userId)));
  }, []);
}
/** Reopening is always allowed. Resolving needs evidence: see resolveMistakeAction. */
export async function reopenMistakeAction(id: string) {
  return run(async ({ db, userId }) => {
    await db.update(t.mistakeRecords).set({ resolved: false, resolvedAt: null }).where(and(eq(t.mistakeRecords.id, id), eq(t.mistakeRecords.userId, userId)));
  }, ["/archive", "/progress"]);
}

/* ─────────────── Mistake journal ─────────────── */

const mistakeFromForm = (f: FormData) => ({
  topicId: str(f, "topicId"),
  question: str(f, "question"),
  studentAnswer: str(f, "studentAnswer"),
  correctAnswer: str(f, "correctAnswer"),
  explanation: str(f, "explanation"),
  category: str(f, "category"),
});
export async function addMistakeAction(f: FormData) {
  return run(async ({ db, userId }) => {
    await journal.addMistake(db, userId, mistakeFromForm(f));
  }, ["/archive", "/progress"]);
}
export async function updateMistakeAction(id: string, f: FormData) {
  return run(({ db, userId }) => journal.updateMistake(db, userId, id, mistakeFromForm(f)), ["/archive"]);
}
export async function deleteMistakeAction(id: string) {
  return run(({ db, userId }) => journal.deleteMistake(db, userId, id), ["/archive", "/progress"]);
}
export async function reviewMistakeAction(id: string, outcome: "clear" | "unsure") {
  return run(({ db, userId }) => journal.reviewMistake(db, userId, id, outcome), ["/archive", "/progress"]);
}
export async function resolveMistakeAction(id: string, difficulty: 1 | 2 | 3) {
  return run(({ db, userId }) => journal.resolveMistake(db, userId, id, { difficulty }), ["/archive", "/progress", "/greenhouse"]);
}

/* ─────────────── Practice exams ─────────────── */

const practiceFromForm = (f: FormData) => ({
  courseId: str(f, "courseId"),
  name: str(f, "name"),
  takenOn: str(f, "takenOn"),
  totalMarks: Number(str(f, "totalMarks")),
  marks: Number(str(f, "marks")),
  difficulty: Number(str(f, "difficulty") || 2),
  durationMin: numOrNull(str(f, "durationMin")),
  topicIds: f.getAll("topicIds").map(String).filter(Boolean),
  notes: str(f, "notes"),
});
export async function addPracticeExamAction(f: FormData) {
  return run(async ({ db, userId }) => {
    await journal.addPracticeExam(db, userId, practiceFromForm(f));
  }, ["/practice", "/progress"]);
}
export async function updatePracticeExamAction(id: string, f: FormData) {
  return run(({ db, userId }) => journal.updatePracticeExam(db, userId, id, practiceFromForm(f)), ["/practice", "/progress"]);
}
export async function deletePracticeExamAction(id: string) {
  return run(({ db, userId }) => journal.deletePracticeExam(db, userId, id), ["/practice", "/progress"]);
}

/* ─────────────── Conservatory discoveries (no currency) ─────────────── */

export async function plantDiscoveryAction(slug: string, zoneId: string) {
  return run(async ({ db, userId }) => {
    const { plantDiscovery } = await import("@/server/discoveries");
    await plantDiscovery(db, userId, slug, zoneId);
  }, ["/greenhouse", "/"]);
}
