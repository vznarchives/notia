import Link from "next/link";
import { StudyWorkspaceTabs } from "@/notia/workspace-tabs";
import { and, asc, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { plantsByCourse } from "@/server/dashboard";
import { todayTasks } from "@/server/plan-view";
import { isoDayInTz } from "@/domain/dates";
import { BAND_LABEL, type MasteryBand } from "@/domain/mastery";
import { NxPage, PageHeader } from "@/notia/page-header";
import { TodayList } from "../plan/today-list";
import { FocusMode, ResumeBanner } from "./focus-mode";
import { TopicStart } from "./topic-start";

export const metadata = { title: "Focus" };

/**
 * Focus session. With a task or topic: one calm column (set up, clock, attempts, wrap up). Without one:
 * today's tasks to start from, any topic, and a way back to a session left in progress.
 */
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

  if (!task && !topic) return <ChooseFocus userId={user.id} tz={user.timezone} />;

  const [course] = courseId ? await db.select().from(t.courses).where(eq(t.courses.id, courseId)) : [];
  const [topics, questions, plants, mastery] = await Promise.all([
    courseId
      ? db.select({ id: t.syllabusTopics.id, title: t.syllabusTopics.title, code: t.syllabusTopics.code }).from(t.syllabusTopics).where(and(eq(t.syllabusTopics.courseId, courseId), eq(t.syllabusTopics.level, "topic"))).orderBy(asc(t.syllabusTopics.position))
      : Promise.resolve([]),
    courseId
      ? db.select({ id: t.practiceQuestions.id, topicId: t.practiceQuestions.topicId, prompt: t.practiceQuestions.prompt, difficulty: t.practiceQuestions.difficulty }).from(t.practiceQuestions).where(and(eq(t.practiceQuestions.courseId, courseId), eq(t.practiceQuestions.userId, user.id)))
      : Promise.resolve([]),
    plantsByCourse(db, user.id),
    topic ? db.select().from(t.topicMastery).where(and(eq(t.topicMastery.topicId, topic.id), eq(t.topicMastery.userId, user.id))) : Promise.resolve([]),
  ]);
  const plant = plants.find((p) => p.courseId === courseId && p.isActive) ?? null;
  const topicLabel = topic ? `${topic.code ? `${topic.code} ` : ""}${topic.title}` : null;
  const raw = task?.title ?? topicLabel ?? "Focus session";
  const title = course && raw.startsWith(`${course.code}: `) ? raw.slice(course.code.length + 2).replace(/^./, (ch) => ch.toUpperCase()) : raw;
  const band = (mastery[0]?.band ?? "not_enough_evidence") as MasteryBand;

  return (
    <NxPage
      header={
        <PageHeader
          eyebrow={["Focus", course?.code, topicLabel && task ? topicLabel : null].filter(Boolean).join(" · ")}
          title={title}
          context={
            <>
              {task?.reason ? `${task.reason.split(" · ")[0]}. ` : ""}
              {topicLabel ? `Demonstrated mastery so far: ${BAND_LABEL[band]}.` : ""}
            </>
          }
        />
      }
    >
      <StudyWorkspaceTabs active="focus"/>
      <FocusMode
        task={task ? { id: task.id, title: task.title, reason: task.reason, durationMin: task.durationMin, kind: task.kind } : null}
        course={course ? { id: course.id, code: course.code } : null}
        initialTopicId={topic?.id ?? null}
        topics={topics}
        questions={questions}
        plant={plant ? { name: plant.name, art: plant.art, stage: plant.stage, stageName: plant.stageName } : null}
        fallbackTitle={topicLabel ?? "Focus session"}
        url={task ? `/focus?task=${task.id}` : `/focus?topic=${topic!.id}`}
      />
    </NxPage>
  );
}

/** No task or topic yet: today's open tasks to start from, plus any topic. */
async function ChooseFocus({ userId, tz }: { userId: string; tz: string }) {
  const db = await getDb();
  const [{ items, courses }, topics] = await Promise.all([
    todayTasks(db, userId),
    db.select({ id: t.syllabusTopics.id, courseId: t.syllabusTopics.courseId, title: t.syllabusTopics.title, code: t.syllabusTopics.code }).from(t.syllabusTopics).where(and(eq(t.syllabusTopics.userId, userId), eq(t.syllabusTopics.level, "topic"))).orderBy(asc(t.syllabusTopics.position)),
  ]);
  const active = await db.select({ id: t.courses.id, code: t.courses.code }).from(t.courses).where(and(eq(t.courses.userId, userId), isNull(t.courses.archivedAt))).orderBy(asc(t.courses.code));
  const topicOptions = active.flatMap((c) => topics.filter((x) => x.courseId === c.id).map((x) => ({ id: x.id, label: `${c.code} · ${x.code ? `${x.code} ` : ""}${x.title}` })));
  const open = items.filter((x) => x.status === "planned");
  const today = isoDayInTz(new Date(), tz);

  return (
    <NxPage
      header={<PageHeader eyebrow="Focus" title="Choose your next focus" context={open.length ? `Choose one task to begin. ${open.length} task${open.length === 1 ? "" : "s"} open today.` : "Choose a topic to practise."} />}
    >
      <StudyWorkspaceTabs active="focus"/>
      <div className="space-y-6">
        <ResumeBanner />
        {open.length > 0 && <TodayList tasks={open.slice(0,1)} today={today} courses={courses.map((c) => ({ id: c.id, code: c.code }))} hideAdd prominentDates />}
        {open.length>1 && <Link href="/plan" className="notia-secondary-action inline-flex">See all {open.length} tasks in Plan →</Link>}
        <section aria-labelledby="any-topic" className="nx-card p-5 md:p-6">
          <h2 id="any-topic" className="mb-3 text-[18px] font-medium tracking-[-0.02em]">
            Focus on any topic
          </h2>
          <TopicStart topics={topicOptions} />
        </section>
      </div>
    </NxPage>
  );
}
