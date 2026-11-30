import { ExamGradeCard, type ExamGrade } from "./exam-grade-card";
import type { GradeModel } from "@/server/grades";
export function ExamGradeSection({model,timezone}:{model:GradeModel;timezone:string}) {
  return <div className="notia-exam-grade-groups">{[{kind:"midterm",title:"Midterm grades"},{kind:"final",title:"Final exam grade"}].map(group=>{
    const exams=model.assessments.filter(a=>a.kind===group.kind);
    return <section key={group.kind} aria-label={group.title}><h3>{group.title}</h3>{exams.length ? exams.map(a=>{const r=model.resultBy.get(a.id);const exam:ExamGrade={id:a.id,title:a.title,kind:a.kind,date:a.dueAt ? a.dueAt.toLocaleDateString("en-CA",{month:"short",day:"numeric",year:"numeric",timeZone:timezone}) : "Date not set",maxPoints:a.maxPoints,result:r ? {score:r.score,maxPoints:r.maxPoints,status:r.status,verified:r.verified} : null};return <ExamGradeCard key={`${a.id}:${r?.score}:${r?.maxPoints}:${r?.status}`} exam={exam}/>;}) : <p className="notia-exam-grade-empty">No {group.kind==="midterm" ? "midterm" : "final exam"} added yet. Add it in the course’s assessment list.</p>}</section>;
  })}</div>;
}
