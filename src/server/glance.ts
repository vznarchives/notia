import { and, asc, desc, eq, gte, inArray, isNull } from "drizzle-orm";
import type { Db } from "@/db/create";
import * as t from "@/db/schema";
import { addDays, isoDayInTz } from "@/domain/dates";
import { READINESS_LABEL } from "@/domain/readiness";
import { practicePct } from "@/domain/review";
import { courseGrades } from "./grades";
import { readinessOverview } from "./readiness";

const DAY = 86_400_000;

export interface GlanceCourse {
  id: string;
  code: string;
  title: string;
  color: string;
  graded: number | null;
  secured: number;
  max: number;
  projected: number | null;
  target: number;
  exam: { title: string; date: string | null; days: number | null } | null;
}

export interface GlanceActivity {
  id: string;
  kind: "session" | "mistake" | "resolved" | "grade" | "growth" | "practice";
  title: string;
  detail: string;
  at: string;
  /** "now", "12m", "2h", "3d" */
  ago: string;
}

/** Everything the study bento on the Dashboard shows. Saved records only; nothing is estimated or simulated. */
export interface Glance {
  name: string;
  timezone: string;
  goal: number;
  daily: { day: string; minutes: number }[];
  today: { minutes: number; sessions: number };
  week: { minutes: number };
  weeks: { start: string; minutes: number }[];
  byCourse: { code: string; minutes: number }[];
  courses: GlanceCourse[];
  attempts: { id: string; correct: boolean; hint: string; difficulty: number; topic: string; topicId: string; course: string; question: string | null; at: string }[];
  activity: GlanceActivity[];
  nextExam: {
    course: string;
    title: string;
    date: string | null;
    days: number | null;
    readiness: string;
    why: string[];
    tested: number;
    mastered: number;
    topics: number;
    reviewsDue: number;
    next: { label: string; href: string } | null;
  } | null;
  proof: string[];
}

export async function studyGlance(db: Db, userId: string, now = new Date()): Promise<Glance> {
  const [profile] = await db.select().from(t.profiles).where(eq(t.profiles.id, userId));
  const tz = profile?.timezone ?? "America/Montreal";
  const today = isoDayInTz(now, tz);
  const since182 = new Date(now.getTime() - 182 * DAY);
  const courses = await db.select().from(t.courses).where(and(eq(t.courses.userId, userId), isNull(t.courses.archivedAt))).orderBy(asc(t.courses.code));
  const courseIds = courses.map((c) => c.id);
  const codeOf = new Map(courses.map((c) => [c.id, c.code]));

  const [sessions, attemptRows, mistakes, results, growth, practice, overview, grades] = await Promise.all([
    db.select().from(t.studySessions).where(and(eq(t.studySessions.userId, userId), eq(t.studySessions.status, "completed"), gte(t.studySessions.startedAt, since182))),
    db
      .select({ a: t.questionAttempts, title: t.syllabusTopics.title, code: t.syllabusTopics.code, courseId: t.syllabusTopics.courseId, question: t.practiceQuestions.prompt })
      .from(t.questionAttempts)
      .innerJoin(t.syllabusTopics, eq(t.questionAttempts.topicId, t.syllabusTopics.id))
      .leftJoin(t.practiceQuestions, and(eq(t.questionAttempts.questionId,t.practiceQuestions.id),eq(t.practiceQuestions.userId,userId)))
      .where(eq(t.questionAttempts.userId, userId))
      .orderBy(desc(t.questionAttempts.attemptedAt))
      .limit(42),
    db
      .select({ m: t.mistakeRecords, title: t.syllabusTopics.title, courseId: t.syllabusTopics.courseId })
      .from(t.mistakeRecords)
      .innerJoin(t.syllabusTopics, eq(t.mistakeRecords.topicId, t.syllabusTopics.id))
      .where(eq(t.mistakeRecords.userId, userId))
      .orderBy(desc(t.mistakeRecords.createdAt))
      .limit(12),
    courseIds.length
      ? db
          .select({ r: t.assessmentResults, title: t.assessments.title, courseId: t.assessments.courseId, max: t.assessments.maxPoints })
          .from(t.assessmentResults)
          .innerJoin(t.assessments, eq(t.assessmentResults.assessmentId, t.assessments.id))
          .where(and(inArray(t.assessments.courseId, courseIds), eq(t.assessmentResults.status, "graded")))
          .orderBy(desc(t.assessmentResults.recordedAt))
          .limit(12)
      : Promise.resolve([]),
    db.select().from(t.plantGrowthEvents).where(eq(t.plantGrowthEvents.userId, userId)).orderBy(desc(t.plantGrowthEvents.createdAt)).limit(12),
    db.select().from(t.practiceExams).where(eq(t.practiceExams.userId, userId)).orderBy(desc(t.practiceExams.createdAt)).limit(12),
    readinessOverview(db, userId, now),
    Promise.all(courses.map((c) => courseGrades(db, userId, c.id))),
  ]);

  const dayOf = (d: Date) => isoDayInTz(d, tz);
  const minutesOn = new Map<string, number>();
  for (const s of sessions) {
    const d = dayOf(s.endedAt ?? s.startedAt);
    minutesOn.set(d, (minutesOn.get(d) ?? 0) + s.focusedMinutes);
  }
  const daily = Array.from({ length: 30 }, (_, i) => {
    const day = addDays(today, i - 29);
    return { day, minutes: minutesOn.get(day) ?? 0 };
  });
  const weekStart = addDays(today, -6);
  const weeks = Array.from({ length: 26 }, (_, i) => {
    const start = addDays(today, (i - 25) * 7 - 6);
    let minutes = 0;
    for (let k = 0; k < 7; k++) minutes += minutesOn.get(addDays(start, k)) ?? 0;
    return { start, minutes };
  });
  const since28 = addDays(today, -27);
  const byCourse = courses.map((c) => ({
    code: c.code,
    minutes: sessions.filter((s) => s.courseId === c.id && dayOf(s.endedAt ?? s.startedAt) >= since28).reduce((n, s) => n + s.focusedMinutes, 0),
  }));
  const todays = sessions.filter((s) => dayOf(s.endedAt ?? s.startedAt) === today);

  const glanceCourses: GlanceCourse[] = courses.map((c, i) => {
    const g = grades[i];
    const r = overview.courses.find((x) => x.courseId === c.id);
    return {
      id: c.id,
      code: c.code,
      title: c.title,
      color: c.color,
      graded: g.analysis.gradedToDate,
      secured: g.analysis.secured,
      max: g.analysis.maxPossible,
      projected: g.analysis.projected,
      target: g.target,
      exam: r?.exam ?? null,
    };
  });

  const activity: GlanceActivity[] = ([
    ...sessions.map((s) => ({ id: `s-${s.id}`, kind: "session" as const, title: "Focus session", detail: `${s.courseId ? `${codeOf.get(s.courseId) ?? ""} · ` : ""}${s.focusedMinutes} min`, at: (s.endedAt ?? s.startedAt).toISOString() })),
    ...mistakes.map(({ m, title, courseId }) => ({ id: `m-${m.id}`, kind: "mistake" as const, title: "Mistake recorded", detail: `${codeOf.get(courseId) ?? ""} · ${title}`, at: m.createdAt.toISOString() })),
    ...mistakes.filter(({ m }) => m.resolved && m.resolvedAt).map(({ m, title, courseId }) => ({ id: `r-${m.id}`, kind: "resolved" as const, title: "Mistake resolved", detail: `${codeOf.get(courseId) ?? ""} · ${title}`, at: m.resolvedAt!.toISOString() })),
    ...results.map(({ r, title, courseId, max }) => ({
      id: `g-${r.id}`,
      kind: "grade" as const,
      title: r.provenance === "user" ? `Grade entered: ${title}` : `Grade imported: ${title}`,
      detail: `${codeOf.get(courseId) ?? ""} · ${r.score ?? "—"} / ${r.maxPoints ?? max}${r.verified ? "" : " · please confirm"}`,
      at: r.recordedAt.toISOString(),
    })),
    ...growth.map((e) => ({ id: `p-${e.id}`, kind: "growth" as const, title: "Plant grew", detail: `+${e.points} · ${e.reason}`, at: e.createdAt.toISOString() })),
    ...practice.map((e) => ({ id: `x-${e.id}`, kind: "practice" as const, title: `Practice exam: ${e.name}`, detail: `${codeOf.get(e.courseId) ?? ""} · ${practicePct(e.marks, e.totalMarks) ?? "—"}%`, at: e.createdAt.toISOString() })),
  ] as Omit<GlanceActivity, "ago">[])
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 6)
    .map((x) => {
      const mins = Math.max(0, Math.round((now.getTime() - new Date(x.at).getTime()) / 60_000));
      return { ...x, ago: mins < 2 ? "now" : mins < 60 ? `${mins}m` : mins < 1440 ? `${Math.round(mins / 60)}h` : `${Math.round(mins / 1440)}d` };
    });

  const examCourse = overview.courses.filter((c) => c.exam?.days != null).sort((a, b) => a.exam!.days! - b.exam!.days!)[0] ?? overview.courses.find((c) => c.exam) ?? null;

  return {
    name: profile?.displayName ?? "Nadia",
    timezone: tz,
    goal: profile?.dailyStudyMinutes ?? 120,
    daily,
    today: { minutes: todays.reduce((n, s) => n + s.focusedMinutes, 0), sessions: todays.length },
    week: { minutes: daily.filter((d) => d.day >= weekStart).reduce((n, d) => n + d.minutes, 0) },
    weeks,
    byCourse,
    courses: glanceCourses,
    attempts: attemptRows.reverse().map(({ a, title, code, courseId, question }) => ({ topicId: a.topicId, course: codeOf.get(courseId) ?? "Course", question, id: a.id, correct: a.correct, hint: a.hintLevel, difficulty: a.difficulty, topic: `${code ? `${code} ` : ""}${title}`, at: a.attemptedAt.toISOString() })),
    activity,
    nextExam: examCourse?.exam
      ? {
          course: examCourse.code,
          title: examCourse.exam.title,
          date: examCourse.exam.date,
          days: examCourse.exam.days,
          readiness: READINESS_LABEL[examCourse.readiness.status],
          why: examCourse.readiness.why,
          tested: examCourse.tested,
          mastered: examCourse.mastered,
          topics: examCourse.topics,
          reviewsDue: examCourse.reviewsDue,
          next: examCourse.next,
        }
      : null,
    proof: overview.proof,
  };
}
