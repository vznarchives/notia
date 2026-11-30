import { assessmentCompletionMarks } from "./assessment-completion";
import { and, asc, eq, gte, isNull, lte, sql } from "drizzle-orm";
import type { Db } from "@/db/create";
import * as t from "@/db/schema";
import { isoDayInTz } from "@/domain/dates";
import { progressToNextStage, STAGES, type PlantArt } from "@/domain/greenhouse";
import { XP_RULES } from "@/domain/rewards";
import { courseGrades } from "./grades";
import { buildTodayPlan } from "./planner";
import { tokenBalance } from "./greenhouse";
import { careBalances, xpTotal } from "./ledger";
import { daysBetween } from "@/domain/dates";

export function estimateXp(durationMin: number) {
  // A rough, labelled estimate: session XP + a few medium independent answers.
  const session = Math.min(XP_RULES.sessionXpCap, Math.floor(durationMin / 5));
  const attempts = Math.round((durationMin / 8) * XP_RULES.correctBase[2] * 0.6);
  return session + attempts;
}

export function startOfTodayUtc(now: Date, tz: string) {
  const iso = isoDayInTz(now, tz);
  const probe = new Date(`${iso}T12:00:00Z`);
  const local = new Date(probe.toLocaleString("en-US", { timeZone: tz }));
  const offsetMs = probe.getTime() - local.getTime();
  return new Date(Date.parse(`${iso}T00:00:00Z`) + offsetMs);
}

export async function plantsByCourse(db: Db, userId: string) {
  const rows = await db
    .select({ plant: t.ownedPlants, species: t.plantSpecies, zone: t.greenhouseZones })
    .from(t.ownedPlants)
    .innerJoin(t.plantSpecies, eq(t.ownedPlants.speciesId, t.plantSpecies.id))
    .innerJoin(t.greenhouseZones, eq(t.ownedPlants.zoneId, t.greenhouseZones.id))
    .where(eq(t.ownedPlants.userId, userId))
    .orderBy(asc(t.greenhouseZones.position), asc(t.ownedPlants.acquiredAt));
  return rows.map((r) => ({
    id: r.plant.id,
    courseId: r.zone.courseId,
    zoneId: r.zone.id,
    zoneName: r.zone.name,
    isActive: r.plant.isActive,
    nickname: r.plant.nickname,
    name: r.species.scientificName,
    commonName: r.species.commonName,
    art: r.species.art as PlantArt,
    stage: r.plant.stage,
    stageName: STAGES[r.plant.stage],
    points: r.plant.growthPoints,
    progress: progressToNextStage(r.plant.growthPoints),
    acquiredVia: r.plant.acquiredVia,
    slug: r.species.slug,
  }));
}

export async function dashboardData(db: Db, userId: string, now = new Date()) {
  const [profile] = await db.select().from(t.profiles).where(eq(t.profiles.id, userId));
  const tz = profile.timezone;
  const courses = await db.select().from(t.courses).where(and(eq(t.courses.userId, userId), isNull(t.courses.archivedAt))).orderBy(asc(t.courses.code));
  if (!courses.length) return { profile, courses, empty: true as const };

  const tasks = await buildTodayPlan(db, userId, now);
  const plants = await plantsByCourse(db, userId);
  const activePlant = (courseId: string | null) => plants.find((p) => p.courseId === courseId && p.isActive) ?? null;
  const topicIds = tasks.map((x) => x.topicId).filter((x): x is string => !!x);
  const mastery = topicIds.length ? await db.select().from(t.topicMastery).where(and(eq(t.topicMastery.userId, userId))) : [];
  const mBy = new Map(mastery.map((m) => [m.topicId, m]));
  const courseBy = new Map(courses.map((c) => [c.id, c]));

  const missions = tasks.map((task) => ({
    ...task,
    course: task.courseId ? { code: courseBy.get(task.courseId)?.code ?? "", color: courseBy.get(task.courseId)?.color ?? "sage" } : null,
    mastery: task.topicId ? { band: mBy.get(task.topicId)?.band ?? "not_enough_evidence", score: mBy.get(task.topicId)?.score ?? null } : null,
    xpEstimate: estimateXp(task.durationMin),
    plant: activePlant(task.courseId),
  }));

  // Today's real progress (from saved data only)
  const since = startOfTodayUtc(now, tz);
  const [sessionAgg] = await db
    .select({ minutes: sql<number>`coalesce(sum(${t.studySessions.focusedMinutes}),0)::int`, n: sql<number>`count(*)::int` })
    .from(t.studySessions)
    .where(and(eq(t.studySessions.userId, userId), eq(t.studySessions.status, "completed"), gte(t.studySessions.endedAt, since)));
  const [attemptAgg] = await db
    .select({
      n: sql<number>`count(*)::int`,
      independent: sql<number>`count(*) filter (where ${t.questionAttempts.correct} and ${t.questionAttempts.hintLevel} = 'none')::int`,
    })
    .from(t.questionAttempts)
    .where(and(eq(t.questionAttempts.userId, userId), gte(t.questionAttempts.attemptedAt, since)));
  const [growthAgg] = await db
    .select({ pts: sql<number>`coalesce(sum(${t.plantGrowthEvents.points}),0)::int` })
    .from(t.plantGrowthEvents)
    .where(and(eq(t.plantGrowthEvents.userId, userId), gte(t.plantGrowthEvents.createdAt, since)));
  const today = isoDayInTz(now, tz);
  const completedIds=new Set((await assessmentCompletionMarks(db,userId)).map(m=>m.assessmentId));

  const exams: { course: string; title: string; days: number | null }[] = [];
  const snapshot = [];
  for (const c of courses) {
    const g = await courseGrades(db, userId, c.id);
    const next = g.model.assessments.find((a) => a.dueAt && a.dueAt.getTime() >= now.getTime() && !g.model.resultBy.has(a.id) && !completedIds.has(a.id));
    const tbaExam = g.model.assessments.find((a) => !a.dueAt && (a.kind === "final" || a.kind === "midterm") && !g.model.resultBy.has(a.id) && !completedIds.has(a.id));
    for (const a of g.model.assessments) {
      if ((a.kind !== "final" && a.kind !== "midterm") || g.model.resultBy.has(a.id) || completedIds.has(a.id)) continue;
      if (a.dueAt && a.dueAt.getTime() < now.getTime()) continue;
      exams.push({ course: c.code, title: a.title, days: a.dueAt ? daysBetween(today, isoDayInTz(a.dueAt, tz)) : null });
    }
    snapshot.push({
      id: c.id,
      code: c.code,
      title: c.title,
      color: c.color,
      gradedToDate: g.analysis.gradedToDate,
      projected: g.analysis.projected,
      secured: g.analysis.secured,
      next: next ? { title: next.title, dueAt: next.dueAt } : null,
      tbaExam: tbaExam ? tbaExam.title : null,
      readiness: g.readiness,
      unverifiedImported: [...g.model.resultBy.values()].filter((r) => !r.verified).length,
      pastDueMissing: g.pastDueMissing.length,
    });
  }

  return {
    profile,
    courses,
    empty: false as const,
    today,
    missions,
    plants,
    snapshot,
    progress: {
      minutes: Number(sessionAgg?.minutes ?? 0),
      sessions: Number(sessionAgg?.n ?? 0),
      attempts: Number(attemptAgg?.n ?? 0),
      independent: Number(attemptAgg?.independent ?? 0),
      xpToday: await xpTotal(db, userId, since),
      growthToday: Number(growthAgg?.pts ?? 0),
      tasksDone: tasks.filter((x) => x.status === "done").length,
      tasksPlanned: tasks.length,
      dailyMinutes: profile.dailyStudyMinutes,
    },
    totals: { xp: await xpTotal(db, userId), tokens: await tokenBalance(db, userId) },
    care: await careBalances(db, userId),
    exams: exams.sort((a, b) => (a.days ?? 9999) - (b.days ?? 9999)),
    learning: await learningSummary(db, userId, today),
  };
}

/**
 * Coverage, mastery and reviews, counted separately (studying a topic is not mastering it).
 * Only "topic" rows count; chapters and lessons are containers.
 */
export async function learningSummary(db: Db, userId: string, today: string) {
  const [row] = await db
    .select({
      topics: sql<number>`count(*)::int`,
      covered: sql<number>`count(*) filter (where ${t.topicCoverage.state} in ('independently_tested','completed'))::int`,
      started: sql<number>`count(*) filter (where coalesce(${t.topicCoverage.state},'not_started') <> 'not_started')::int`,
      mastered: sql<number>`count(*) filter (where ${t.topicMastery.band} = 'secure')::int`,
      proficient: sql<number>`count(*) filter (where ${t.topicMastery.band} = 'proficient')::int`,
      assessed: sql<number>`count(*) filter (where ${t.topicMastery.band} is not null and ${t.topicMastery.band} <> 'not_enough_evidence')::int`,
    })
    .from(t.syllabusTopics)
    .leftJoin(t.topicCoverage, eq(t.topicCoverage.topicId, t.syllabusTopics.id))
    .leftJoin(t.topicMastery, eq(t.topicMastery.topicId, t.syllabusTopics.id))
    .where(and(eq(t.syllabusTopics.userId, userId), eq(t.syllabusTopics.level, "topic")));
  const [rev] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(t.reviewSchedules)
    .where(and(eq(t.reviewSchedules.userId, userId), lte(t.reviewSchedules.dueOn, today)));
  const [mis] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(t.mistakeRecords)
    .where(and(eq(t.mistakeRecords.userId, userId), eq(t.mistakeRecords.resolved, false)));
  return {
    topics: Number(row?.topics ?? 0),
    covered: Number(row?.covered ?? 0),
    started: Number(row?.started ?? 0),
    mastered: Number(row?.mastered ?? 0),
    proficient: Number(row?.proficient ?? 0),
    assessed: Number(row?.assessed ?? 0),
    reviewsDue: Number(rev?.n ?? 0),
    openMistakes: Number(mis?.n ?? 0),
  };
}
