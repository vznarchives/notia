import { assessmentCompletionMarks } from "@/server/assessment-completion";
import { assessmentCompletion, type CompletionMark } from "@/domain/assessment-completion";
import { CompletionControls, RefreshAtDeadline } from "./completion-controls";
import { groupPhys204Syllabus } from "@/domain/phys204-syllabus";
import { groupMath203Syllabus, MATH203_OUTLINE_CODES } from "@/domain/math203-syllabus";
import { FALL_2026_FINALS } from "@/server/import/fall2026-finals";
import { DueDate } from "@/components/due-date";
import { isoDayInTz } from "@/domain/dates";
import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq, inArray, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { latestRoadmaps } from "@/server/planner";
import { readinessOverview } from "@/server/readiness";
import { courseTree } from "@/server/syllabus";
import { nowMs } from "@/lib/format";
import { NxButton, NxGhost, NxPage, NxTabs, PageHeader } from "@/notia/page-header";
import { SyllabusTree } from "./syllabus-tree";
import { CourseOutline } from "./course-outline";
import { isMastered, percentage, masteryPercentage } from "@/domain/progress";
import { type MasteryBand } from "@/domain/mastery";
import { CourseSettings } from "./course-settings";
import { RoadmapCard } from "./roadmap-card";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const db = await getDb();
  const [c] = await db.select({ code: t.courses.code }).from(t.courses).where(and(eq(t.courses.id, id), eq(t.courses.userId, user.id)));
  return { title: c ? `${c.code}` : "Course" };
}

const KIND: Record<string, string> = { final: "Final exam", midterm: "Midterm", quiz: "Quiz", assignment: "Assignment", lab: "Lab", project: "Project" };
const day = (d: Date) => d.toLocaleDateString("en-CA", { weekday: "short", month: "short", day: "numeric", timeZone: "America/Montreal" });
const TABS = ["syllabus", "assessments", "roadmap", "details"] as const;

/**
 * One course. Purpose: see where you are in it and act. Header: next exam, readiness and the next step.
 * Tabs: Syllabus (chapters, each opening its topics with coverage, confidence and mastery), Assessments,
 * Exam roadmap, Details.
 */
export default async function CoursePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const tab = (TABS as readonly string[]).includes(sp.tab ?? "") ? (sp.tab as (typeof TABS)[number]) : "syllabus";
  const user = await requireUser();
  const db = await getDb();
  let tree;
  try {
    tree = await courseTree(db, user.id, id);
  } catch {
    notFound();
  }
  const { course } = tree;
  const [assessments, overview, activeCourses, terms, profiles] = await Promise.all([
    db.select().from(t.assessments).where(and(eq(t.assessments.courseId, id), eq(t.assessments.userId, user.id))),
    readinessOverview(db, user.id),
    db.select().from(t.courses).where(and(eq(t.courses.userId, user.id), isNull(t.courses.archivedAt))).orderBy(t.courses.code),
    db.select().from(t.academicTerms).where(eq(t.academicTerms.userId, user.id)),
    db.select({ timezone: t.profiles.timezone }).from(t.profiles).where(eq(t.profiles.id, user.id)),
  ]);
  const [results, completionMarks] = assessments.length ? await Promise.all([
    db.select().from(t.assessmentResults).where(inArray(t.assessmentResults.assessmentId, assessments.map((a) => a.id))),
    assessmentCompletionMarks(db,user.id),
  ]) : [[], []];
  const completionBy = new Map(completionMarks.map(mark=>[mark.assessmentId,mark.status as CompletionMark]));
  const resultBy = new Map(results.map((r) => [r.assessmentId, r]));
  const now = nowMs();
  const today = new Date(now).toLocaleDateString("en-CA", { timeZone: profiles[0]?.timezone ?? "America/Montreal" });
  const currentTerm = terms.find(term => term.startsOn && (term.endsOn ?? term.examPeriodEnd) && term.startsOn <= today && (term.endsOn ?? term.examPeriodEnd)! >= today);
  const selectedTerm = terms.find(term => term.id === course.termId);
  const switchTerm = selectedTerm ?? currentTerm;
  const termCourses = activeCourses.filter(c => switchTerm ? c.termId === switchTerm.id : course.semester ? c.semester === course.semester : !c.termId);
  const sorted = [...assessments].sort((a, b) => (a.dueAt?.getTime() ?? Infinity) - (b.dueAt?.getTime() ?? Infinity));
  const upcoming = sorted.filter((a) => resultBy.get(a.id)?.status !== "graded" && (!a.dueAt || a.dueAt.getTime() > now));
  const exam = upcoming.find((a) => a.kind === "midterm" || a.kind === "final") ?? null;
  const [roadmap] = exam ? await latestRoadmaps(db, user.id, [exam.id]) : [];
  const ready = overview.courses.find((c) => c.courseId === course.id) ?? null;

  const treeProps = {
    courseId: course.id,
    topics: tree.topics.map((x) => ({ id: x.id, parentId: x.parentId, level: x.level, code: x.code, title: x.title, week: x.week, status: x.status, sourceRef: x.sourceRef, examinable: x.examinable })),
    coverage: Object.fromEntries(Object.entries(tree.coverage).map(([k, v]) => [k, v.state])),
    mastery: Object.fromEntries(Object.entries(tree.mastery).map(([k, v]) => [k, { band: v.band, score: v.score, attempts: v.attemptCount }])),
    confidence: tree.confidence,
    reviews: tree.reviews,
    prereqs: tree.prereqs.map((p) => ({ id: p.id, topicId: p.topicId, prerequisiteTopicId: p.prerequisiteTopicId, status: p.status, sourceRef: p.sourceRef })),
    external: tree.externalTopics.map((x) => ({ id: x.id, label: `${x.courseCode} ${x.code ? `${x.code} ` : ""}${x.title}` })),
    questionCounts: tree.questions.reduce<Record<string, number>>((a, q) => ((a[q.topicId] = (a[q.topicId] ?? 0) + 1), a), {}),
  };
  const groupedMath203 = course.code === "MATH203" && selectedTerm?.name === "Fall 2026";
  const allTopicNodes = tree.topics.filter(x => x.level === "topic" || x.level === "subtopic");
  const topicNodes = groupedMath203 ? allTopicNodes.filter(x => x.code && MATH203_OUTLINE_CODES.has(x.code)) : allTopicNodes;
  const mastered = topicNodes.filter(x => isMastered((tree.mastery[x.id]?.band ?? "not_enough_evidence") as MasteryBand)).length;
  const unassessed = topicNodes.filter(x => masteryPercentage({ band: (tree.mastery[x.id]?.band ?? "not_enough_evidence") as MasteryBand, score: tree.mastery[x.id]?.score ?? null }) === null).length;
  const reviewsDue = topicNodes.filter(x => tree.reviews[x.id] && tree.reviews[x.id] <= today).length;
  const href = (k: string) => (k === "syllabus" ? `/courses/${course.id}` : `/courses/${course.id}?tab=${k}`);
  const timezone = profiles[0]?.timezone ?? "America/Montreal";
  const completionFor = (assessment: typeof assessments[number]) => assessmentCompletion(assessment,completionBy.get(assessment.id) ?? null,resultBy.get(assessment.id)?.status ?? null,new Date(now),timezone);
  const closedWork = sorted.filter(a=>["assignment","quiz"].includes(a.kind) && completionFor(a) === "closed");
  const nextTimedRefresh = sorted.find(a=>["assignment","quiz"].includes(a.kind) && a.dateStatus === "confirmed" && a.dueAt && a.dueAt.getTime() > now && completionFor(a) === "open" && !a.sourceRef?.includes("date-only import"))?.dueAt?.getTime() ?? null;
  const hasDateOnlyWork = sorted.some(a=>["assignment","quiz"].includes(a.kind) && a.sourceRef?.includes("date-only import") && completionFor(a) === "open" && a.dateStatus === "confirmed" && a.dueAt);
  const nextRefresh = hasDateOnlyWork ? Math.min(nextTimedRefresh ?? Infinity, now + 60_000) : nextTimedRefresh;
  const nextWork = ["assignment", "quiz"].map(kind => ({ kind, assessment: sorted.find(a => {
    if (a.kind !== kind || completionFor(a) !== "open" || a.dateStatus !== "confirmed" || !a.dueAt) return false;
    return a.sourceRef?.includes("date-only import") ? isoDayInTz(a.dueAt, timezone) >= today : a.dueAt.getTime() >= now;
  }) }));
  const deadlineFor = (assessment: typeof assessments[number]) => ({
    day: assessment.dueAt ? isoDayInTz(assessment.dueAt, timezone) : null,
    time: assessment.dueAt && assessment.dateStatus === "confirmed" && !assessment.sourceRef?.includes("date-only import") ? assessment.dueAt.toLocaleTimeString("en-CA", { hour: "numeric", minute: "2-digit", timeZone: timezone }) : null,
    confirmed: assessment.dateStatus === "confirmed",
    pastTime: !assessment.sourceRef?.includes("date-only import") && !!assessment.dueAt && assessment.dueAt.getTime() <= now,
  });

  const scheduledFinal = exam?.kind === "final" ? FALL_2026_FINALS[course.code.replace(/\s/g, "")] : undefined;
  const verifiedFinal = scheduledFinal && exam?.dueAt?.getTime() === new Date(scheduledFinal.startsAt).getTime() ? scheduledFinal : null;
  return (
    <NxPage
      big={course.code}
      header={
        <PageHeader
          big={course.code}
          eyebrow={course.archivedAt ? "Archived course" : "My courses"}
          title={course.code}
          context={course.title}
          actions={
            <>
              {ready?.next && <NxButton href={ready.next.href}>Continue studying</NxButton>}
              <NxGhost href={`/grades/${course.id}`}>Grades</NxGhost>
            </>
          }
        />
      }
    >
      <RefreshAtDeadline at={nextRefresh} />
      {termCourses.length > 0 && <section className="notia-term-switcher" aria-label="Term subjects">
        <p>{switchTerm?.name ?? course.semester ?? "My subjects"}{switchTerm?.id === currentTerm?.id && currentTerm ? " · Current term" : ""}</p>
        <nav aria-label="Switch subject">{termCourses.map(c => <Link key={c.id} href={`/courses/${c.id}${tab === "syllabus" ? "" : `?tab=${tab}`}`} aria-current={c.id === course.id ? "page" : undefined}>{c.code}</Link>)}</nav>
      </section>}
      <NxTabs
        label={`${course.code} sections`}
        active={tab}
        tabs={[
          { key: "syllabus", label: "Topics", href: href("syllabus"), count: topicNodes.length },
          { key: "assessments", label: "Deadlines", href: href("assessments"), count: assessments.length },
          { key: "roadmap", label: "Exam plan", href: href("roadmap") },
          { key: "details", label: "Course settings", href: href("details") },
        ]}
      />

      {tab === "syllabus" && <div className="space-y-6">
        <section className="notia-overview-grid" aria-label={`${course.code} overview`}>
          <div className="notia-stat-card"><p>Topics mastered</p><strong>{percentage(mastered, topicNodes.length)}<small>%</small></strong><span>{mastered} of {topicNodes.length} topics</span><progress aria-label="Topics mastered" value={mastered} max={Math.max(1, topicNodes.length)} /></div>
          <div className="notia-stat-card"><p>Still to master</p><strong>{topicNodes.length - mastered}</strong><span>Topics to keep practising</span></div>
          <div className="notia-stat-card"><p>Not assessed yet</p><strong>{unassessed}</strong><span>Need more answer evidence</span></div>
          <div className="notia-stat-card"><p>Reviews due</p><strong>{reviewsDue}</strong><span>Scheduled for today or earlier</span></div>
        </section>
        <div className="notia-course-deadlines">
          <section className="notia-exam-overview" aria-label="Next exam">
            <div><h2>{exam?.title ?? "Next exam"}</h2>{verifiedFinal ? <><p>{verifiedFinal.startsAt.slice(11,16)}–{verifiedFinal.endsAt.slice(11,16)} · Room {verifiedFinal.room}</p><span>Campus time · Montréal</span></> : <p>{exam ? "Next scheduled exam" : "No upcoming exam scheduled"}</p>}</div>
            {exam && <DueDate today={today} deadline={{ ...deadlineFor(exam), ...(verifiedFinal ? {time: null} : {}) }} />}
          </section>
          <section className="notia-upcoming-work nx-card" aria-labelledby="next-work-title">
            <header><h2 id="next-work-title">Next assignment &amp; quiz</h2><Link href={href("assessments")}>All deadlines →</Link></header>
            {nextWork.map(({kind, assessment}) => <div key={kind} className="notia-upcoming-work-row"><div><p>Next {kind}</p>{assessment ? <><h3>{assessment.title}</h3><CompletionControls assessmentId={assessment.id} status={completionFor(assessment)} /></> : <span>No confirmed upcoming date</span>}</div>{assessment && <DueDate today={today} deadline={deadlineFor(assessment)} />}</div>)}
            {closedWork.length > 0 && <details className="notia-closed-work"><summary>Closed work ({closedWork.length}) · Forgot to log it?</summary><ul>{closedWork.slice(-3).reverse().map(a=><li key={a.id}><strong>{a.title}</strong><CompletionControls assessmentId={a.id} status="closed" /></li>)}</ul><Link href={href("assessments")}>Edit all completion statuses →</Link></details>}
          </section>
        </div>
        {groupedMath203 && <p className="notia-syllabus-scope">24 syllabus sections · Includes arcsin/arccos review under §1.6. Lecture extras are listed separately.</p>}
        {course.code==="PHYS204" && <p className="notia-syllabus-scope">Grouped by physics category from your Fall 2026 outline. Original topic references and progress are preserved.</p>}
        <CourseOutline nodes={groupedMath203 ? groupMath203Syllabus(treeProps.topics) : course.code==="PHYS204" ? groupPhys204Syllabus(treeProps.topics) : treeProps.topics} mastery={treeProps.mastery} reviewNotes={groupedMath203 ? {"1.6": "Includes arcsin and arccos review"} : undefined} />
        {!topicNodes.length && <div className="nx-card p-6"><p>No topics yet. Add your syllabus below.</p></div>}
        <details className="notia-help"><summary>Edit syllabus</summary><div><SyllabusTree {...treeProps} /></div></details>
      </div>}

      {tab === "assessments" && (
        <div className="nx-card overflow-hidden">
          <p className="notia-completion-note">Update Done or Missed here anytime. Closed means the deadline passed without a log. Completion does not change your grades.</p>
          <ul>
            {sorted.map((a) => {
              const r = resultBy.get(a.id);
              const past = !!a.dueAt && a.dueAt.getTime() < now;
              return (
                <li key={a.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-[var(--border)] px-5 py-3 last:border-b-0 md:px-6">
                  <span className="min-w-0">
                    <span className="text-[15px] font-medium">{a.title}</span>
                    <span className="ml-2 text-[13px] text-[rgba(26,26,26,0.55)]">
                      {KIND[a.kind] ?? a.kind} · {a.dueAt && a.dateStatus !== "tba" ? day(a.dueAt) : "date to be announced"}
                    </span>
                  </span>
                  {["assignment","quiz"].includes(a.kind) && <CompletionControls assessmentId={a.id} status={completionFor(a)} />}
                  <span className="text-[14px]">
                    {r?.status === "graded" && r.score != null ? (
                      <>
                        {r.score} / {r.maxPoints ?? a.maxPoints}
                        {!r.verified && <span className="ml-2 text-[12px] text-[rgba(26,26,26,0.55)]">imported, please confirm</span>}
                      </>
                    ) : ["assignment", "quiz"].includes(a.kind) ? null : past ? (
                      <span className="text-[rgba(26,26,26,0.6)]">No score recorded yet</span>
                    ) : (
                      <span className="text-[rgba(26,26,26,0.6)]">Upcoming</span>
                    )}
                  </span>
                </li>
              );
            })}
            {!sorted.length && <li className="px-6 py-6 text-[15px] text-[rgba(26,26,26,0.7)]">No assessments yet. Add them, with their weights, on the Grades page.</li>}
          </ul>
          <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] px-5 py-3 text-[13px] text-[rgba(26,26,26,0.6)] md:px-6">
            <span>Record official results on the Grades page.</span>
            <Link href={`/grades/${course.id}#assessments`} className="font-medium text-[#1a1a1a] underline-offset-2 hover:underline">
              Enter grades
            </Link>
          </div>
        </div>
      )}

      {tab === "roadmap" &&
        (exam ? (
          <RoadmapCard
            exam={{ id: exam.id, title: exam.title, when: exam.dueAt && exam.dateStatus !== "tba" ? day(exam.dueAt) : "Date to be announced (planning with the exam period start, labelled as an assumption)" }}
            roadmap={
              roadmap
                ? {
                    realistic: roadmap.realistic,
                    summary: roadmap.summary,
                    generatedAt: roadmap.generatedAt.toISOString(),
                    requiredMinutes: roadmap.requiredMinutes,
                    availableMinutes: roadmap.availableMinutes,
                    assumed: roadmap.planningDateAssumed,
                    milestones: (roadmap.milestones as { start: string; end: string; label: string; topicTitles: string[]; minutes: number }[]) ?? [],
                  }
                : null
            }
          />
        ) : (
          <div className="nx-card px-6 py-6 text-[15px] text-[rgba(26,26,26,0.7)]">No midterm or final coming up in this course, so there is no roadmap to build.</div>
        ))}

      {tab === "details" && (
        <div className="nx-card space-y-4 px-5 py-5 md:px-6">
          <CourseSettings bare course={{ id: course.id, title: course.title, section: course.section, instructor: course.instructor, color: course.color, semester: course.semester, archived: !!course.archivedAt }} />
          {tree.docs.length > 0 && (
            <div className="border-t border-[var(--border)] pt-4 text-[13px] text-[rgba(26,26,26,0.65)]">
              <p className="nx-mono text-[rgba(26,26,26,0.5)]">Sources</p>
              <ul className="mt-1 space-y-1">
                {tree.docs.map((d) => (
                  <li key={d.id}>
                    {d.storagePath ? <a className="underline" href={`/api/materials/${d.id}`}>{d.title}</a> : d.title} <span className="break-all text-[rgba(26,26,26,0.45)]">{d.sourcePath}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </NxPage>
  );
}
