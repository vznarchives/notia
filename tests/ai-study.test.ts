import { afterAll, beforeAll, expect, it, vi } from "vitest";
vi.mock("server-only",()=>({}));
import { MockLanguageModelV4 } from "ai/test";
import { sql, eq } from "drizzle-orm";
import { createMemoryDb } from "@/db/create";
import * as t from "@/db/schema";
import { addStudyDiagram, generateStudyQuestion, gradeStudyAnswer, revealStudyHint, saveStudyAnswer, studyPracticeScores, studyCourses } from "@/server/ai-study";
import { sealStudyTicket, openStudyTicket } from "@/server/study-ticket";
import { z } from "zod";
import { questionSchema, feedbackSchema, validateFeedback } from "@/domain/ai-study";
const question={diagram:null,answerParts:[],format:"written" as const,options:[],correctOption:null,prompt:"Differentiate $x^2$.",solution:[{title:"Apply the power rule",working:"$$2x$$"}],hint:"Use the power rule.",rubric:"2 marks for the correct derivative.",marks:2,difficulty:2 as const};
const feedback={workingReview:[{label:"Differentiate",transcription:"$2x$",status:"correct" as const,note:"Correct power rule.",correction:null,marks:2,maxMarks:2}],correctSolution:question.solution,verdict:"correct" as const,marks:2,interpretedAnswer:"2x",feedback:"Correct power rule.",nextStep:"Try the chain rule."};
function model(output:unknown){return new MockLanguageModelV4({doGenerate:async()=>({content:[{type:"text",text:JSON.stringify(output)}],finishReason:{unified:"stop",raw:undefined},usage:{inputTokens:{total:10,noCache:10,cacheRead:undefined,cacheWrite:undefined},outputTokens:{total:20,text:20,reasoning:undefined}},warnings:[]})});}
let db:Awaited<ReturnType<typeof createMemoryDb>>,userId:string,otherId:string,courseId:string,topicId:string;
beforeAll(async()=>{vi.stubEnv("AUTH_SECRET","ai-study-test-secret");db=await createMemoryDb();const r=await db.execute(sql`insert into auth.users(email) values ('ai@test.invalid'),('other-ai@test.invalid') returning id`);[userId,otherId]=(r as unknown as {rows:{id:string}[]}).rows.map(x=>x.id);const [c]=await db.insert(t.courses).values({userId,code:"MATH203",title:"Calculus"}).returning();courseId=c.id;const [topic]=await db.insert(t.syllabusTopics).values({userId,courseId,level:"topic",title:"Differentiation",status:"confirmed"}).returning();topicId=topic.id;});
afterAll(async()=>{vi.unstubAllEnvs();await (db as unknown as {$client:{close():Promise<void>}}).$client.close();});
it("protects solution tickets from tampering, cross-user access and expiry",()=>{
 const token=sealStudyTicket(userId,{solution:"secret"},"key",1000);
 expect(openStudyTicket(userId,token,"key",2000)).toEqual({solution:"secret"});
 expect(()=>openStudyTicket(otherId,token,"key",2000)).toThrow();
 expect(()=>openStudyTicket(userId,token.slice(0,-5)+"other","key",2000)).toThrow();
 expect(()=>openStudyTicket(userId,token,"key",86401000)).toThrow();
});
it("generates, grades, and saves one hinted attempt idempotently without official grades",async()=>{
 const q=await generateStudyQuestion(db,userId,{courseId,topicId,mode:"review",format:"written"},model(question));
 expect(q.prompt).toContain("$x^2$");expect(q).not.toHaveProperty("solution");
 const hinted=await revealStudyHint(userId,q.token);expect(hinted.hint).toContain("power rule");
 const result=await gradeStudyAnswer(db,userId,{token:hinted.token,answer:"2x"},model(feedback));
 expect(await db.select().from(t.questionAttempts)).toHaveLength(0);
 const saved=await saveStudyAnswer(db,userId,result.receipt);expect(saved.duplicate).toBe(false);
 expect(await saveStudyAnswer(db,userId,result.receipt)).toMatchObject({duplicate:true});
 expect(await studyPracticeScores(db,userId)).toMatchObject({[courseId]:{marks:2,totalMarks:2,answers:1}});
 const attempts=await db.select().from(t.questionAttempts).where(eq(t.questionAttempts.userId,userId));expect(attempts).toHaveLength(1);expect(attempts[0].questionId).toBeTruthy();expect(await db.select().from(t.practiceQuestions)).toHaveLength(1);expect(attempts[0]).toMatchObject({correct:true,hintLevel:"hint",topicId});
 expect(await db.select().from(t.assessmentResults)).toHaveLength(0);
 expect(await db.select().from(t.topicCoverage)).toEqual(expect.arrayContaining([expect.objectContaining({topicId,state:"practised"})]));
 expect(await db.select().from(t.topicMastery)).toEqual(expect.arrayContaining([expect.objectContaining({topicId,attemptCount:1,band:"not_enough_evidence"})]));
 const {studyStats}=await import("@/server/stats");
 const stats=await studyStats(db,userId);expect(stats.attempts.solved.reduce((a,b)=>a+b,0)).toBe(1);
 expect((await studyCourses(db,userId))[0].topics.find(t=>t.id===topicId)?.attempts).toBe(1);
 await expect(saveStudyAnswer(db,otherId,result.receipt)).rejects.toThrow();
});
it("rejects another student's course and excludes uncertain grading from progress",async()=>{
 await expect(generateStudyQuestion(db,otherId,{courseId,topicId,mode:"review",format:"written"},model(question))).rejects.toThrow("Course not found");
 const q=await generateStudyQuestion(db,userId,{courseId,topicId,mode:"exam",format:"written"},model(question));
 const result=await gradeStudyAnswer(db,userId,{token:q.token,answer:"unreadable"},model({...feedback,verdict:"uncertain",marks:0,workingReview:[{...feedback.workingReview[0],status:"unclear",transcription:"[unclear]",marks:0}]}));
 await expect(saveStudyAnswer(db,userId,result.receipt)).rejects.toThrow("Uncertain feedback");
 expect(await db.select().from(t.questionAttempts)).toHaveLength(1);
});
it("rejects inconsistent AI marks",()=>{expect(()=>validateFeedback(question,{...feedback,marks:9})).toThrow();expect(()=>validateFeedback(question,{...feedback,verdict:"partial"})).toThrow();});
it("renders fractions and matrices as accessible maths without raw HTML",async()=>{
 const React=await import("react"), {renderToStaticMarkup}=await import("react-dom/server"), {StudyMath}=await import("@/components/study-math");
 const html=renderToStaticMarkup(React.createElement(StudyMath,{text:String.raw`\[\boxed{\frac{1}{2}+\begin{pmatrix}1&2\\3&4\end{pmatrix}}\] <script>alert(1)</script>`}));
 expect(html).toContain('class="katex"');expect(html).toContain('MathML');expect(html).not.toContain('<script>');expect(html).not.toContain('katex-error');expect(html).not.toContain('stretchy fbox');
});
it("accepts image/PDF working, rejects spoofed uploads, and grades with the attachment",async()=>{
 const {validateStudyUpload}=await import("@/server/study-upload");
 const png=Uint8Array.from([137,80,78,71,13,10,26,10,1,2,3]);
 expect(validateStudyUpload("working.png","image/png",png).mediaType).toBe("image/png");
 expect(validateStudyUpload("working.pdf","application/pdf",new TextEncoder().encode("%PDF-1.7 test")).mediaType).toBe("application/pdf");
 expect(()=>validateStudyUpload("fake.png","image/png",new TextEncoder().encode("<script>"))).toThrow();
 expect(()=>validateStudyUpload("big.pdf","application/pdf",new Uint8Array(3*1024*1024+1))).toThrow();
 const q=await generateStudyQuestion(db,userId,{courseId,topicId,mode:"review",format:"written"},model(question));
 let sawFile=false;
 const grader=new MockLanguageModelV4({doGenerate:async options=>{
   sawFile=JSON.stringify(options.prompt).includes('image/png');
   return {content:[{type:"text",text:JSON.stringify(feedback)}],finishReason:{unified:"stop",raw:undefined},usage:{inputTokens:{total:10,noCache:10,cacheRead:undefined,cacheWrite:undefined},outputTokens:{total:20,text:20,reasoning:undefined}},warnings:[]};
 }});
 const result=await gradeStudyAnswer(db,userId,{token:q.token,answer:"",attachment:{name:"working.png",mediaType:"image/png",data:png}},grader);
 expect(sawFile).toBe(true);expect(result.feedback.interpretedAnswer).toBe("2x");
});
it("shows real assessment history and avoids repeat topics during a diagnostic",async()=>{
 const courses=await studyCourses(db,userId);expect(courses[0].topics.find(t=>t.id===topicId)).toMatchObject({attempts:1});expect(courses[0].topics[0].lastAssessed).toBeTruthy();
 const [fresh]=await db.insert(t.syllabusTopics).values({userId,courseId,level:"topic",title:"One-sided limits",status:"confirmed"}).returning();
 const q=await generateStudyQuestion(db,userId,{courseId,mode:"diagnostic",format:"written"},model(question));expect(q.topicId).toBe(fresh.id);
 await expect(generateStudyQuestion(db,userId,{courseId,mode:"diagnostic",excludedTopicIds:[fresh.id]},model(question))).rejects.toThrow("Diagnostic complete");
});
it("grades multiple choice immediately, reveals the correct option, and accumulates saved marks",async()=>{
 const mcq={...question,format:"mcq",options:[{id:"A",text:"$x$"},{id:"B",text:"$x^2$"},{id:"C",text:"$2x$"},{id:"D",text:"$2$"}],correctOption:"C"};
 const q=await generateStudyQuestion(db,userId,{courseId,topicId,mode:"review",format:"mcq"},model(mcq));expect(q.options).toHaveLength(4);expect(q).not.toHaveProperty("correctOption");
 const result=await gradeStudyAnswer(db,userId,{token:q.token,answer:"A"});expect(result.correctOption).toBe("C");expect(result.feedback).toMatchObject({verdict:"incorrect",marks:0});
 await saveStudyAnswer(db,userId,result.receipt);
 const retry=await gradeStudyAnswer(db,userId,{token:q.token,answer:"C"});expect(await saveStudyAnswer(db,userId,retry.receipt)).toMatchObject({duplicate:true});
 expect(await studyPracticeScores(db,userId)).toMatchObject({[courseId]:{marks:2,totalMarks:4,answers:2}});
});

it("requires every generated question field for strict provider schemas",()=>{const schema=z.toJSONSchema(questionSchema,{io:"input"});expect(schema.required).toEqual(expect.arrayContaining(Object.keys(schema.properties ?? {})));});

it("rejects duplicated credit and unsupported marks in annotated working",()=>{
 const step=feedback.workingReview[0];
 for(const workingReview of [[step,step],[{...step,marks:1}],[{...step,status:"incorrect" as const}],[{...step,status:"unclear" as const,marks:0}]]) expect(()=>validateFeedback(question,{...feedback,workingReview})).toThrow("inconsistent");
});
it("returns a corrected solution alongside errors and method marks in photo working",async()=>{
 const q=await generateStudyQuestion(db,userId,{courseId,topicId,mode:"review",format:"written"},model(question));
 const partial={...feedback,verdict:"partial",marks:1,interpretedAnswer:"$2x^2$",workingReview:[
 {label:"Power rule",transcription:"$2x$",status:"correct",note:"You used the power rule correctly.",correction:null,marks:1,maxMarks:1},
 {label:"Final answer",transcription:"$2x^2$",status:"incorrect",note:"The exponent decreases by one.",correction:"$2x$",marks:0,maxMarks:1}],correctSolution:[{title:"Reduce the exponent",working:"$$\\frac{d}{dx}x^2=2x$$"}]};
 const result=await gradeStudyAnswer(db,userId,{token:q.token,answer:"2x, then 2x squared"},model(partial));
 expect(result.feedback.workingReview.map(s=>s.status)).toEqual(["correct","incorrect"]);
 expect(result.solution).toEqual(partial.correctSolution);
 const React=await import("react"),{renderToStaticMarkup}=await import("react-dom/server"),{MarkedWorking}=await import("@/components/marked-working");
 const html=renderToStaticMarkup(React.createElement(MarkedWorking,{feedback:result.feedback,uploaded:true}));
 expect(html).toContain("notia-marked-incorrect");expect(html).toContain("1 / 1 mark");expect(html).toContain("Correction");expect(html).toContain("MathML");
});
it("requires all marking fields in the strict provider schema",()=>{const schema=z.toJSONSchema(feedbackSchema,{io:"input"});expect(schema.required).toEqual(expect.arrayContaining(Object.keys(schema.properties ?? {})));});
it("keeps older unannotated receipts saveable after the marking update",async()=>{
 const q=await generateStudyQuestion(db,userId,{courseId,topicId,mode:"review",format:"written"},model(question));
 const ticket=openStudyTicket(userId,q.token,"ai-study-test-secret");
 const legacy={verdict:"correct",marks:2,interpretedAnswer:"2x",feedback:"Correct.",nextStep:"Continue."};
 const receipt=sealStudyTicket(userId,{ticket,answer:"2x",feedback:legacy,occurredAt:new Date().toISOString()},"ai-study-test-secret");
 await expect(saveStudyAnswer(db,userId,receipt)).resolves.toMatchObject({duplicate:false});
});
it("renders a fraction even when the provider used a JSON form-feed escape",async()=>{
 const React=await import("react"),{renderToStaticMarkup}=await import("react-dom/server"),{StudyMath}=await import("@/components/study-math");
 const html=renderToStaticMarkup(React.createElement(StudyMath,{text:"$$\frac{2-6}{2}$$"}));
 expect(html).toContain("<mfrac>");expect(html).not.toContain("katex-error");
});
it("keeps separately labelled answers together with their marks when saved",async()=>{
 const parts=[{id:"derivative",label:"Derivative",kind:"math" as const},{id:"domain",label:"Domain",kind:"math" as const}];
 const multi={...question,answerParts:parts,prompt:"Differentiate $x^2$ and state its domain.",marks:3,rubric:"2 marks for derivative, 1 mark for domain."};
 const q=await generateStudyQuestion(db,userId,{courseId,topicId,mode:"review",format:"written"},model(multi));
 expect(q.answerParts).toEqual(parts);
 const graded={...feedback,marks:3,interpretedAnswer:"Derivative: $2x$; Domain: $\\mathbb{R}$",workingReview:[feedback.workingReview[0],{...feedback.workingReview[0],label:"Domain",transcription:"$\\mathbb{R}$",marks:1,maxMarks:1}],correctSolution:[...question.solution,{title:"Domain",working:"$x\\in\\mathbb{R}$"}]};
 const result=await gradeStudyAnswer(db,userId,{token:q.token,answer:"Derivative: $2x$\nDomain: $\\mathbb{R}$"},model(graded));
 await saveStudyAnswer(db,userId,result.receipt);
 const events=await db.select().from(t.learningEvents).where(eq(t.learningEvents.userId,userId));
 expect(events.find(e=>e.eventKey===q.id)?.payload).toMatchObject({attempts:[{marks:3,totalMarks:3,workingReview:graded.workingReview}]});
 expect(await db.select().from(t.assessmentResults)).toHaveLength(0);
});
it("verifies the deployment save pipeline and rolls every verification record back",async()=>{
 const {verifyLearningPersistence}=await import("@/server/verify-learning-persistence");
 const beforeEvents=await db.select().from(t.learningEvents),beforeAttempts=await db.select().from(t.questionAttempts),beforeMastery=await db.select().from(t.topicMastery);
 await verifyLearningPersistence(db);
 expect(await db.select().from(t.learningEvents)).toEqual(beforeEvents);
 expect(await db.select().from(t.questionAttempts)).toEqual(beforeAttempts);
 expect(await db.select().from(t.topicMastery)).toEqual(beforeMastery);
});
it("averages saved exam-style work and mock papers without counting reviews or changing official grades",async()=>{
 const {examPracticeScores}=await import("@/server/exam-practice");
 const before=(await examPracticeScores(db,userId))[courseId];const priorMarks=before?.marks ?? 0,priorTotal=before?.totalMarks ?? 0;
 const q=await generateStudyQuestion(db,userId,{courseId,topicId,mode:"exam",format:"written"},model(question));
 const result=await gradeStudyAnswer(db,userId,{token:q.token,answer:"2x"},model(feedback));await saveStudyAnswer(db,userId,result.receipt);await saveStudyAnswer(db,userId,result.receipt);
 await db.insert(t.practiceExams).values({userId,courseId,name:"Mock final",takenOn:"2026-11-22",marks:70,totalMarks:100});
 const score=(await examPracticeScores(db,userId))[courseId];
 expect(score.marks-priorMarks).toBe(72);expect(score.totalMarks-priorTotal).toBe(102);expect(score.papers).toBe(1);
 expect(await db.select().from(t.assessments).where(eq(t.assessments.courseId,courseId))).toHaveLength(0);
 expect(await db.select().from(t.assessmentResults)).toHaveLength(0);
});
it("records I don't know for written and multiple choice without calling the grader or saving retries twice",async()=>{
 const before=(await studyPracticeScores(db,userId))[courseId];
 const unavailable=new MockLanguageModelV4({doGenerate:async()=>{throw new Error("The model must not be called for I don't know");}});
 for(const format of ["written","mcq"] as const){
  const proposed=format==="mcq" ? {...question,format,options:[{id:"A",text:"$2x$"},{id:"B",text:"$x$"},{id:"C",text:"$2$"},{id:"D",text:"$x^2$"}],correctOption:"A" as const} : question;
  const q=await generateStudyQuestion(db,userId,{courseId,topicId,mode:"diagnostic",format},model(proposed));
  const result=await gradeStudyAnswer(db,userId,{token:q.token,answer:"",dontKnow:true},unavailable);
  expect(result).toMatchObject({dontKnow:true,feedback:{marks:0,verdict:"incorrect"},solution:question.solution});
  await saveStudyAnswer(db,userId,result.receipt);expect(await saveStudyAnswer(db,userId,result.receipt)).toMatchObject({duplicate:true});
  const [event]=await db.select().from(t.learningEvents).where(eq(t.learningEvents.eventKey,q.id));
  expect((event.payload as {attempts:unknown[]}).attempts[0]).toMatchObject({responseKind:"dont_know",marks:0,studentAnswer:"I don't know yet."});
 }
 const after=(await studyPracticeScores(db,userId))[courseId];expect(after.answers-before.answers).toBe(2);expect(after.marks-before.marks).toBe(0);expect(after.totalMarks-before.totalMarks).toBe(4);
});
it("keeps marks earned with notes while excluding those answers from independent mastery",async()=>{
 const [topic]=await db.insert(t.syllabusTopics).values({userId,courseId,level:"topic",title:"Notes-assisted practice",status:"confirmed"}).returning();
 const q=await generateStudyQuestion(db,userId,{courseId,topicId:topic.id,mode:"review",format:"written"},model(question));
 const result=await gradeStudyAnswer(db,userId,{token:q.token,answer:"2x",notesUsed:true},model(feedback));
 expect(result.notesUsed).toBe(true);await saveStudyAnswer(db,userId,result.receipt);
 const [attempt]=await db.select().from(t.questionAttempts).where(eq(t.questionAttempts.topicId,topic.id));expect(attempt).toMatchObject({correct:true,hintLevel:"hint"});
 const [event]=await db.select().from(t.learningEvents).where(eq(t.learningEvents.eventKey,q.id));expect((event.payload as {attempts:unknown[]}).attempts[0]).toMatchObject({notesUsed:true,marks:2,totalMarks:2,responseKind:"answer"});
 const {computeMastery}=await import("@/domain/mastery");expect(computeMastery([{correct:true,hintLevel:"hint",difficulty:2,attemptedAt:new Date()}]).independentCorrect).toBe(0);
 const [coverage]=await db.select().from(t.topicCoverage).where(eq(t.topicCoverage.topicId,topic.id));expect(coverage.state).not.toBe("independently_tested");
});
it("continues diagnostics with untested topics after saved answers and completes when none remain",async()=>{
 const [c]=await db.insert(t.courses).values({userId,code:"FLOW203",title:"Diagnostic flow"}).returning();
 await db.insert(t.syllabusTopics).values(["First skill","Second skill"].map(title=>({userId,courseId:c.id,level:"topic",title,status:"confirmed"})));
 const first=await generateStudyQuestion(db,userId,{courseId:c.id,mode:"diagnostic",unassessedOnly:true,format:"written"},model(question));
 const graded=await gradeStudyAnswer(db,userId,{token:first.token,answer:"",dontKnow:true});await saveStudyAnswer(db,userId,graded.receipt);
 // Even a new run without a client exclusion list must use the remaining untested topic.
 const second=await generateStudyQuestion(db,userId,{courseId:c.id,mode:"diagnostic",unassessedOnly:true,format:"written"},model(question));expect(second.topicId).not.toBe(first.topicId);
 const answer=await gradeStudyAnswer(db,userId,{token:second.token,answer:"2x",notesUsed:true},model(feedback));await saveStudyAnswer(db,userId,answer.receipt);
 await expect(generateStudyQuestion(db,userId,{courseId:c.id,mode:"diagnostic",unassessedOnly:true,format:"written"},model(question))).rejects.toThrow("Diagnostic complete:");
 expect((await studyCourses(db,userId)).find(x=>x.id===c.id)?.topics.every(x=>x.attempts===1)).toBe(true);
});
it("generates, independently verifies, grades and preserves necessary question diagrams",async()=>{
 const diagram={kind:"graph",caption:"Position increases from 0 m at 0 s to 8 m at 4 s.",xLabel:"Time (s)",yLabel:"Position (m)",xMin:0,xMax:4,yMin:0,yMax:10,paths:[{points:[{x:0,y:0},{x:4,y:8}],style:"line",label:""}],circles:[],labels:[]};
 const proposed={...question,diagram,prompt:"Using the position–time graph, find the speed.",solution:[{title:"Read the slope",working:"$v=8/4=2\\,\\mathrm{m/s}$"}]};
 const q=await generateStudyQuestion(db,userId,{courseId,topicId,mode:"review",format:"written"},model(proposed));expect(q.diagram).toEqual(diagram);
 const ticket=openStudyTicket(userId,q.token,"ai-study-test-secret") as {question:{diagram:unknown}};expect(ticket.question.diagram).toEqual(diagram);
 const result=await gradeStudyAnswer(db,userId,{token:q.token,answer:"",dontKnow:true});await saveStudyAnswer(db,userId,result.receipt);
 const [event]=await db.select().from(t.learningEvents).where(eq(t.learningEvents.eventKey,q.id));expect(event.payload).toMatchObject({attempts:[{diagram,marks:0}]});
});

it('keeps guided answers, hints, formulas and revealed solutions out of learning evidence',async()=>{
 const snapshot=async()=>({events:await db.select().from(t.learningEvents),attempts:await db.select().from(t.questionAttempts),mastery:await db.select().from(t.topicMastery),coverage:await db.select().from(t.topicCoverage),grades:await db.select().from(t.assessmentResults),scores:await studyPracticeScores(db,userId)});
 const before=await snapshot();
 const q=await generateStudyQuestion(db,userId,{courseId,topicId,mode:'guided',format:'written'},model(question));
 const hinted=await revealStudyHint(userId,q.token);expect(hinted.hint).toBe(question.hint);
 const {revealStudyFormulas}=await import('@/server/ai-study');
 expect(await revealStudyFormulas(db,userId,q.token,model('Power rule: $nx^{n-1}$'))).toContain('Power rule');
 const checked=await gradeStudyAnswer(db,userId,{token:hinted.token,answer:'2x'},model(feedback));
 await expect(saveStudyAnswer(db,userId,checked.receipt)).rejects.toThrow('Guided practice does not update');
 const revealed=await gradeStudyAnswer(db,userId,{token:q.token,answer:'',dontKnow:true});expect(revealed.solution).toEqual(question.solution);
 await expect(saveStudyAnswer(db,userId,revealed.receipt)).rejects.toThrow('Guided practice does not update');
 expect(await snapshot()).toEqual(before);
});

it('restricts a mixed diagnostic to the selected owned topics and finishes without repeats',async()=>{
 const [c]=await db.insert(t.courses).values({userId,code:'SELECT',title:'Selected-topic verification'}).returning();
 const selection=await db.insert(t.syllabusTopics).values(['Forces','Energy','Momentum'].map(title=>({userId,courseId:c.id,level:'topic',title,status:'confirmed'}))).returning();
 const ids=selection.slice(0,2).map(t=>t.id);
 const first=await generateStudyQuestion(db,userId,{courseId:c.id,topicIds:ids,mode:'diagnostic',unassessedOnly:false,format:'written'},model(question));expect(ids).toContain(first.topicId);
 const second=await generateStudyQuestion(db,userId,{courseId:c.id,topicIds:ids,excludedTopicIds:[first.topicId],mode:'diagnostic',unassessedOnly:false,format:'written'},model(question));expect(ids).toContain(second.topicId);expect(second.topicId).not.toBe(first.topicId);
 await expect(generateStudyQuestion(db,userId,{courseId:c.id,topicIds:ids,excludedTopicIds:[first.topicId,second.topicId],mode:'diagnostic',unassessedOnly:false,format:'written'},model(question))).rejects.toThrow('Diagnostic complete');
 await expect(generateStudyQuestion(db,userId,{courseId:c.id,topicIds:[ids[0],topicId],mode:'diagnostic',format:'written'},model(question))).rejects.toThrow('from this course only');
});
it('honours requested difficulty in the generation schema and signed question',async()=>{
 const hard={...question,difficulty:3,marks:6};const q=await generateStudyQuestion(db,userId,{courseId,topicId,mode:'diagnostic',difficulty:'challenge',format:'written'},model(hard));
 expect(openStudyTicket(userId,q.token,'ai-study-test-secret')).toMatchObject({question:{difficulty:3,marks:6}});
 await expect(generateStudyQuestion(db,userId,{courseId,topicId,mode:'diagnostic',difficulty:'challenge',format:'written'},model(question))).rejects.toThrow();
});
it('rotates away from recently used approaches and provides recent questions to generation',async()=>{
 const {QUESTION_APPROACHES}=await import('@/domain/ai-study');let sawHistory=false;
 const generator=new MockLanguageModelV4({doGenerate:async options=>{sawHistory=JSON.stringify(options.prompt).includes('A block with an unchanged force setup');return {content:[{type:'text',text:JSON.stringify(question)}],finishReason:{unified:'stop',raw:undefined},usage:{inputTokens:{total:10,noCache:10,cacheRead:undefined,cacheWrite:undefined},outputTokens:{total:20,text:20,reasoning:undefined}},warnings:[]};}});
 const q=await generateStudyQuestion(db,userId,{courseId,topicId,mode:'guided',format:'written',recentQuestions:['A block with an unchanged force setup'],excludedApproaches:QUESTION_APPROACHES.slice(0,-1)},generator);expect(q.approach).toBe(QUESTION_APPROACHES.at(-1));expect(sawHistory).toBe(true);
});

it("adds a missing diagram without replacing the question, answer identity, hints or progress",async()=>{
 const q=await generateStudyQuestion(db,userId,{courseId,topicId,mode:"guided",format:"written"},model(question));
 const hinted=await revealStudyHint(userId,q.token);
 const diagram={kind:"illustration",caption:"Two masses joined over a pulley.",xLabel:"",yLabel:"",xMin:0,xMax:10,yMin:0,yMax:10,paths:[{style:"line",label:"",points:[{x:2,y:2},{x:2,y:8},{x:8,y:8},{x:8,y:2}]}],circles:[{x:5,y:8,r:1,filled:false,label:"Pulley"}],labels:[]};
 const before=await db.select().from(t.questionAttempts);
 const enriched=await addStudyDiagram(db,userId,hinted.token,model(diagram));
 const old=openStudyTicket(userId,hinted.token,process.env.AUTH_SECRET!) as Record<string,unknown>;
 const next=openStudyTicket(userId,enriched.token,process.env.AUTH_SECRET!) as Record<string,unknown>;
 expect(next).toEqual({...old,question:{...(old.question as object),diagram}});
 expect(await db.select().from(t.questionAttempts)).toEqual(before);
 await expect(addStudyDiagram(db,otherId,hinted.token,model(diagram))).rejects.toThrow();
});
