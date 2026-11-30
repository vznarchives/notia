import { StudyWorkspaceTabs } from "@/notia/workspace-tabs";
import { getDb } from "@/db/client";
import { requireUser } from "@/server/auth";
import { aiStudyConfigured, studyCourses, studyPracticeScores } from "@/server/ai-study";
import { NxPage, NxTabs, PageHeader } from "@/notia/page-header";
import { StudyRoom } from "./study-room";
import "katex/dist/katex.min.css";
import "./study-room.css";
export const maxDuration=300;
export const metadata={title:"Study"};
export default async function AIStudyPage({searchParams}:{searchParams:Promise<{course?:string;topic?:string;topics?:string;mode?:string}>}) {
  const user=await requireUser(),db=await getDb(),[courses,scores]=await Promise.all([studyCourses(db,user.id),studyPracticeScores(db,user.id)]),sp=await searchParams;
  const course=courses.find(c=>c.id===sp.course || c.topics.some(t=>t.id===sp.topic)) ?? courses[0];
  return <div className="notia-ai-page"><NxPage header={<PageHeader eyebrow="Study" title="Study" context="Choose a subject and topic, then start practising."/>}>
    <div className="notia-study-navigation"><StudyWorkspaceTabs active="ai"/>
    <div className="notia-ai-subject-tabs"><NxTabs label="Study subjects" active={course?.id ?? ""} tabs={courses.map(c=>({key:c.id,label:c.code,href:`/ai-study?course=${c.id}${sp.mode==="guided" ? "&mode=guided" : ""}`}))}/></div></div>
    <StudyRoom key={`${sp.course ?? ""}:${sp.topic ?? ""}:${sp.topics ?? ""}:${sp.mode ?? ""}`} courses={courses} scores={scores} initialCourse={course?.id ?? ""} initialTopic={sp.topic ?? ""} initialTopics={sp.topics?.split(",").filter(Boolean)??[]} initialMode={sp.mode==="guided" ? "guided" : sp.mode==="exam" ? "exam" : sp.mode==="review" || sp.topic ? "review" : "diagnostic"} configured={aiStudyConfigured()}/>
  </NxPage></div>;
}
