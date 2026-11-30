import Link from "next/link";
import type {ExamPracticeScore} from "@/server/exam-practice";
export function ExamPracticeGrade({score,courseId}:{score:ExamPracticeScore|undefined;courseId:string}){
 const percent=score ? Math.round(score.marks/score.totalMarks*100) : null;
 return <section className="notia-exam-practice-grade" aria-label="Exam practice average"><div><h3>Exam practice average</h3><p>Marks-weighted practice · Not your official final grade</p></div><div><strong>{percent===null ? "Not scored yet" : `${percent}%`}</strong>{score&&<p>{score.marks}/{score.totalMarks} marks · {score.questions} AI exam {score.questions===1 ? "question" : "questions"} · {score.papers} mock {score.papers===1 ? "paper" : "papers"}</p>}</div><Link className="notia-secondary-action" href={`/ai-study?course=${courseId}&mode=exam`}>Practise for final →</Link></section>;
}
