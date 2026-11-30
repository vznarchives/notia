import { and,eq,isNotNull,inArray } from "drizzle-orm";
import type { Db } from "@/db/create";
import * as t from "@/db/schema";
import type { CompletionMark } from "@/domain/assessment-completion";
/** Include earlier completed deadline tasks, so existing Done clicks are respected. */
export async function assessmentCompletionMarks(db:Db,userId:string){
 const [marks,doneTasks]=await Promise.all([db.select().from(t.assessmentCompletion).where(eq(t.assessmentCompletion.userId,userId)),db.select({assessmentId:t.studyTasks.assessmentId}).from(t.studyTasks).innerJoin(t.assessments,and(eq(t.assessments.id,t.studyTasks.assessmentId),eq(t.assessments.userId,userId))).where(and(eq(t.studyTasks.userId,userId),eq(t.studyTasks.kind,"deadline"),eq(t.studyTasks.status,"done"),isNotNull(t.studyTasks.assessmentId),inArray(t.assessments.kind,["quiz","assignment"])))]);
 const result=new Map<string,{assessmentId:string;status:CompletionMark}>();
 for(const task of doneTasks)if(task.assessmentId)result.set(task.assessmentId,{assessmentId:task.assessmentId,status:"done"});
 for(const mark of marks)result.set(mark.assessmentId,{assessmentId:mark.assessmentId,status:mark.status as CompletionMark});
 return [...result.values()];
}
export async function setAssessmentCompletion(db:Db,userId:string,assessmentId:string,status:CompletionMark|null){
 if(status!==null&&status!=="done"&&status!=="missed")throw new Error("Invalid completion status");
 return db.transaction(async tx=>{
  const [assessment]=await tx.select().from(t.assessments).where(and(eq(t.assessments.id,assessmentId),eq(t.assessments.userId,userId)));
  if(!assessment||!["assignment","quiz"].includes(assessment.kind))throw new Error("Assignment or quiz not found");
  if(status===null)await tx.delete(t.assessmentCompletion).where(and(eq(t.assessmentCompletion.assessmentId,assessmentId),eq(t.assessmentCompletion.userId,userId)));
  else await tx.insert(t.assessmentCompletion).values({userId,assessmentId,status}).onConflictDoUpdate({target:t.assessmentCompletion.assessmentId,set:{status,updatedAt:new Date()}});
  await tx.update(t.studyTasks).set({status:status==="done" ? "done" : status==="missed" ? "skipped" : "planned",completedAt:status==="done" ? new Date() : null}).where(and(eq(t.studyTasks.userId,userId),eq(t.studyTasks.assessmentId,assessmentId),eq(t.studyTasks.kind,"deadline")));
 });
}
