import { asc, desc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { isoDayInTz } from "@/domain/dates";
import { practicePct } from "@/domain/review";
import { LearnTabs } from "@/components/learn-tabs";
import { PageTitle } from "@/components/page-title";
import { PracticeClient } from "./practice-client";

export const metadata = { title: "Practice exams" };

export default async function PracticePage() {
  const user = await requireUser();
  const db = await getDb();
  const [courses, exams, topics] = await Promise.all([
    db.select().from(t.courses).where(eq(t.courses.userId, user.id)).orderBy(asc(t.courses.code)),
    db.select().from(t.practiceExams).where(eq(t.practiceExams.userId, user.id)).orderBy(desc(t.practiceExams.takenOn), desc(t.practiceExams.createdAt)),
    db
      .select({ id: t.syllabusTopics.id, courseId: t.syllabusTopics.courseId, title: t.syllabusTopics.title, code: t.syllabusTopics.code, level: t.syllabusTopics.level })
      .from(t.syllabusTopics)
      .where(eq(t.syllabusTopics.userId, user.id))
      .orderBy(asc(t.syllabusTopics.position)),
  ]);
  const topicName = new Map(topics.map((x) => [x.id, `${x.code ? `${x.code} ` : ""}${x.title}`]));
  const active = courses.filter((c) => !c.archivedAt);

  return (
    <div>
      <PageTitle eyebrow="Learning Progress" lead="Practice is for learning." title="It never touches your official grades.">
        Log mock exams and past papers here to see your trend. Official assignments, quizzes and exams live in Grades, and practice scores are never mixed in.
      </PageTitle>
      <LearnTabs />
      <PracticeClient
        today={isoDayInTz(new Date(), user.timezone ?? "America/Montreal")}
        courses={active.map((c) => ({ id: c.id, code: c.code }))}
        topics={topics.filter((x) => x.level === "topic").map((x) => ({ id: x.id, courseId: x.courseId, label: topicName.get(x.id)! }))}
        exams={exams.map((e) => ({
          id: e.id,
          courseId: e.courseId,
          course: courses.find((c) => c.id === e.courseId)?.code ?? "",
          name: e.name,
          takenOn: e.takenOn,
          totalMarks: e.totalMarks,
          marks: e.marks,
          pct: practicePct(e.marks, e.totalMarks),
          difficulty: e.difficulty,
          durationMin: e.durationMin,
          topicIds: e.topicIds,
          topics: e.topicIds.map((id) => topicName.get(id) ?? "").filter(Boolean),
          notes: e.notes,
        }))}
      />
    </div>
  );
}
