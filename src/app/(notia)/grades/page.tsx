import {examPracticeScores} from "@/server/exam-practice";
import {ExamPracticeGrade} from "@/components/exam-practice-grade";
import { CourseWorkspaceTabs } from "@/notia/workspace-tabs";
import Link from "next/link";
import { and, asc, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { courseGrades } from "@/server/grades";
import { NxPage, PageHeader } from "@/notia/page-header";
import { neededShort, pct } from "@/notia/grade-text";
import { ExamGradeSection } from "@/components/exam-grade-section";
export const metadata={title:"Grades"};
export default async function GradesPage(){
  const user=await requireUser(),db=await getDb();
  const courses=await db.select().from(t.courses).where(and(eq(t.courses.userId,user.id),isNull(t.courses.archivedAt))).orderBy(asc(t.courses.code));
  const practice=await examPracticeScores(db,user.id);
  const rows=await Promise.all(courses.map(async c=>({c,g:await courseGrades(db,user.id,c.id)})));
  return <NxPage header={<PageHeader eyebrow="Official results" title="Grades" context="Your course results, with midterms and finals kept clearly in view."/>}>
    <CourseWorkspaceTabs active="grades"/>
    <div className="notia-grades-overview">{rows.map(({c,g})=><section key={c.id} className="notia-grade-course"><header><div><h2>{c.code}</h2><p>{c.title}</p></div><Link href={`/grades/${c.id}#assessments`} className="notia-secondary-action">All assessments →</Link></header><dl className="notia-grade-summary"><div><dt>Current average</dt><dd>{g.analysis.gradedToDate===null ? "Not recorded" : pct(g.analysis.gradedToDate)}</dd></div><div><dt>Target</dt><dd>{g.target}%</dd></div><div><dt>Needed on remaining work</dt><dd>{g.analysis.gradedToDate===null ? "Add a grade first" : neededShort(g.needed)}</dd></div></dl><ExamGradeSection model={g.model} timezone={user.timezone}/><ExamPracticeGrade score={practice[c.id]} courseId={c.id}/></section>)}{!rows.length && <div className="nx-card p-6">Add a course to start tracking grades. <Link href="/courses/new">Add course →</Link></div>}</div>
    <details className="notia-help"><summary>How grades are calculated</summary><p>Current averages include marked work only. Unrecorded scores are not zero. Open a course to see its grading scheme and forecast. Study practice and mock exam scores do not change official grades.</p></details>
  </NxPage>;
}
