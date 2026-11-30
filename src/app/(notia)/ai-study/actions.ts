"use server";
import {generateExamPaper,saveExamDraft,gradeExamQuestion,finishExamPaper} from "@/server/exam-papers";
import { revalidatePath } from "next/cache";
import { MAX_STUDY_UPLOAD, validateStudyUpload } from "@/server/study-upload";
import { requireUser } from "@/server/auth";
import { getDb } from "@/db/client";
import { addStudyDiagram, explainStudyFeedback, generateStudyQuestion, gradeStudyAnswer, revealStudyHint, revealStudyFormulas, saveStudyAnswer } from "@/server/ai-study";
async function run<T>(work:(userId:string)=>Promise<T>) {
  const user=await requireUser();
  try { return {ok:true as const,data:await work(user.id)}; }
  catch(error) {
    // Provider bodies may contain request data; return only known application messages.
    const message=error instanceof Error ? error.message : "";
    const safe=/^(Guided practice|AI study needs|Choose a confirmed|Course not found|This question has expired|Uncertain feedback|The feedback was inconsistent|Hourly connection limit|Upload a|Enter an answer|Diagnostic complete|Choose one of|The generated question|The generated exam|Exam paper|Exam question|Grade every|Your answer changed|Choose a course|Invalid exam)/.test(message);
    const status=error && typeof error==="object" && "statusCode" in error ? Number(error.statusCode) : 0;
    const fallback=status===401 ? "The server AI credential was rejected. Update the local API key and restart Notia." : status===429 ? "The AI provider has reached a request or usage limit. Please try again shortly." : status===400 || (error instanceof Error && error.name.includes("NoObjectGenerated")) ? "The AI response did not match the question format. Please generate another question." : "The AI request was interrupted. Please retry this question.";
    return {ok:false as const,error:safe ? message : fallback,code:message.startsWith("Diagnostic complete:") ? "diagnostic_complete" as const : "request_failed" as const};
  }
}
export async function newQuestion(input:unknown) { return run(async id=>generateStudyQuestion(await getDb(),id,input)); }
export async function getDiagram(token:string) { return run(async id=>addStudyDiagram(await getDb(),id,token)); }
export async function getHint(token:string) { return run(id=>revealStudyHint(id,token)); }
export async function getFormulas(token:string) { return run(async id=>revealStudyFormulas(await getDb(),id,token)); }
export async function checkAnswer(form:FormData) { return run(async id=>{
  const file=form.get("attachment");
  let attachment;
  if(file instanceof File && file.size) {
    if(file.size>MAX_STUDY_UPLOAD) throw new Error("Upload a file smaller than 3 MB.");
    attachment=validateStudyUpload(file.name,file.type,new Uint8Array(await file.arrayBuffer()));
  }
  return gradeStudyAnswer(await getDb(),id,{token:form.get("token"),answer:form.get("answer"),hintUsed:form.get("hintUsed")==="true",notesUsed:form.get("notesUsed")==="true",dontKnow:form.get("dontKnow")==="true",attachment});
}); }
export async function askFollowUp(input:unknown) { return run(async id=>explainStudyFeedback(await getDb(),id,input)); }
export async function saveAnswer(receipt:string) { return run(async id=>{
  const result=await saveStudyAnswer(await getDb(),id,receipt);
  // Saving evidence must not invalidate the active question's layout or client state.
  for(const path of ["/","/progress","/courses","/practice","/archive"]) revalidatePath(path);
  return result;
}); }

export async function newExamPaper(input:unknown){return run(async id=>generateExamPaper(await getDb(),id,input));}
export async function savePaperAnswers(paperId:string,input:unknown){return run(async id=>saveExamDraft(await getDb(),id,paperId,input));}
export async function gradePaperItem(form:FormData){return run(async id=>{const file=form.get('attachment');const attachment=file instanceof File&&file.size?validateStudyUpload(file.name,file.type,new Uint8Array(await file.arrayBuffer())):undefined;await gradeExamQuestion(await getDb(),id,String(form.get('paperId')),String(form.get('questionId')),attachment);});}
export async function submitExamPaper(paperId:string){return run(async id=>{const result=await finishExamPaper(await getDb(),id,paperId);for(const path of ['/','/progress','/practice','/grades','/archive'])revalidatePath(path);return result;});}
