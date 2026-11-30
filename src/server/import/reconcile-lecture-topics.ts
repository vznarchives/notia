import { and, eq, gte, sql } from "drizzle-orm";
import type { Db } from "@/db/create";
import * as t from "@/db/schema";
import { FALL_2026_COURSES } from "./fall2026-data";

/** Adds verified omissions to the imported Fall 2026 course without replacing records or progress.
 * The caller supplies a transaction so topic placement and coverage are committed together.
 */
export async function reconcileLectureTopics(db: Pick<Db, "select" | "insert" | "update">, userId: string, courseId: string) {
  const [course] = await db.select().from(t.courses).where(and(eq(t.courses.id, courseId), eq(t.courses.userId, userId)));
  if (!course || course.code !== "MATH203" || !course.termId) return [];
  const [term] = await db.select().from(t.academicTerms).where(and(eq(t.academicTerms.id, course.termId), eq(t.academicTerms.userId, userId)));
  if (term?.name !== "Fall 2026") return [];
  const added: string[] = [];
  const definition = FALL_2026_COURSES.find(c => c.code === "MATH203")!;
  for (const [code, before] of [["1.1", "1.2"], ["2.3", "2.4"]]) {
    const nodes = await db.select().from(t.syllabusTopics).where(and(eq(t.syllabusTopics.courseId, courseId), eq(t.syllabusTopics.userId, userId)));
    if (nodes.some(n => n.level === "topic" && n.code === code)) continue;
    const anchor = nodes.find(n => n.level === "topic" && n.code === before);
    const topic = definition.chapters.flatMap(ch => ch.topics ?? []).find(n => n.code === code);
    if (!anchor || !topic) continue;
    await db.update(t.syllabusTopics).set({position: sql`${t.syllabusTopics.position} + 1`}).where(and(eq(t.syllabusTopics.courseId, courseId), eq(t.syllabusTopics.userId,userId), gte(t.syllabusTopics.position, anchor.position)));
    const [inserted] = await db.insert(t.syllabusTopics).values({userId,courseId,parentId:anchor.parentId,level:"topic",code,title:topic.title,position:anchor.position,week:topic.week,status:topic.status ?? "confirmed",sourceRef:topic.source,examinable:topic.examinable ?? true}).returning({id:t.syllabusTopics.id});
    await db.insert(t.topicCoverage).values({userId,topicId:inserted.id,state:"not_started",setBy:"system"});
    added.push(inserted.id);
  }
  return added;
}
