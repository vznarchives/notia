import { and, asc, eq, inArray, isNull } from "drizzle-orm";
import type { Db } from "@/db/client";
import * as t from "@/db/schema";
import { buildTodayPlan } from "@/server/planner";
import { BAND_LABEL, type MasteryBand } from "@/domain/mastery";

/** One of today's tasks, shaped for the task list on the Study Plan and the Dashboard. */
export interface PlanTask {
  id: string;
  title: string;
  /** title without a leading "CODE: " when the course tag already shows it */
  label: string;
  reason: string | null;
  kind: string;
  durationMin: number;
  status: string;
  pinned: boolean;
  carried: boolean;
  course: string | null;
  topic: string | null;
  topicId: string | null;
  mastery: string | null;
  mine: boolean;
}

/** Today's plan (built or fitted if needed), with course codes, topic names and mastery attached. */
export async function todayTasks(db: Db, userId: string, now = new Date()) {
  const [tasks, courses] = await Promise.all([
    buildTodayPlan(db, userId, now),
    db.select().from(t.courses).where(and(eq(t.courses.userId, userId), isNull(t.courses.archivedAt))).orderBy(asc(t.courses.code)),
  ]);
  const topicIds = [...new Set(tasks.map((x) => x.topicId).filter((v): v is string => !!v))];
  const [topics, mastery] = topicIds.length
    ? await Promise.all([
        db.select({ id: t.syllabusTopics.id, code: t.syllabusTopics.code, title: t.syllabusTopics.title }).from(t.syllabusTopics).where(inArray(t.syllabusTopics.id, topicIds)),
        db.select().from(t.topicMastery).where(and(eq(t.topicMastery.userId, userId), inArray(t.topicMastery.topicId, topicIds))),
      ])
    : [[], []];
  const codeOf = (id: string | null) => (id ? (courses.find((c) => c.id === id)?.code ?? null) : null);
  const items: PlanTask[] = tasks.map((x) => {
    const tp = topics.find((y) => y.id === x.topicId);
    const m = mastery.find((y) => y.topicId === x.topicId);
    const code = codeOf(x.courseId);
    return {
      id: x.id,
      title: x.title,
      label: code && x.title.startsWith(`${code}: `) ? x.title.slice(code.length + 2).replace(/^./, (ch) => ch.toUpperCase()) : x.title,
      reason: x.reason,
      kind: x.kind,
      durationMin: x.durationMin,
      status: x.status,
      pinned: x.pinned,
      carried: x.rescheduledCount > 0,
      course: code,
      topic: tp ? `${tp.code ? `${tp.code} ` : ""}${tp.title}` : null,
      topicId: x.topicId,
      mastery: x.topicId ? BAND_LABEL[(m?.band ?? "not_enough_evidence") as MasteryBand] : null,
      mine: x.source === "user",
    };
  });
  return { items, courses, codeOf };
}
