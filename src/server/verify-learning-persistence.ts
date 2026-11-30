import "server-only";
import { randomUUID } from "node:crypto";
import { and,count,eq,isNull } from "drizzle-orm";
import type { Db } from "@/db/create";
import * as t from "@/db/schema";
import { saveLearningEvent } from "@/server/connect/events";
import { studyCourses,studyPracticeScores } from "@/server/ai-study";
/** Exercise the hosted persistence path without retaining verification answers. */
export async function verifyLearningPersistence(db:Db){
 const rollback=new Error('ROLLBACK_DEPLOYMENT_CHECK');
 const eventId=randomUUID();let verified=false;
 try{
  const [row]=await db.select({topic:t.syllabusTopics}).from(t.syllabusTopics).innerJoin(t.courses,and(eq(t.courses.id,t.syllabusTopics.courseId),eq(t.courses.userId,t.syllabusTopics.userId))).where(and(eq(t.syllabusTopics.level,'topic'),eq(t.syllabusTopics.status,'confirmed'),isNull(t.courses.archivedAt))).limit(1);
  const topic=row?.topic;
  if(!topic)throw new Error('No confirmed hosted topic is available for persistence verification.');
  const [before]=await db.select({n:count()}).from(t.questionAttempts).where(and(eq(t.questionAttempts.userId,topic.userId),eq(t.questionAttempts.topicId,topic.id)));
  const scoreBefore=(await studyPracticeScores(db,topic.userId))[topic.courseId]?.answers ?? 0;
  const event={eventId,courseId:topic.courseId,kind:'lesson' as const,title:'Deployment verification (rolled back)',occurredAt:new Date().toISOString(),source:'Notia AI study · deployment verification',coverage:[],attempts:[{topicId:topic.id,question:`Verification only: 1 + 1 (${eventId})`,studentAnswer:'2',correctAnswer:'2',correct:true,difficulty:2,hintLevel:'none',marks:1,totalMarks:1}]};
  try{await db.transaction(async tx=>{
   const result=await saveLearningEvent(tx as unknown as Db,topic.userId,event);
   if(result.duplicate)throw new Error('Unexpected verification event collision.');
   const duplicate=await saveLearningEvent(tx as unknown as Db,topic.userId,event);
   if(!duplicate.duplicate)throw new Error('Duplicate protection failed.');
   const courses=await studyCourses(tx as unknown as Db,topic.userId);
   const savedTopic=courses.find(c=>c.id===topic.courseId)?.topics.find(t=>t.id===topic.id);
   if((savedTopic?.attempts ?? 0)<Number(before.n)+1)throw new Error('Saved attempt was not visible to AI Study.');
   const score=(await studyPracticeScores(tx as unknown as Db,topic.userId))[topic.courseId];
   if((score?.answers ?? 0)<scoreBefore+1)throw new Error('Accumulated practice score did not update.');
   const [mastery]=await tx.select().from(t.topicMastery).where(and(eq(t.topicMastery.userId,topic.userId),eq(t.topicMastery.topicId,topic.id)));
   if((mastery?.attemptCount ?? 0)<Number(before.n)+1)throw new Error('Progress mastery evidence did not update.');
   verified=true;throw rollback;
  });}catch(error){if(error!==rollback)throw error;}
  const [remaining]=await db.select({n:count()}).from(t.learningEvents).where(eq(t.learningEvents.eventKey,eventId));
  const [after]=await db.select({n:count()}).from(t.practiceQuestions).where(eq(t.practiceQuestions.prompt,event.attempts[0].question));
  if(!verified || Number(remaining.n)!==0 || Number(after.n)!==0)throw new Error('Verification rollback could not be confirmed.');
  console.info('Hosted AI answer → learning event → attempts → Progress → accumulated score verified. Duplicate save protected. Test records rolled back.');
 }finally{/* The deployment caller owns the database connection. */}
}

/** Verify saved-paper grading and its aggregate Progress result, then roll it back. */
export async function verifyExamPaperPersistence(db:Db){
 const {gradeExamQuestion,finishExamPaper}=await import('./exam-papers');
 const paperId=randomUUID(),questionId=randomUUID(),rollback=new Error('ROLLBACK_EXAM_PAPER_CHECK');let checked=false;
 const [row]=await db.select({topic:t.syllabusTopics}).from(t.syllabusTopics).innerJoin(t.courses,and(eq(t.courses.id,t.syllabusTopics.courseId),eq(t.courses.userId,t.syllabusTopics.userId))).where(and(eq(t.syllabusTopics.level,'topic'),eq(t.syllabusTopics.status,'confirmed'),isNull(t.courses.archivedAt))).limit(1);if(!row)throw new Error('A confirmed topic is required for paper verification.');const topic=row.topic;
 try{await db.transaction(async tx=>{
  await tx.insert(t.examPapers).values({id:paperId,userId:topic.userId,courseId:topic.courseId,title:'Deployment verification paper (rolled back)',instructions:'Verification only.',durationMin:1,totalMarks:1,questions:[{id:questionId,topicId:topic.id,topicLabel:topic.title,question:{diagram:null,answerParts:[],format:'written',options:[],correctOption:null,prompt:'Verification only: 1 + 1',solution:[{title:'Add',working:'$2$'}],hint:'Add one.',rubric:'1 mark.',marks:1,difficulty:1}}]});
  await gradeExamQuestion(tx as unknown as Db,topic.userId,paperId,questionId);const result=await finishExamPaper(tx as unknown as Db,topic.userId,paperId);if(!result.complete||result.paper.status!=='graded'||result.paper.marks!==0)throw new Error('Paper grading verification failed.');await finishExamPaper(tx as unknown as Db,topic.userId,paperId);
  const [event]=await tx.select().from(t.learningEvents).where(eq(t.learningEvents.eventKey,paperId));if(!event)throw new Error('The paper did not reach Progress.');checked=true;throw rollback;
 });}catch(error){if(error!==rollback)throw error;}
 const [paper]=await db.select({n:count()}).from(t.examPapers).where(eq(t.examPapers.id,paperId));const [event]=await db.select({n:count()}).from(t.learningEvents).where(eq(t.learningEvents.eventKey,paperId));if(!checked||Number(paper.n)||Number(event.n))throw new Error('Paper verification rollback failed.');
 console.info('Hosted saved paper → per-question grades → single mock grade → Progress verified. Verification paper and results rolled back.');
}
