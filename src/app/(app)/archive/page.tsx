import { asc, desc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { isoDayInTz } from "@/domain/dates";
import { LearnTabs } from "@/components/learn-tabs";
import { PageTitle } from "@/components/page-title";
import { Journal } from "./journal";

export const metadata = { title: "Mistake journal" };

export default async function ArchivePage() {
  const user = await requireUser();
  const db = await getDb();
  const [rows, topics] = await Promise.all([
    db
      .select({ m: t.mistakeRecords, topic: t.syllabusTopics, course: t.courses, attempt: t.questionAttempts })
      .from(t.mistakeRecords)
      .innerJoin(t.syllabusTopics, eq(t.mistakeRecords.topicId, t.syllabusTopics.id))
      .innerJoin(t.courses, eq(t.syllabusTopics.courseId, t.courses.id))
      .leftJoin(t.questionAttempts, eq(t.mistakeRecords.attemptId, t.questionAttempts.id))
      .where(eq(t.mistakeRecords.userId, user.id))
      .orderBy(desc(t.mistakeRecords.createdAt)),
    db
      .select({ id: t.syllabusTopics.id, title: t.syllabusTopics.title, code: t.syllabusTopics.code, level: t.syllabusTopics.level, course: t.courses.code })
      .from(t.syllabusTopics)
      .innerJoin(t.courses, eq(t.syllabusTopics.courseId, t.courses.id))
      .where(eq(t.syllabusTopics.userId, user.id))
      .orderBy(asc(t.courses.code), asc(t.syllabusTopics.position)),
  ]);
  const today = isoDayInTz(new Date(), user.timezone ?? "America/Montreal");

  return (
    <div>
      <PageTitle eyebrow="Learning Progress" lead="Nothing here counts against you." title="Mistakes are just evidence.">
        Reviewing a mistake moves it further out. It&apos;s only resolved when you solve a new question on the same skill on your own, never by reading the solution.
      </PageTitle>
      <LearnTabs />
      <Journal
        today={today}
        topics={topics
          .filter((x) => x.level === "topic" || x.level === "subtopic")
          .map((x) => ({ id: x.id, label: `${x.course} · ${x.code ? `${x.code} ` : ""}${x.title}` }))}
        items={rows.map((r) => ({
          id: r.m.id,
          topicId: r.topic.id,
          topic: `${r.topic.code ? `${r.topic.code} ` : ""}${r.topic.title}`,
          course: r.course.code,
          question: r.m.question ?? r.m.description,
          studentAnswer: r.m.studentAnswer,
          correctAnswer: r.m.correctAnswer,
          explanation: r.m.explanation ?? (r.m.question ? null : null),
          category: r.m.category,
          resolved: r.m.resolved,
          resolvedAt: r.m.resolvedAt ? r.m.resolvedAt.toLocaleDateString("en-CA", { month: "short", day: "numeric" }) : null,
          nextReviewOn: r.m.nextReviewOn,
          reviewStep: r.m.reviewStep,
          at: r.m.createdAt.toLocaleDateString("en-CA", { month: "short", day: "numeric" }),
          fromSession: !!r.m.attemptId,
          difficulty: r.attempt?.difficulty ?? null,
        }))}
      />
    </div>
  );
}
