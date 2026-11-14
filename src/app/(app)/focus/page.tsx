import Link from "next/link";
import { and, asc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { plantsByCourse } from "@/server/dashboard";
import { FocusMode } from "./focus-mode";

export const metadata = { title: "Focus" };

export default async function FocusPage({ searchParams }: { searchParams: Promise<{ task?: string; topic?: string }> }) {
  const user = await requireUser();
  const db = await getDb();
  const sp = await searchParams;

  let task: typeof t.studyTasks.$inferSelect | undefined;
  if (sp.task) [task] = await db.select().from(t.studyTasks).where(and(eq(t.studyTasks.id, sp.task), eq(t.studyTasks.userId, user.id)));
  const topicId = task?.topicId ?? sp.topic ?? null;
  let topic: typeof t.syllabusTopics.$inferSelect | undefined;
  if (topicId) [topic] = await db.select().from(t.syllabusTopics).where(and(eq(t.syllabusTopics.id, topicId), eq(t.syllabusTopics.userId, user.id)));
  const courseId = task?.courseId ?? topic?.courseId ?? null;

  if (!task && !topic) {
    return (
      <div className="space-y-4 py-10 text-center">
        <h1 className="text-2xl">Focus mode</h1>
        <p className="text-muted-foreground">Pick a mission from Today or a topic from a course to start a focus session.</p>
        <Link href="/" className="text-forest underline">
          Back to Today
        </Link>
      </div>
    );
  }

  const [course] = courseId ? await db.select().from(t.courses).where(eq(t.courses.id, courseId)) : [];
  const topics = courseId
    ? await db
        .select({ id: t.syllabusTopics.id, title: t.syllabusTopics.title, code: t.syllabusTopics.code })
        .from(t.syllabusTopics)
        .where(and(eq(t.syllabusTopics.courseId, courseId), eq(t.syllabusTopics.level, "topic")))
        .orderBy(asc(t.syllabusTopics.position))
    : [];
  const questions = courseId
    ? await db
        .select({ id: t.practiceQuestions.id, topicId: t.practiceQuestions.topicId, prompt: t.practiceQuestions.prompt, difficulty: t.practiceQuestions.difficulty })
        .from(t.practiceQuestions)
        .where(and(eq(t.practiceQuestions.courseId, courseId), eq(t.practiceQuestions.userId, user.id)))
    : [];
  const plant = (await plantsByCourse(db, user.id)).find((p) => p.courseId === courseId && p.isActive) ?? null;

  return (
    <FocusMode
      task={task ? { id: task.id, title: task.title, reason: task.reason, durationMin: task.durationMin, kind: task.kind } : null}
      course={course ? { id: course.id, code: course.code } : null}
      initialTopicId={topic?.id ?? null}
      topics={topics}
      questions={questions}
      plant={plant ? { name: plant.name, art: plant.art, stage: plant.stage, stageName: plant.stageName } : null}
      fallbackTitle={topic ? `${topic.code ? `${topic.code} ` : ""}${topic.title}` : "Focus session"}
    />
  );
}
