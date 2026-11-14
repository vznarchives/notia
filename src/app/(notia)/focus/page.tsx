import Link from "next/link";
import { and, asc, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { plantsByCourse } from "@/server/dashboard";
import { buildTodayPlan } from "@/server/planner";
import { BAND_LABEL, COVERAGE_LABEL, type CoverageState, type MasteryBand } from "@/domain/mastery";
import { NotiaAccordion } from "@/notia/accordion";
import { NotiaStatement } from "@/notia/statement";
import { FocusMode } from "./focus-mode";
import { TopicStart } from "./topic-start";

export const metadata = { title: "Focus" };

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/**
 * Focus session, built from the template's Statement (what this session is for) and FAQ accordion
 * (the session itself, stage by stage). With no task or topic chosen, the accordion lists today's tasks
 * and a topic picker instead.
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

  if (!task && !topic) return <ChooseFocus userId={user.id} />;

  const [course] = courseId ? await db.select().from(t.courses).where(eq(t.courses.id, courseId)) : [];
  const [topics, questions, plants, mastery, coverage] = await Promise.all([
    courseId
      ? db
          .select({ id: t.syllabusTopics.id, title: t.syllabusTopics.title, code: t.syllabusTopics.code })
          .from(t.syllabusTopics)
          .where(and(eq(t.syllabusTopics.courseId, courseId), eq(t.syllabusTopics.level, "topic")))
          .orderBy(asc(t.syllabusTopics.position))
      : Promise.resolve([]),
    courseId
      ? db
          .select({ id: t.practiceQuestions.id, topicId: t.practiceQuestions.topicId, prompt: t.practiceQuestions.prompt, difficulty: t.practiceQuestions.difficulty })
          .from(t.practiceQuestions)
          .where(and(eq(t.practiceQuestions.courseId, courseId), eq(t.practiceQuestions.userId, user.id)))
      : Promise.resolve([]),
    plantsByCourse(db, user.id),
    topic ? db.select().from(t.topicMastery).where(and(eq(t.topicMastery.topicId, topic.id), eq(t.topicMastery.userId, user.id))) : Promise.resolve([]),
    topic ? db.select().from(t.topicCoverage).where(and(eq(t.topicCoverage.topicId, topic.id), eq(t.topicCoverage.userId, user.id))) : Promise.resolve([]),
  ]);
  const plant = plants.find((p) => p.courseId === courseId && p.isActive) ?? null;
  const m = mastery[0];
  const band = (m?.band ?? "not_enough_evidence") as MasteryBand;
  const cov = (coverage[0]?.state ?? "not_started") as CoverageState;
  const topicLabel = topic ? `${topic.code ? `${topic.code} ` : ""}${topic.title}` : null;
  const forTopic = topic ? questions.filter((q) => q.topicId === topic.id).length : 0;
  const title = task?.title ?? topicLabel ?? "Focus session";

  return (
    <>
      <NotiaStatement
        c={{
          statement: `${title}. One thing at a time; every problem you try is evidence, and stopping early costs nothing.`,
          intro: task?.reason ?? (topicLabel ? `A focus session on ${topicLabel}${course ? ` for ${course.code}` : ""}.` : "A focus session."),
          big: { value: task ? String(task.durationMin) : "25", label: task ? "Minutes planned for this task. Change it below." : "Minutes by default. Change it below." },
          people: { value: String(forTopic), label: forTopic === 1 ? "practice question saved for this topic" : "practice questions saved for this topic" },
          small: { value: plant ? `${plant.stage + 1}/5` : "—", label: plant ? `${plant.nickname ?? plant.name}, ${plant.stageName}.` : "No plant for this course yet." },
          dial: { title: BAND_LABEL[band], label: topicLabel ? `Demonstrated mastery so far · coverage: ${COVERAGE_LABEL[cov]}.` : "Pick a topic below to count this session as evidence." },
          quote: {
            text: plant ? `${plant.nickname ?? plant.name} grows from what you solve here on your own, not from the minutes on the clock.` : "Plants grow from evidence, not from time spent.",
            by: "Conservatory",
            badge: course?.code ?? "",
          },
          news: "Got it on my own counts most · a hint or the solution still counts as practice · a miss can go to the mistake journal.",
        }}
      />
      <FocusMode
        task={task ? { id: task.id, title: task.title, reason: task.reason, durationMin: task.durationMin, kind: task.kind } : null}
        course={course ? { id: course.id, code: course.code } : null}
        initialTopicId={topic?.id ?? null}
        topics={topics}
        questions={questions}
        plant={plant ? { name: plant.name, art: plant.art, stage: plant.stage, stageName: plant.stageName } : null}
        fallbackTitle={topicLabel ?? "Focus session"}
      />
    </>
  );
}

/** No task or topic yet: today's open tasks to start from, plus any topic. */
async function ChooseFocus({ userId }: { userId: string }) {
  const db = await getDb();
  const [tasks, courses, topics] = await Promise.all([
    buildTodayPlan(db, userId, new Date()),
    db.select().from(t.courses).where(and(eq(t.courses.userId, userId), isNull(t.courses.archivedAt))).orderBy(asc(t.courses.code)),
    db
      .select({ id: t.syllabusTopics.id, courseId: t.syllabusTopics.courseId, title: t.syllabusTopics.title, code: t.syllabusTopics.code })
      .from(t.syllabusTopics)
      .where(and(eq(t.syllabusTopics.userId, userId), eq(t.syllabusTopics.level, "topic")))
      .orderBy(asc(t.syllabusTopics.position)),
  ]);
  const open = tasks.filter((x) => x.status === "planned");
  const codeOf = (id: string | null) => courses.find((c) => c.id === id)?.code ?? "";
  const topicOptions = courses.flatMap((c) => topics.filter((x) => x.courseId === c.id).map((x) => ({ id: x.id, label: `${c.code} · ${x.code ? `${x.code} ` : ""}${x.title}` })));
  const minutes = open.reduce((s, x) => s + x.durationMin, 0);

  return (
    <>
      <NotiaStatement
        c={{
          statement: open.length ? `${plural(open.length, "task")} open today, ${minutes} minutes in all. Pick one and give it your full attention.` : "Nothing open today. You can still focus on any topic you like.",
          intro: "A focus session logs real evidence: each problem you try, and whether you got it on your own. That's what moves mastery, never time spent.",
          big: { value: String(open.length), label: open.length === 1 ? "Task open today." : "Tasks open today." },
          people: { value: String(minutes), label: "minutes planned today" },
          small: { value: String(topicOptions.length), label: "Topics you can focus on." },
          dial: { title: "One thing at a time", label: "15, 25 or 45 minutes, a custom length, or untimed." },
          quote: { text: open[0] ? `Start with “${open[0].title}”. Everything else can wait.` : "Rest is part of studying too.", by: "Suggested first", badge: codeOf(open[0]?.courseId ?? null) },
          news: "Stopping early costs nothing · a missed problem can go to the mistake journal · plants never wilt.",
        }}
      />
      <NotiaAccordion
        c={{
          eyebrow: "FOCUS",
          intro: "Open a task to start it, or pick any topic at the end.",
          title: open.length ? "What to focus on." : "Pick a topic.",
          cta: { label: "Study Plan", href: "/plan" },
          initialOpen: 0,
          rows: [
            ...open.map((x, i) => ({
              q: `${String(i + 1).padStart(2, "0")} · ${x.title}${x.courseId ? ` · ${codeOf(x.courseId)}` : ""} · ${x.durationMin} min`,
              body: (
                <div className="notia-ui-dark space-y-3 text-[14px]">
                  {x.reason && <p className="text-white/70">{x.reason}</p>}
                  <Link href={`/focus?task=${x.id}`} className="inline-block rounded-[10px] bg-white px-4 py-2 text-[#1a1a1a]">
                    Start this task
                  </Link>
                </div>
              ),
            })),
            { q: "Focus on any topic", body: <div className="notia-ui-dark"><TopicStart topics={topicOptions} /></div> },
          ],
          more: {
            heading: "Keep going",
            intro: "A focus session is where evidence comes from. These pages use it.",
            cta: { label: "Courses", href: "/courses" },
            items: [
              { href: "/progress", tag: "Progress", title: "Mastery comes from these attempts", text: "Correct answers on your own, spaced over time, are what move a topic to Secure.", where: "Learning Progress" },
              { href: "/archive", tag: "Review", title: "Missed ones come back kindly", text: "Anything you didn't get yet can go to the mistake journal for a spaced review.", where: "Mistake journal" },
              { href: "/greenhouse", tag: "Growth", title: "Your plant grows from evidence", text: "Not from time spent. It never wilts if you take a day off.", where: "Conservatory" },
            ],
          },
        }}
      />
    </>
  );
}
