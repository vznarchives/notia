import "server-only";
import {eq} from "drizzle-orm";
import type {Db} from "@/db/create";
import * as t from "@/db/schema";
import {learningEventSchema} from "./connect/events";
export interface ExamPracticeScore{marks:number;totalMarks:number;questions:number;papers:number}
/** Marks-weighted practice only; never an input to official grade calculations. */
export async function examPracticeScores(db:Db,userId:string){
 const [events,papers]=await Promise.all([db.select({payload:t.learningEvents.payload}).from(t.learningEvents).where(eq(t.learningEvents.userId,userId)),db.select().from(t.practiceExams).where(eq(t.practiceExams.userId,userId))]);
 const scores:Record<string,ExamPracticeScore>={};
 function add(courseId:string,marks:number,totalMarks:number,kind:"questions"|"papers"){
  if(!Number.isFinite(marks)||!Number.isFinite(totalMarks)||totalMarks<=0||marks<0||marks>totalMarks)return;
  const s=scores[courseId]??{marks:0,totalMarks:0,questions:0,papers:0};s.marks+=marks;s.totalMarks+=totalMarks;s[kind]++;scores[courseId]=s;
 }
 for(const paper of papers)add(paper.courseId,paper.marks,paper.totalMarks,"papers");
 for(const event of events){const parsed=learningEventSchema.safeParse(event.payload);if(!parsed.success)continue;const e=parsed.data;
  if(!e.source.startsWith("Notia AI study")||e.exam||!(e.studyMode==="exam"||(!e.studyMode&&e.title.startsWith("AI exam:"))))continue;
  for(const a of e.attempts)if(a.marks!==undefined&&a.totalMarks!==undefined)add(e.courseId,a.marks,a.totalMarks,"questions");
 }
 return scores;
}
