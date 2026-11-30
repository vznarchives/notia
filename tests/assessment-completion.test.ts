import { expect, it } from "vitest";
import { and, eq, sql } from "drizzle-orm";
import { createMemoryDb } from "@/db/create";
import * as t from "@/db/schema";
import { assessmentCompletion } from "@/domain/assessment-completion";
import { setAssessmentCompletion } from "@/server/assessment-completion";
const due={dueAt:new Date("2026-11-23T04:59:00Z"),dateStatus:"confirmed"};
it("closes unlogged work at its deadline but allows a later Done or Missed correction",()=>{
 const now=new Date("2026-11-23T05:00:00Z");
 expect(assessmentCompletion(due,null,null,now,"America/Toronto")).toBe("closed");
 expect(assessmentCompletion(due,"done",null,now,"America/Toronto")).toBe("done");
 expect(assessmentCompletion(due,"missed",null,now,"America/Toronto")).toBe("missed");
 expect(assessmentCompletion({...due,dateStatus:"tba"},null,null,now,"America/Toronto")).toBe("open");
});
it("keeps a date-only assignment open throughout its local due day",()=>{
 const item={dueAt:new Date("2026-11-22T17:00Z"),dateStatus:"confirmed",sourceRef:"date-only import"};
 expect(assessmentCompletion(item,null,null,new Date("2026-11-23T04:59Z"),"America/Toronto")).toBe("open");
 expect(assessmentCompletion(item,null,null,new Date("2026-11-23T05:00Z"),"America/Toronto")).toBe("closed");
});
it("saves reversible owner-only completion marks without changing official grades",async()=>{
 const db=await createMemoryDb();
 try {
  const rows=await db.execute(sql`insert into auth.users(email) values ('completion@test.invalid') returning id`);
  const userId=(rows as unknown as {rows:{id:string}[]}).rows[0].id;
  const [course]=await db.insert(t.courses).values({userId,code:"TEST203",title:"Test"}).returning();
  const [assessment]=await db.insert(t.assessments).values({userId,courseId:course.id,title:"Quiz",categoryKey:"quizzes",kind:"quiz"}).returning();
  await db.insert(t.assessmentResults).values({userId,assessmentId:assessment.id,maxPoints:10,score:8,status:"graded"});
  await expect(setAssessmentCompletion(db,"00000000-0000-4000-8000-000000000099",assessment.id,"done")).rejects.toThrow("not found");
  await setAssessmentCompletion(db,userId,assessment.id,"missed");
  await setAssessmentCompletion(db,userId,assessment.id,"done");
  expect(await db.select().from(t.assessmentCompletion).where(eq(t.assessmentCompletion.assessmentId,assessment.id))).toMatchObject([{status:"done"}]);
  expect(await db.select().from(t.assessmentResults).where(eq(t.assessmentResults.assessmentId,assessment.id))).toMatchObject([{score:8,status:"graded"}]);
  await setAssessmentCompletion(db,userId,assessment.id,null);
  expect(await db.select().from(t.assessmentCompletion).where(and(eq(t.assessmentCompletion.userId,userId),eq(t.assessmentCompletion.assessmentId,assessment.id)))).toHaveLength(0);
 } finally {await (db as unknown as {$client:{close():Promise<void>}}).$client.close();}
});
it("connects deadline-task Done and Undo with assessment completion and respects older Done clicks",async()=>{
 const {updateTask,loadPlannerContext}=await import("@/server/planner");
 const {assessmentCompletionMarks}=await import("@/server/assessment-completion");
 const db=await createMemoryDb();try{
 const r=await db.execute(sql`insert into auth.users(email) values ('task-completion@test.invalid') returning id`);const userId=(r as unknown as {rows:{id:string}[]}).rows[0].id;
 const [c]=await db.insert(t.courses).values({userId,code:"PHYS204",title:"Mechanics"}).returning();
 const [a]=await db.insert(t.assessments).values({userId,courseId:c.id,title:"Quiz 10",categoryKey:"quizzes",kind:"quiz",dueAt:new Date("2026-11-23T22:00Z")}).returning();
 const [task]=await db.insert(t.studyTasks).values({userId,courseId:c.id,assessmentId:a.id,title:"Work on Quiz 10",kind:"deadline",plannedFor:"2026-11-22",originalDate:"2026-11-22",durationMin:45,status:"planned"}).returning();
 await updateTask(db,userId,task.id,{status:"done"});
 expect(await assessmentCompletionMarks(db,userId)).toMatchObject([{assessmentId:a.id,status:"done"}]);
 expect((await loadPlannerContext(db,userId,"2026-11-22")).deadlines.find(d=>d.id===a.id)?.hasResult).toBe(true);
 expect(await db.select().from(t.assessmentResults)).toHaveLength(0);
 await updateTask(db,userId,task.id,{status:"planned"});expect(await assessmentCompletionMarks(db,userId)).toHaveLength(0);
 expect((await loadPlannerContext(db,userId,"2026-11-22")).deadlines.find(d=>d.id===a.id)?.hasResult).toBe(false);
 await db.update(t.studyTasks).set({status:"done"}).where(eq(t.studyTasks.id,task.id));
 expect(await assessmentCompletionMarks(db,userId)).toMatchObject([{assessmentId:a.id,status:"done"}]);
 await setAssessmentCompletion(db,userId,a.id,null);expect(await assessmentCompletionMarks(db,userId)).toHaveLength(0);
 }finally{await (db as unknown as {$client:{close():Promise<void>}}).$client.close();}
});
