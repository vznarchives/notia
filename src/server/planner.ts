import { assessmentCompletionMarks,setAssessmentCompletion } from "./assessment-completion";
import { and, asc, eq, gte, inArray, isNull, lt, ne } from "drizzle-orm";
import type { Db } from "@/db/create";
import * as t from "@/db/schema";
import { addDays, daysBetween, isoDayInTz } from "@/domain/dates";
import type { CoverageState, MasteryBand } from "@/domain/mastery";
import { buildRoadmap, generateDailyPlan, type PlannerExam, type PlannerTopic, fitToDay } from "@/domain/planner";

export function teachingWeek(term: { startsOn: string | null; readingWeekStart: string | null } | null, today: string): number | null {
  if (!term?.startsOn) return null;
  const d = daysBetween(term.startsOn, today);
  if (d < 0) return 0;
  let week = Math.floor(d / 7) + 1;
  if (term.readingWeekStart && today >= term.readingWeekStart) week -= 1;
  return week;
}

/** Everything the planner needs, loaded once. */
export async function loadPlannerContext(db: Db, userId: string, today: string) {
  const [courses, terms, topics, coverage, mastery, reviews, prereqs, assessments, results, aTopics, components, schemeRows] = await Promise.all([
    db.select().from(t.courses).where(and(eq(t.courses.userId, userId), isNull(t.courses.archivedAt))),
    db.select().from(t.academicTerms).where(eq(t.academicTerms.userId, userId)),
    db.select().from(t.syllabusTopics).where(and(eq(t.syllabusTopics.userId, userId), eq(t.syllabusTopics.level, "topic"))).orderBy(asc(t.syllabusTopics.position)),
    db.select().from(t.topicCoverage).where(eq(t.topicCoverage.userId, userId)),
    db.select().from(t.topicMastery).where(eq(t.topicMastery.userId, userId)),
    db.select().from(t.reviewSchedules).where(eq(t.reviewSchedules.userId, userId)),
    db.select().from(t.topicPrerequisites).where(eq(t.topicPrerequisites.userId, userId)),
    db.select().from(t.assessments).where(eq(t.assessments.userId, userId)),
    db.select().from(t.assessmentResults).where(eq(t.assessmentResults.userId, userId)),
    db.select().from(t.assessmentTopics).where(eq(t.assessmentTopics.userId, userId)),
    db.select().from(t.gradeComponents).where(eq(t.gradeComponents.userId, userId)),
    db.select({ id: t.gradingSchemes.id, courseId: t.gradingSchemes.courseId }).from(t.gradingSchemes).where(eq(t.gradingSchemes.userId, userId)),
  ]);
  const schemeCourse = new Map(schemeRows.map((s) => [s.id, s.courseId]));
  const courseById = new Map(courses.map((c) => [c.id, c]));
  const termById = new Map(terms.map((x) => [x.id, x]));
  const covBy = new Map(coverage.map((c) => [c.topicId, c.state as CoverageState]));
  const mBy = new Map(mastery.map((m) => [m.topicId, m]));
  const rBy = new Map(reviews.map((r) => [r.topicId, r.dueOn]));

  const plannerTopics: PlannerTopic[] = topics
    .filter((tp) => courseById.has(tp.courseId))
    .map((tp) => ({
      id: tp.id,
      courseId: tp.courseId,
      courseCode: courseById.get(tp.courseId)!.code,
      title: tp.title,
      code: tp.code,
      week: tp.week,
      position: tp.position,
      examinable: tp.examinable,
      coverage: covBy.get(tp.id) ?? "not_started",
      masteryScore: mBy.get(tp.id)?.score ?? null,
      masteryBand: (mBy.get(tp.id)?.band ?? "not_enough_evidence") as MasteryBand,
      reviewDueOn: rBy.get(tp.id) ?? null,
      prerequisiteIds: prereqs.filter((p) => p.topicId === tp.id).map((p) => p.prerequisiteTopicId),
    }));

  const completedIds=new Set((await assessmentCompletionMarks(db,userId)).map(m=>m.assessmentId));
  const resultBy = new Map(results.map((r) => [r.assessmentId, r]));
  const exams: PlannerExam[] = [];
  const deadlines: { id: string; courseId: string; courseCode: string; title: string; dueOn: string; hasResult: boolean }[] = [];
  for (const a of assessments) {
    const c = courseById.get(a.courseId);
    if (!c) continue;
    const term = c.termId ? termById.get(c.termId) : undefined;
    const due = a.dueAt ? isoDayInTz(a.dueAt) : null;
    if (a.kind === "midterm" || a.kind === "final") {
      if (due && due < today) continue;
      if (resultBy.get(a.id)?.status === "graded") continue;
      const weight = Math.max(0, ...components.filter((x) => x.categoryKey === a.categoryKey && schemeCourse.get(x.schemeId) === a.courseId).map((x) => x.weight));
      exams.push({
        id: a.id,
        courseId: a.courseId,
        courseCode: c.code,
        title: a.title,
        date: due,
        assumedDate: due ? null : (term?.examPeriodStart ?? null),
        weightPct: weight || 50,
        topicIds: aTopics.filter((x) => x.assessmentId === a.id).map((x) => x.topicId),
      });
    } else if (due) {
      deadlines.push({ id: a.id, courseId: a.courseId, courseCode: c.code, title: a.title, dueOn: due, hasResult: resultBy.has(a.id) || completedIds.has(a.id) });
    }
  }
  const currentWeekByCourse: Record<string, number | null> = {};
  for (const c of courses) currentWeekByCourse[c.id] = teachingWeek(c.termId ? (termById.get(c.termId) ?? null) : null, today);

  return { courses, plannerTopics, exams, deadlines, currentWeekByCourse, assessments, results };
}

/**
 * Today's plan: roll missed tasks forward (no penalty), then generate new
 * planner tasks once per day around anything Nadia pinned or added herself.
 */
export async function buildTodayPlan(db: Db, userId: string, now = new Date()) {
  const [profile] = await db.select().from(t.profiles).where(eq(t.profiles.id, userId));
  const tz = profile?.timezone ?? "America/Montreal";
  const today = isoDayInTz(now, tz);
  const dailyMinutes = profile?.dailyStudyMinutes ?? 120;

  // 1. Roll missed tasks forward
  const missed = await db
    .select()
    .from(t.studyTasks)
    .where(and(eq(t.studyTasks.userId, userId), eq(t.studyTasks.status, "planned"), lt(t.studyTasks.plannedFor, today)));
  for (const m of missed) {
    await db.update(t.studyTasks).set({ plannedFor: today, rescheduledCount: m.rescheduledCount + 1 }).where(eq(t.studyTasks.id, m.id));
  }

  // 1b. Keep today within the daily study time: overflow from carried-over planner tasks moves to tomorrow.
  const planned = await db
    .select()
    .from(t.studyTasks)
    .where(and(eq(t.studyTasks.userId, userId), eq(t.studyTasks.status, "planned"), eq(t.studyTasks.plannedFor, today)));
  const { move } = fitToDay(planned, dailyMinutes);
  const tomorrow = addDays(today, 1);
  for (const m of move) {
    await db.update(t.studyTasks).set({ plannedFor: tomorrow, rescheduledCount: m.rescheduledCount + 1 }).where(eq(t.studyTasks.id, m.id));
  }

  // 2. Generate once per day. The marker is set even when nothing was added (a day already full of
  //    carried-over work), so marking a task done or setting it aside never refills the freed time
  //    the same day: that time is planned again tomorrow. "Re-plan today" is the explicit way to refill.
  const todays = await db.select().from(t.studyTasks).where(and(eq(t.studyTasks.userId, userId), eq(t.studyTasks.plannedFor, today)));
  const generatedToday = profile?.planGeneratedOn === today || todays.some((x) => x.source === "planner" && x.originalDate === today);
  if (!generatedToday) {
    await generateInto(db, userId, today, dailyMinutes, todays);
  }
  if (profile && profile.planGeneratedOn !== today) await db.update(t.profiles).set({ planGeneratedOn: today }).where(eq(t.profiles.id, userId));

  // 3. Safeguard: one planned task per deadline. Later planner-made copies go; pinned and own tasks always stay.
  const deadlines = await db
    .select()
    .from(t.studyTasks)
    .where(and(eq(t.studyTasks.userId, userId), eq(t.studyTasks.status, "planned"), eq(t.studyTasks.kind, "deadline"), gte(t.studyTasks.plannedFor, today)))
    .orderBy(asc(t.studyTasks.plannedFor), asc(t.studyTasks.createdAt));
  const seen = new Set<string>();
  for (const d of deadlines) {
    if (!d.assessmentId) continue;
    if (!seen.has(d.assessmentId)) seen.add(d.assessmentId);
    else if (!d.pinned && d.source === "planner") await db.delete(t.studyTasks).where(eq(t.studyTasks.id, d.id));
  }

  return listTasksFor(db, userId, today);
}

async function generateInto(db: Db, userId: string, today: string, dailyMinutes: number, existing: (typeof t.studyTasks.$inferSelect)[]) {
  const ctx = await loadPlannerContext(db, userId, today);
  const open = existing.filter((x) => x.status !== "skipped");
  // Anything still planned from today onward counts as planned (tasks moved to later days included),
  // so the same topic or deadline is never planned twice.
  const ahead = await db
    .select({ topicId: t.studyTasks.topicId, assessmentId: t.studyTasks.assessmentId, kind: t.studyTasks.kind })
    .from(t.studyTasks)
    .where(and(eq(t.studyTasks.userId, userId), eq(t.studyTasks.status, "planned"), gte(t.studyTasks.plannedFor, today)));
  const plan = generateDailyPlan({
    today,
    dailyMinutes,
    currentWeekByCourse: ctx.currentWeekByCourse,
    topics: ctx.plannerTopics,
    exams: ctx.exams,
    deadlines: ctx.deadlines,
    alreadyPlannedTopicIds: [...open, ...ahead].map((x) => x.topicId).filter((x): x is string => !!x),
    alreadyPlannedAssessmentIds: [...open, ...ahead].filter((x) => x.kind === "deadline").map((x) => x.assessmentId).filter((x): x is string => !!x),
    alreadyPlannedMinutes: open.filter((x) => x.status === "planned").reduce((a, x) => a + x.durationMin, 0),
  });
  if (!plan.length) return; // the once-per-day marker lives on the profile (see buildTodayPlan)
  await db.insert(t.studyTasks).values(
    plan.map((p) => ({
      userId,
      courseId: p.courseId,
      topicId: p.topicId,
      assessmentId: p.assessmentId,
      kind: p.kind,
      title: p.title,
      reason: p.reasons.join(" · "),
      plannedFor: today,
      originalDate: today,
      durationMin: p.durationMin,
      priority: Math.round(p.priority * 1000) / 1000,
      source: "planner",
    })),
  );
}

export async function regenerateToday(db: Db, userId: string, now = new Date()) {
  const [profile] = await db.select().from(t.profiles).where(eq(t.profiles.id, userId));
  const today = isoDayInTz(now, profile?.timezone ?? "America/Montreal");
  await db
    .delete(t.studyTasks)
    .where(and(eq(t.studyTasks.userId, userId), eq(t.studyTasks.plannedFor, today), eq(t.studyTasks.source, "planner"), eq(t.studyTasks.status, "planned"), eq(t.studyTasks.pinned, false)));
  const remaining = await db.select().from(t.studyTasks).where(and(eq(t.studyTasks.userId, userId), eq(t.studyTasks.plannedFor, today)));
  await generateInto(db, userId, today, profile?.dailyStudyMinutes ?? 120, remaining);
  await db.update(t.profiles).set({ planGeneratedOn: today }).where(eq(t.profiles.id, userId));
  return listTasksFor(db, userId, today);
}

export async function listTasksFor(db: Db, userId: string, day: string) {
  const rows = await db.select().from(t.studyTasks).where(and(eq(t.studyTasks.userId, userId), eq(t.studyTasks.plannedFor, day)));
  return rows.sort((a, b) => {
    const s = (x: typeof a) => (x.status === "planned" ? 0 : x.status === "done" ? 1 : 2);
    return s(a) - s(b) || Number(b.pinned) - Number(a.pinned) || b.priority - a.priority;
  });
}

export async function upcomingTasks(db: Db, userId: string, fromDay: string, days = 7) {
  const rows = await db.select().from(t.studyTasks).where(and(eq(t.studyTasks.userId, userId), ne(t.studyTasks.status, "skipped")));
  const to = addDays(fromDay, days);
  return rows.filter((r) => r.plannedFor > fromDay && r.plannedFor <= to).sort((a, b) => a.plannedFor.localeCompare(b.plannedFor));
}

async function ownTask(db: Db, userId: string, taskId: string) {
  const [task] = await db.select().from(t.studyTasks).where(and(eq(t.studyTasks.id, taskId), eq(t.studyTasks.userId, userId)));
  if (!task) throw new Error("Task not found");
  return task;
}

/** Move a task to another day. Never penalised. */
export async function rescheduleTask(db: Db, userId: string, taskId: string, toDay: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(toDay)) throw new Error("Pick a date");
  const task = await ownTask(db, userId, taskId);
  await db
    .update(t.studyTasks)
    .set({ plannedFor: toDay, status: "planned", pinned: true, rescheduledCount: task.rescheduledCount + 1 })
    .where(eq(t.studyTasks.id, taskId));
}

export async function updateTask(db: Db, userId: string, taskId: string, patch: { title?: string; durationMin?: number; pinned?: boolean; status?: "planned" | "done" | "skipped" }) {
  const task=await ownTask(db, userId, taskId);
  const set: Partial<typeof t.studyTasks.$inferInsert> = {};
  if (patch.title != null) set.title = patch.title.slice(0, 200);
  if (patch.durationMin != null) set.durationMin = Math.max(5, Math.min(240, Math.round(patch.durationMin)));
  if (patch.pinned != null) set.pinned = patch.pinned;
  if (patch.status) {
    set.status = patch.status;
    set.completedAt = patch.status === "done" ? new Date() : null;
  }
  await db.transaction(async tx=>{
    await tx.update(t.studyTasks).set(set).where(and(eq(t.studyTasks.id,taskId),eq(t.studyTasks.userId,userId)));
    if(task.kind==="deadline" && task.assessmentId && (patch.status==="done" || (patch.status==="planned" && task.status==="done"))){
      const [assessment]=await tx.select().from(t.assessments).where(and(eq(t.assessments.id,task.assessmentId),eq(t.assessments.userId,userId)));
      if(assessment && ["quiz","assignment"].includes(assessment.kind))await setAssessmentCompletion(tx as unknown as Db,userId,task.assessmentId,patch.status==="done" ? "done" : null);
    }
  });
}

export async function addCustomTask(
  db: Db,
  userId: string,
  input: { title: string; day: string; durationMin: number; courseId?: string | null; topicId?: string | null },
) {
  if (!input.title.trim()) throw new Error("Give the task a name");
  if (input.courseId) {
    const [c] = await db.select().from(t.courses).where(and(eq(t.courses.id, input.courseId), eq(t.courses.userId, userId)));
    if (!c) throw new Error("Course not found");
  }
  const [row] = await db
    .insert(t.studyTasks)
    .values({
      userId,
      courseId: input.courseId ?? null,
      topicId: input.topicId ?? null,
      kind: "custom",
      title: input.title.trim().slice(0, 200),
      reason: "Added by you",
      plannedFor: input.day,
      originalDate: input.day,
      durationMin: Math.max(5, Math.min(240, Math.round(input.durationMin))),
      priority: 10,
      pinned: true,
      source: "user",
    })
    .returning();
  return row;
}

/* ─────────────────────────── Roadmaps ─────────────────────────── */

export async function generateRoadmap(db: Db, userId: string, assessmentId: string, now = new Date()) {
  const [profile] = await db.select().from(t.profiles).where(eq(t.profiles.id, userId));
  const today = isoDayInTz(now, profile?.timezone ?? "America/Montreal");
  const ctx = await loadPlannerContext(db, userId, today);
  const a = ctx.assessments.find((x) => x.id === assessmentId);
  if (!a) throw new Error("Exam not found");
  const course = ctx.courses.find((c) => c.id === a.courseId)!;
  const exam = ctx.exams.find((e) => e.id === assessmentId);
  if (!exam) throw new Error("This exam is already past or graded.");
  const topicIds = new Set(exam.topicIds);
  const topics = ctx.plannerTopics.filter((tp) => topicIds.has(tp.id));
  // Share daily study time across courses that still have exams ahead.
  const activeCourses = new Set(ctx.exams.map((e) => e.courseId)).size || 1;
  const perCourse = Math.round((profile?.dailyStudyMinutes ?? 120) / activeCourses);
  const r = buildRoadmap({
    today,
    exam: { title: a.title, courseCode: course.code, date: exam.date, assumedDate: exam.assumedDate },
    topics,
    minutesPerDayForCourse: perCourse,
  });
  if ("error" in r) throw new Error(r.error);
  const [row] = await db
    .insert(t.roadmaps)
    .values({
      userId,
      assessmentId,
      realistic: r.realistic,
      requiredMinutes: r.requiredMinutes,
      availableMinutes: r.availableMinutes,
      planningDate: r.planningDate,
      planningDateAssumed: r.planningDateAssumed,
      milestones: r.milestones,
      summary: r.summary,
    })
    .returning();
  return row;
}

export async function latestRoadmaps(db: Db, userId: string, assessmentIds: string[]) {
  if (!assessmentIds.length) return [];
  const rows = await db.select().from(t.roadmaps).where(and(eq(t.roadmaps.userId, userId), inArray(t.roadmaps.assessmentId, assessmentIds)));
  const latest = new Map<string, (typeof rows)[number]>();
  for (const r of rows) {
    const cur = latest.get(r.assessmentId);
    if (!cur || r.generatedAt > cur.generatedAt) latest.set(r.assessmentId, r);
  }
  return [...latest.values()];
}
