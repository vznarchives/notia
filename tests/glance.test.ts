import { expect, it } from "vitest";
import { sql } from "drizzle-orm";
import { createMemoryDb } from "@/db/create";
import * as t from "@/db/schema";
import { studyGlance } from "@/server/glance";
it("shows recent answer context without leaking another student's question text", async()=>{
 const db=await createMemoryDb();
 try {
  const rows=await db.execute(sql`insert into auth.users(email) values ('glance@test.invalid'),('other-glance@test.invalid') returning id`);
  const [user,other]=(rows as unknown as {rows:{id:string}[]}).rows;
  const [course]=await db.insert(t.courses).values({userId:user.id,code:"MATH203",title:"Calculus"}).returning();
  const [topic]=await db.insert(t.syllabusTopics).values({userId:user.id,courseId:course.id,level:"topic",code:"3.6",title:"Chain rule",status:"confirmed"}).returning();
  const [question]=await db.insert(t.practiceQuestions).values({userId:user.id,courseId:course.id,topicId:topic.id,prompt:"Differentiate sin(x²)",difficulty:2}).returning();
  const [foreign]=await db.insert(t.practiceQuestions).values({userId:other.id,courseId:course.id,topicId:topic.id,prompt:"Private other question",difficulty:2}).returning();
  await db.insert(t.questionAttempts).values([
   {userId:user.id,topicId:topic.id,questionId:question.id,correct:true,difficulty:2,hintLevel:"none",attemptedAt:new Date("2026-11-22T12:00Z")},
   {userId:user.id,topicId:topic.id,questionId:foreign.id,correct:false,difficulty:2,hintLevel:"hint",attemptedAt:new Date("2026-11-22T13:00Z")},
  ]);
  const glance=await studyGlance(db,user.id,new Date("2026-11-22T15:00Z"));
  expect(glance.attempts).toHaveLength(2);
  expect(glance.attempts[0]).toMatchObject({course:"MATH203",topic:"3.6 Chain rule",topicId:topic.id,question:"Differentiate sin(x²)",correct:true});
  expect(glance.attempts[1].question).toBeNull();
  expect(glance.timezone).toBeTruthy();
 } finally {await (db as unknown as {$client:{close():Promise<void>}}).$client.close();}
});
