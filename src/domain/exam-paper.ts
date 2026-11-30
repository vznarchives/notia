import {z} from 'zod';
import {questionSchema,feedbackSchema,type StudyQuestion,type StudyFeedback} from './ai-study';
export const paperLength=z.enum(['full','short']);
export const examDraftSchema=z.object({math:z.string().max(4000).default(''),parts:z.record(z.string().max(40),z.string().max(1500)).default({}),working:z.string().max(3000).default(''),notesUsed:z.boolean().default(false),dontKnow:z.boolean().default(false)});
export type ExamDraft=z.infer<typeof examDraftSchema>;
export type StoredExamQuestion={id:string;topicId:string;topicLabel:string;question:StudyQuestion};
export type GradedExamAnswer={hash:string;draftHash:string;answer:string;feedback:StudyFeedback;receipt:string;notesUsed:boolean;dontKnow:boolean};
export type PublicExamQuestion={id:string;topicId:string;topicLabel:string;question:Omit<StudyQuestion,'correctOption'|'solution'|'rubric'|'hint'>;result:StudyFeedback|null};
export type PublicExamPaper={id:string;courseId:string;courseCode:string;title:string;status:string;durationMin:number;totalMarks:number;instructions:string;createdAt:string;submittedAt:string|null;marks:number|null;questions:PublicExamQuestion[];drafts:Record<string,ExamDraft>};
export const generatedPaperSchema=z.object({title:z.string().min(1).max(120),instructions:z.string().min(1).max(1200),questions:z.array(z.object({topicId:z.string().uuid(),question:questionSchema})).min(4).max(20)});
export const storedExamQuestionSchema=z.object({id:z.string().uuid(),topicId:z.string().uuid(),topicLabel:z.string(),question:questionSchema});
export const gradedExamAnswerSchema=z.object({hash:z.string(),draftHash:z.string(),answer:z.string(),feedback:feedbackSchema,receipt:z.string(),notesUsed:z.boolean(),dontKnow:z.boolean()});
export function examAnswerText(q:StoredExamQuestion,draft:ExamDraft){if(q.question.format==='mcq')return draft.math.trim();return [q.question.answerParts.length ? q.question.answerParts.map(p=>`${p.label}: ${draft.parts[p.id]?.trim() ? (p.kind==='math'?`$$${draft.parts[p.id]}$$`:draft.parts[p.id]):'[not answered]'}`).join('\n\n'):draft.math?`$$${draft.math}$$`:'',draft.working].filter(Boolean).join('\n\n').slice(0,4000);}
export function examDraftHasAnswer(d:ExamDraft){return !!(d.math.trim()||d.working.trim()||Object.values(d.parts).some(x=>x.trim()));}
