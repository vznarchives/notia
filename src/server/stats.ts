import { assessmentCompletionMarks } from "./assessment-completion";
import { and, asc, eq, gte, inArray, isNull } from "drizzle-orm";
import type { Db } from "@/db/create";
import * as t from "@/db/schema";
import { addDays, daysBetween, isoDayInTz, startOfWeekIso } from "@/domain/dates";
import { bandRank, BAND_LABEL, BAND_ORDER, type MasteryBand } from "@/domain/mastery";
import { courseGrades } from "./grades";
import { tokenBalance } from "./greenhouse";
import { careBalances, xpTotal } from "./ledger";
import { startOfTodayUtc } from "./dashboard";

/**
 * Everything the stats bento shows. Computed from saved records only:
 * sessions, attempts, coverage, mastery, grades and the reward ledgers.
 */
export interface StudyStats {
  courses: { code: string; color: string }[];
  /** focused minutes per course per week, oldest first (26 weeks) */
  weeks: { start: string; label: string; byCourse: number[] }[];
  coverage: { code: string; covered: number; total: number }[];
  xp: { total: number; today: number; week: number };
  tokens: number;
  care: { water: number; light: number; nutrients: number };
  today: { minutes: number; goal: number; sessions: number };
  deadlines: { title: string; course: string; when: string; days: number; kind: string }[];
  targets: { code: string; secured: number; projected: number | null; target: number; gradedToDate: number | null }[];
  attempts: { labels: string[]; solved: number[]; notYet: number[]; independent: number[] };
  mastery: {
    bands: { key: MasteryBand; label: string; count: number }[];
    perCourse: { code: string; strong: number; evidenced: number; total: number; trend: number[] }[];
  };
  week: { days: string[]; minutes: number[]; todayIndex: number };
}

const WEEKS = 26;

export async function studyStats(db: Db, userId: string, now = new Date()): Promise<StudyStats> {
  const [profile] = await db.select().from(t.profiles).where(eq(t.profiles.id, userId));
  const tz = profile?.timezone ?? "America/Montreal";
  const today = isoDayInTz(now, tz);
  const completedIds=new Set((await assessmentCompletionMarks(db,userId)).map(m=>m.assessmentId));
  const thisWeek = startOfWeekIso(today);
  const firstWeek = addDays(thisWeek, -7 * (WEEKS - 1));
  const since = new Date(`${firstWeek}T00:00:00Z`);

  const courses = await db.select().from(t.courses).where(and(eq(t.courses.userId, userId), isNull(t.courses.archivedAt))).orderBy(asc(t.courses.code));
  const cIndex = new Map(courses.map((c, i) => [c.id, i]));
  const [sessions, attempts, topics] = await Promise.all([
    db
      .select()
      .from(t.studySessions)
      .where(and(eq(t.studySessions.userId, userId), eq(t.studySessions.status, "completed"), gte(t.studySessions.endedAt, since))),
    db.select().from(t.questionAttempts).where(and(eq(t.questionAttempts.userId, userId), gte(t.questionAttempts.attemptedAt, since))),
    db
      .select({ id: t.syllabusTopics.id, courseId: t.syllabusTopics.courseId })
      .from(t.syllabusTopics)
      .where(and(eq(t.syllabusTopics.userId, userId), eq(t.syllabusTopics.level, "topic"))),
  ]);
  const topicIds = topics.map((x) => x.id);
  const [coverage, mastery] = topicIds.length
    ? await Promise.all([
        db.select().from(t.topicCoverage).where(inArray(t.topicCoverage.topicId, topicIds)),
        db.select().from(t.topicMastery).where(inArray(t.topicMastery.topicId, topicIds)),
      ])
    : [[], []];
  const topicCourse = new Map(topics.map((x) => [x.id, x.courseId]));

  // Weekly focused minutes per course
  const weeks = Array.from({ length: WEEKS }, (_, i) => {
    const start = addDays(firstWeek, i * 7);
    return { start, label: new Date(`${start}T12:00:00Z`).toLocaleDateString("en-CA", { month: "short", day: "numeric", timeZone: "UTC" }), byCourse: courses.map(() => 0) };
  });
  const weekIdx = (d: Date) => Math.floor(daysBetween(firstWeek, isoDayInTz(d, tz)) / 7);
  for (const s of sessions) {
    if (!s.endedAt) continue;
    const w = weekIdx(s.endedAt);
    const c = s.courseId ? cIndex.get(s.courseId) : undefined;
    if (w >= 0 && w < WEEKS && c != null) weeks[w].byCourse[c] += s.focusedMinutes;
  }

  // This week, per weekday
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const weekMinutes = days.map(() => 0);
  for (const s of sessions) {
    if (!s.endedAt) continue;
    const d = daysBetween(thisWeek, isoDayInTz(s.endedAt, tz));
    if (d >= 0 && d < 7) weekMinutes[d] += s.focusedMinutes;
  }
  const todayIndex = daysBetween(thisWeek, today);

  // Attempts: last 6 weeks
  const A = 6;
  const aStart = WEEKS - A;
  const solved = Array(A).fill(0);
  const notYet = Array(A).fill(0);
  const independent = Array(A).fill(0);
  const trend = courses.map(() => Array(7).fill(0));
  for (const a of attempts) {
    const w = weekIdx(a.attemptedAt);
    if (w >= aStart && w < WEEKS) {
      if (a.correct) solved[w - aStart]++;
      else notYet[w - aStart]++;
      if (a.correct && a.hintLevel === "none") independent[w - aStart]++;
    }
    const c = cIndex.get(topicCourse.get(a.topicId) ?? "");
    const tw = w - (WEEKS - 7);
    if (c != null && tw >= 0 && tw < 7) trend[c][tw]++;
  }

  const mBand = new Map(mastery.map((m) => [m.topicId, m.band as MasteryBand]));
  const covState = new Map(coverage.map((c) => [c.topicId, c.state]));
  const bands = BAND_ORDER.map((key) => ({ key, label: BAND_LABEL[key], count: topics.filter((x) => (mBand.get(x.id) ?? "not_enough_evidence") === key).length }));

  const targets: StudyStats["targets"] = [];
  const deadlines: StudyStats["deadlines"] = [];
  for (const c of courses) {
    const g = await courseGrades(db, userId, c.id);
    targets.push({ code: c.code, secured: g.analysis.secured, projected: g.analysis.projected, target: g.target, gradedToDate: g.analysis.gradedToDate });
    for (const a of g.model.assessments) {
      if (!a.dueAt || a.dueAt.getTime() < now.getTime() || g.model.resultBy.has(a.id) || completedIds.has(a.id)) continue;
      const days = daysBetween(today, isoDayInTz(a.dueAt, tz));
      if (days <= 30) deadlines.push({ title: a.title, course: c.code, when: a.dueAt.toLocaleDateString("en-CA", { month: "short", day: "numeric", timeZone: tz }), days, kind: a.kind });
    }
  }
  deadlines.sort((a, b) => a.days - b.days);

  const since0 = startOfTodayUtc(now, tz);
  const todaySessions = sessions.filter((s) => s.endedAt && s.endedAt >= since0);
  const weekStartDate = new Date(`${thisWeek}T00:00:00Z`);

  return {
    courses: courses.map((c) => ({ code: c.code, color: c.color })),
    weeks,
    coverage: courses.map((c) => {
      const mine = topics.filter((x) => x.courseId === c.id);
      return { code: c.code, total: mine.length, covered: mine.filter((x) => ["practised", "independently_tested", "completed"].includes(covState.get(x.id) ?? "")).length };
    }),
    xp: { total: await xpTotal(db, userId), today: await xpTotal(db, userId, since0), week: await xpTotal(db, userId, weekStartDate) },
    tokens: await tokenBalance(db, userId),
    care: await careBalances(db, userId),
    today: { minutes: todaySessions.reduce((a, s) => a + s.focusedMinutes, 0), goal: profile?.dailyStudyMinutes ?? 120, sessions: todaySessions.length },
    deadlines: deadlines.slice(0, 4),
    targets,
    attempts: {
      labels: Array.from({ length: A }, (_, i) => weeks[aStart + i].label),
      solved,
      notYet,
      independent,
    },
    mastery: {
      bands,
      perCourse: courses.map((c, i) => {
        const mine = topics.filter((x) => x.courseId === c.id);
        return {
          code: c.code,
          total: mine.length,
          evidenced: mine.filter((x) => (mBand.get(x.id) ?? "not_enough_evidence") !== "not_enough_evidence").length,
          strong: mine.filter((x) => bandRank(mBand.get(x.id) ?? "not_enough_evidence") >= bandRank("proficient")).length,
          trend: trend[i],
        };
      }),
    },
    week: { days, minutes: weekMinutes, todayIndex },
  };
}
