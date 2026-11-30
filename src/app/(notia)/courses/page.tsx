import { assessmentCompletionMarks } from "@/server/assessment-completion";
import { CourseWorkspaceTabs } from "@/notia/workspace-tabs";
import Link from "next/link";
import { and, asc, eq, inArray, isNotNull, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { courseGrades } from "@/server/grades";
import { NxButton, NxGhost, NxPage, PageHeader } from "@/notia/page-header";
import { pct } from "@/notia/grade-text";
import { DueDate } from "@/components/due-date";
import { isoDayInTz } from "@/domain/dates";
import { nowMs } from "@/lib/format";

export const metadata = { title: "My Courses" };


/** My Courses: one list of courses (Active / Archived tabs). Purpose: find a course and open it. */
export default async function CoursesPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view } = await searchParams;
  const user = await requireUser();
  const db = await getDb();
  const [active, archived] = await Promise.all([
    db.select().from(t.courses).where(and(eq(t.courses.userId, user.id), isNull(t.courses.archivedAt))).orderBy(asc(t.courses.code)),
    db.select().from(t.courses).where(and(eq(t.courses.userId, user.id), isNotNull(t.courses.archivedAt))).orderBy(asc(t.courses.code)),
  ]);
  const showArchived = view === "archived";
  const list = showArchived ? archived : active;
  const ids = list.map((c) => c.id);
  const topics = ids.length ? await db.select({ id: t.syllabusTopics.id, courseId: t.syllabusTopics.courseId }).from(t.syllabusTopics).where(and(inArray(t.syllabusTopics.courseId, ids), eq(t.syllabusTopics.level, "topic"))) : [];
  const coverage = topics.length ? await db.select().from(t.topicCoverage).where(inArray(t.topicCoverage.topicId, topics.map((x) => x.id))) : [];
  const covBy = new Map(coverage.map((v) => [v.topicId, v.state]));
  const now = nowMs();
  const today=isoDayInTz(new Date(now),user.timezone);
  const completions=await assessmentCompletionMarks(db,user.id);
  const logged=new Set(completions.map(x=>x.assessmentId));
  const rows = await Promise.all(
    list.map(async (c) => {
      const mine = topics.filter((x) => x.courseId === c.id);
      const started = mine.filter((x) => (covBy.get(x.id) ?? "not_started") !== "not_started").length;
      const tested = mine.filter((x) => ["independently_tested", "completed"].includes(covBy.get(x.id) ?? "")).length;
      const g = await courseGrades(db, user.id, c.id);
      const next = g.model.assessments.filter((a) => a.dueAt && a.dueAt.getTime() >= now && !g.model.resultBy.has(a.id) && !logged.has(a.id)).sort((a, b) => a.dueAt!.getTime() - b.dueAt!.getTime())[0];
      return { c, total: mine.length, started, tested, graded: g.analysis.gradedToDate, target: g.target, next };
    }),
  );

  return (
    <NxPage
      big="Courses"
      header={
        <PageHeader
          big="Courses"
          eyebrow="My Courses"
          title="My Courses"
          context={showArchived ? `${archived.length} archived course${archived.length === 1 ? "" : "s"}. Their records and plants are kept.` : active.length ? `${active.length} active course${active.length === 1 ? "" : "s"}. Choose a course to continue.` : "No courses yet. Add one, or import Fall 2026 from the Dashboard."}
          actions={<div className="flex gap-2"><NxGhost href="/courses/import">Import materials</NxGhost><NxButton href="/courses/new">Add a course</NxButton></div>}
        />
      }
    >
      <CourseWorkspaceTabs active="courses"/>
      <p className="notia-course-archive-link"><Link href={showArchived ? "/courses" : "/courses?view=archived"}>{showArchived ? "← Active courses" : `Archived courses (${archived.length})`}</Link></p>
      {rows.length ? (
        <div className="notia-course-list">
          <div className="notia-course-list-head" aria-hidden="true"><span>Course</span><span>Study progress</span><span>Current grade</span><span>Next deadline</span><span>Actions</span></div>
          <ul>{rows.map(({c,total,started,tested,graded,target,next})=><li key={c.id} className="notia-course-list-row">
            <div className="notia-course-list-name"><Link href={`/courses/${c.id}`}>{c.code}</Link><p>{c.title}</p>{c.instructor && <span>{c.instructor}</span>}</div>
            <div className="notia-course-list-progress"><span className="notia-row-label">Study progress</span><strong>{tested} / {total} tested</strong><progress value={tested} max={Math.max(1,total)} aria-label={`${c.code}: ${tested} of ${total} topics tested independently`}/><span>{started} topics started</span></div>
            <div className="notia-course-list-grade"><span className="notia-row-label">Current grade</span><strong>{graded==null ? "Not recorded" : pct(graded)}</strong><span>Target {target}%</span></div>
            <div className="notia-course-list-due"><span className="notia-row-label">Next deadline</span>{next?.dueAt ? <><strong>{next.title}</strong><DueDate deadline={{day:isoDayInTz(next.dueAt,user.timezone),confirmed:next.dateStatus==="confirmed",pastTime:false,time:null}} today={today}/></> : <p>No upcoming deadlines</p>}</div>
            <div className="notia-course-list-actions"><Link href={`/courses/${c.id}`} className="notia-primary-action">{c.archivedAt ? "Open to restore" : "Open course"}</Link><Link href={`/grades/${c.id}`} className="notia-secondary-action">Grades</Link></div>
          </li>)}</ul>
        </div>
      ) : (
        <div className="nx-card px-6 py-8 text-[15px] text-[rgba(26,26,26,0.7)]">
          {showArchived ? "Nothing archived. Archive a finished course from its Details tab; its records and plant are kept." : "No active courses yet. Add one to start planning."}
        </div>
      )}
    </NxPage>
  );
}
