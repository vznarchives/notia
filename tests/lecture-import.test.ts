import { expect, it } from "vitest";
import { eq, sql } from "drizzle-orm";
import { createMemoryDb } from "@/db/create";
import * as t from "@/db/schema";
import { reconcileLectureTopics } from "@/server/import/reconcile-lecture-topics";

it("fills lecture omissions once while preserving existing topic IDs and learning evidence", async () => {
  const db = await createMemoryDb();
  try {
    const rows = await db.execute(sql`insert into auth.users(email) values ('lecture@test.invalid') returning id`);
    const userId = (rows as unknown as {rows: {id: string}[]}).rows[0].id;
    const [term] = await db.insert(t.academicTerms).values({userId,name:"Fall 2026"}).returning();
    const [course] = await db.insert(t.courses).values({userId,termId:term.id,code:"MATH203",title:"Calculus"}).returning();
    const [chapter] = await db.insert(t.syllabusTopics).values({userId,courseId:course.id,level:"chapter",title:"Functions"}).returning();
    const [topic] = await db.insert(t.syllabusTopics).values({userId,courseId:course.id,parentId:chapter.id,level:"topic",code:"1.2",title:"My existing title",position:1}).returning();
    await db.insert(t.topicMastery).values({userId,topicId:topic.id,score:.8,band:"proficient",attemptCount:6});
    await db.insert(t.topicCoverage).values({userId,topicId:topic.id,state:"practised"});
    expect(await db.transaction(tx=>reconcileLectureTopics(tx,"00000000-0000-4000-8000-000000000099",course.id))).toEqual([]);
    expect(await db.transaction(tx=>reconcileLectureTopics(tx,userId,course.id))).toHaveLength(1);
    expect(await db.transaction(tx=>reconcileLectureTopics(tx,userId,course.id))).toEqual([]);
    const topics=await db.select().from(t.syllabusTopics).where(eq(t.syllabusTopics.courseId,course.id)).orderBy(t.syllabusTopics.position);
    expect(topics.filter(n=>n.level==="topic").map(n=>n.code)).toEqual(["1.1","1.2"]);
    expect(topics.find(n=>n.id===topic.id)?.title).toBe("My existing title");
    const [mastery]=await db.select().from(t.topicMastery).where(eq(t.topicMastery.topicId,topic.id));
    expect(mastery).toMatchObject({score:.8,attemptCount:6,band:"proficient"});
    const [coverage]=await db.select().from(t.topicCoverage).where(eq(t.topicCoverage.topicId,topic.id));
    expect(coverage.state).toBe("practised");
  } finally {
    await (db as unknown as {$client: {close():Promise<void>}}).$client.close();
  }
});
