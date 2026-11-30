import { and, asc, eq, gte, inArray, isNull } from "drizzle-orm";
import type { Db } from "@/db/client";
import * as t from "@/db/schema";
import { daysBetween, isoDayInTz } from "@/domain/dates";
import { readiness, type Readiness } from "@/domain/readiness";
import { practicePct } from "@/domain/review";

const DAY = 86_400_000;

export interface CourseReadiness {
  courseId: string;
  code: string;
  title: string;
  exam: { title: string; date: string | null; days: number | null } | null;
  topics: number;
  encountered: number;
  tested: number;
  mastered: number;
  reviewsDue: number;
  openMistakes: number;
  readiness: Readiness;
  next: { label: string; href: string } | null;
}

/** Per-course exam readiness plus plain-language proof of progress, all from stored records. */
export async function readinessOverview(db: Db, userId: string, now = new Date()) {
  const [profile] = await db.select().from(t.profiles).where(eq(t.profiles.id, userId));
  const tz = profile?.timezone ?? "America/Montreal";
  const today = isoDayInTz(now, tz);
  const weekAgo = new Date(now.getTime() - 7 * DAY);
  const courses = await db.select().from(t.courses).where(and(eq(t.courses.userId, userId), isNull(t.courses.archivedAt))).orderBy(asc(t.courses.code));
  if (!courses.length) return { courses: [] as CourseReadiness[], proof: [] as string[], totals: null };
  const courseIds = courses.map((c) => c.id);

  const [topics, coverage, mastery, reviews, mistakes, practice, exams, attemptsWeek, sessionsWeek, lastAttempts] = await Promise.all([
    db
      .select({ id: t.syllabusTopics.id, courseId: t.syllabusTopics.courseId, code: t.syllabusTopics.code, title: t.syllabusTopics.title, position: t.syllabusTopics.position })
      .from(t.syllabusTopics)
      .where(and(eq(t.syllabusTopics.userId, userId), eq(t.syllabusTopics.level, "topic"), eq(t.syllabusTopics.examinable, true), eq(t.syllabusTopics.status, "confirmed")))
      .orderBy(asc(t.syllabusTopics.position)),
    db.select().from(t.topicCoverage).where(eq(t.topicCoverage.userId, userId)),
    db.select().from(t.topicMastery).where(eq(t.topicMastery.userId, userId)),
    db.select().from(t.reviewSchedules).where(eq(t.reviewSchedules.userId, userId)),
    db.select({ topicId: t.mistakeRecords.topicId, resolved: t.mistakeRecords.resolved, resolvedAt: t.mistakeRecords.resolvedAt }).from(t.mistakeRecords).where(eq(t.mistakeRecords.userId, userId)),
    db.select().from(t.practiceExams).where(eq(t.practiceExams.userId, userId)).orderBy(asc(t.practiceExams.takenOn), asc(t.practiceExams.createdAt)),
    db.select().from(t.assessments).where(and(eq(t.assessments.userId, userId), inArray(t.assessments.courseId, courseIds), inArray(t.assessments.kind, ["final", "midterm"]))),
    db.select().from(t.questionAttempts).where(and(eq(t.questionAttempts.userId, userId), gte(t.questionAttempts.attemptedAt, weekAgo))),
    db.select().from(t.studySessions).where(and(eq(t.studySessions.userId, userId), eq(t.studySessions.status, "completed"), gte(t.studySessions.startedAt, weekAgo))),
    db.select({ topicId: t.topicMastery.topicId, at: t.topicMastery.lastEvidenceAt }).from(t.topicMastery).where(eq(t.topicMastery.userId, userId)),
  ]);
  const cov = new Map(coverage.map((c) => [c.topicId, c]));
  const mBy = new Map(mastery.map((m) => [m.topicId, m]));
  const due = new Set(reviews.filter((r) => r.dueOn <= today).map((r) => r.topicId));
  const topicCourse = new Map(topics.map((x) => [x.id, x.courseId]));
  const lastAt = new Map(lastAttempts.filter((x) => x.at).map((x) => [x.topicId, x.at!]));

  const rows: CourseReadiness[] = courses.map((c) => {
    const ts = topics.filter((x) => x.courseId === c.id);
    const state = (id: string) => cov.get(id)?.state ?? "not_started";
    const band = (id: string) => mBy.get(id)?.band ?? "not_enough_evidence";
    const encountered = ts.filter((x) => state(x.id) !== "not_started").length;
    const tested = ts.filter((x) => ["independently_tested", "completed"].includes(state(x.id))).length;
    const mastered = ts.filter((x) => ["proficient", "secure"].includes(band(x.id))).length;
    const assessed = ts.filter((x) => band(x.id) !== "not_enough_evidence").length;
    const reviewsDue = ts.filter((x) => due.has(x.id)).length;
    const openMistakes = mistakes.filter((m) => !m.resolved && topicCourse.get(m.topicId) === c.id).length;
    const latest = ts.map((x) => lastAt.get(x.id)?.getTime() ?? 0).reduce((a, b) => Math.max(a, b), 0);
    const px = practice.filter((p) => p.courseId === c.id);
    const latestPracticePct = px.length ? practicePct(px.at(-1)!.marks, px.at(-1)!.totalMarks) : null;
    const upcoming = exams
      .filter((a) => a.courseId === c.id && (!a.dueAt || a.dueAt.getTime() >= now.getTime() - DAY))
      .sort((a, b) => (a.dueAt?.getTime() ?? Infinity) - (b.dueAt?.getTime() ?? Infinity))[0];
    // Next step: a due review first, then the first tested-but-weak topic, then the first topic not started.
    const pick =
      ts.find((x) => due.has(x.id)) ??
      ts.find((x) => ["emerging", "developing"].includes(band(x.id))) ??
      ts.find((x) => state(x.id) === "not_started");
    const label = (x: (typeof ts)[number]) => `${x.code ? `${x.code} ` : ""}${x.title}`;
    return {
      courseId: c.id,
      code: c.code,
      title: c.title,
      exam: upcoming
        ? {
            title: upcoming.title,
            date: upcoming.dueAt && upcoming.dateStatus !== "tba" ? upcoming.dueAt.toLocaleDateString("en-CA", { month: "long", day: "numeric", timeZone: tz }) : null,
            days: upcoming.dueAt && upcoming.dateStatus !== "tba" ? Math.max(0, daysBetween(today, isoDayInTz(upcoming.dueAt,tz))) : null,
          }
        : null,
      topics: ts.length,
      encountered,
      tested,
      mastered,
      reviewsDue,
      openMistakes,
      readiness: readiness({ topics: ts.length, encountered, tested, mastered, assessed, reviewsDue, openMistakes, lastEvidenceDays: latest ? Math.floor((now.getTime() - latest) / DAY) : null, latestPracticePct }),
      next: pick
        ? { label: `${due.has(pick.id) ? "Review" : state(pick.id) === "not_started" ? "Start" : "Practise"} ${label(pick)}`, href: `/focus?topic=${pick.id}` }
        : null,
    };
  });

  // Proof of progress: only statements the records support.
  const proof: string[] = [];
  const indepWeek = attemptsWeek.filter((a) => a.correct && a.hintLevel === "none");
  const testedThisWeek = coverage.filter((c) => ["independently_tested", "completed"].includes(c.state) && c.updatedAt >= weekAgo && topicCourse.has(c.topicId)).length;
  const masteredNow = rows.reduce((s, r) => s + r.mastered, 0);
  const testedNow = rows.reduce((s, r) => s + r.tested, 0);
  const required = rows.reduce((s, r) => s + r.topics, 0);
  if (testedThisWeek) proof.push(`${testedThisWeek} topic${testedThisWeek === 1 ? "" : "s"} reached “Independently tested” this week.`);
  if (indepWeek.length) {
    const distinct = new Set(indepWeek.map((a) => a.topicId)).size;
    proof.push(`${indepWeek.length} problem${indepWeek.length === 1 ? "" : "s"} solved on your own this week, across ${distinct} topic${distinct === 1 ? "" : "s"}.`);
  }
  if (sessionsWeek.length) {
    const mins = sessionsWeek.reduce((s, x) => s + x.focusedMinutes, 0);
    proof.push(`${sessionsWeek.length} focus session${sessionsWeek.length === 1 ? "" : "s"} completed this week (${mins} focused minutes).`);
  }
  for (const c of courses) {
    const ps = practice.filter((p) => p.courseId === c.id).map((p) => practicePct(p.marks, p.totalMarks)).filter((v): v is number => v != null);
    if (ps.length >= 2 && ps.at(-1)! > ps[0]) proof.push(`Your ${c.code} practice exam scores went from ${ps[0]}% to ${ps.at(-1)}%.`);
  }
  const resolvedWeek = mistakes.filter((m) => m.resolved && m.resolvedAt && m.resolvedAt >= weekAgo).length;
  if (resolvedWeek) proof.push(`${resolvedWeek} mistake${resolvedWeek === 1 ? "" : "s"} resolved with a new, independent answer this week.`);
  if (testedNow) proof.push(`You've independently tested ${testedNow} of ${required} required topics${masteredNow ? `, and mastered ${masteredNow}` : ""}.`);

  return { courses: rows, proof, totals: { required, tested: testedNow, mastered: masteredNow, encountered: rows.reduce((s, r) => s + r.encountered, 0), reviewsDue: rows.reduce((s, r) => s + r.reviewsDue, 0) } };
}
