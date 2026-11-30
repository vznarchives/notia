import { z } from "zod";
import {studyDiagramSchema,validateStudyDiagram} from "./study-diagram";
export const studyMode = z.enum(["diagnostic", "review", "guided", "exam"]);
export type StudyMode = z.infer<typeof studyMode>;
export const QUESTION_APPROACHES=["conceptual_prediction","reverse_problem","error_analysis","multi_stage","representation","parameters","comparison","constraints"] as const;
export const STUDY_MODES = [
  { id: "diagnostic" as const, title: "Diagnostic", description: "Find gaps across your syllabus." },
  { id: "review" as const, title: "Topic review", description: "Practise one topic, with hints." },
  { id: "guided" as const, title: "Guided practice", description: "Learn with hints, formulas and full solutions. Nothing counts toward Progress." },
  { id: "exam" as const, title: "Final-exam style", description: "A complete mock paper, saved with its grading." },
];
export const questionSchema = z.object({
  diagram:studyDiagramSchema.nullable().describe("Only when necessary to understand the problem: a labelled graph or physics/geometry illustration. Otherwise null."),
  format:z.enum(["written","mcq"]),
  options:z.array(z.object({id:z.enum(["A","B","C","D"]),text:z.string().min(1).max(800)})).max(4),
  correctOption:z.enum(["A","B","C","D"]).nullable(),
  answerParts:z.array(z.object({id:z.string().min(1).max(40),label:z.string().min(1).max(80),kind:z.enum(["math","text"])})).max(6),
  prompt: z.string().min(1).max(4000),
  solution: z.array(z.object({title:z.string().min(1).max(100),working:z.string().min(1).max(500)})).min(1).max(6),
  hint: z.string().min(1).max(1000),
  rubric: z.string().min(1).max(2000),
  marks: z.number().int().min(1).max(20),
  difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]),
});
export const workingReviewSchema=z.array(z.object({
  label:z.string().min(1).max(100),
  transcription:z.string().min(1).max(1000).describe("Student working in Markdown: enclose ALL mathematical expressions in $...$ or $$...$$. Never return bare LaTeX. Preserve the student’s mistakes."),
  status:z.enum(["correct","partial","incorrect","unclear","neutral"]),
  note:z.string().max(500),
  correction:z.string().max(1000).nullable().describe("Corrected version in Markdown with $...$ or $$...$$ around all mathematics; null if unnecessary."),
  marks:z.number().min(0).max(20),
  maxMarks:z.number().min(0).max(20),
})).max(20);
export const feedbackSchema = z.object({
  workingReview:workingReviewSchema,
  correctSolution:questionSchema.shape.solution,
  verdict: z.enum(["correct", "partial", "incorrect", "uncertain"]),
  marks: z.number().min(0).max(20),
  feedback: z.string().min(1).max(900),
  interpretedAnswer: z.string().min(1).max(1500),
  nextStep: z.string().min(1).max(500),
});
export type StudyQuestion = z.infer<typeof questionSchema>;
export type StudyFeedback = z.infer<typeof feedbackSchema>;
export type StudyCourse = { id: string; code: string; title: string; topics: {id: string; label: string; examinable: boolean; confirmed: boolean; attempts:number; lastAssessed:string|null; band:string; masteryScore?:number|null; incorrectAttempts?:number; assistedAttempts?:number; independentCorrect?:number}[] };
export function validateFeedback(question: StudyQuestion, feedback: StudyFeedback) {
  if (feedback.marks > question.marks || (feedback.verdict === "incorrect" && feedback.marks !== 0) || (feedback.verdict === "correct" && feedback.marks !== question.marks) || (feedback.verdict === "partial" && (feedback.marks <= 0 || feedback.marks >= question.marks))) {
    throw new Error("The feedback was inconsistent. Please check your answer again.");
  }
  if(feedback.workingReview.length){
    const earned=feedback.workingReview.reduce((sum,step)=>sum+step.marks,0),possible=feedback.workingReview.reduce((sum,step)=>sum+step.maxMarks,0);
    const inconsistent=feedback.workingReview.some(step=>step.marks>step.maxMarks || (["incorrect","unclear","neutral"].includes(step.status) && step.marks!==0) || (step.status==="neutral" && step.maxMarks!==0) || (step.status==="correct" && step.marks!==step.maxMarks));
    if(inconsistent || Math.abs(earned-feedback.marks)>.001 || Math.abs(possible-question.marks)>.001 || (feedback.workingReview.some(s=>s.status==="unclear") && feedback.verdict!=="uncertain")) throw new Error("The feedback was inconsistent. Please check your answer again.");
  }
  return feedback;
}

export function validateStudyQuestion(question:StudyQuestion){
 if(question.diagram)validateStudyDiagram(question.diagram);
 if(question.format==="mcq" ? question.options.length!==4 || new Set(question.options.map(o=>o.id)).size!==4 || !question.correctOption : question.options.length!==0 || question.correctOption!==null) throw new Error("The generated question was incomplete. Try another question.");
 return question;
}
export interface PracticeScore {marks:number;totalMarks:number;answers:number}
