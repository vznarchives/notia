import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { latestRoadmaps } from "@/server/planner";
import { readinessOverview } from "@/server/readiness";
import { courseTree } from "@/server/syllabus";
import { nowMs } from "@/lib/format";
import { READINESS_LABEL } from "@/domain/readiness";
import { NxButton, NxGhost, NxPage, NxTabs, PageHeader } from "@/notia/page-header";
import { AddRoot, SyllabusTree } from "./syllabus-tree";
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
  const [assessments, overview] = await Promise.all([
    db.select().from(t.assessments).where(and(eq(t.assessments.courseId, id), eq(t.assessments.userId, user.id))),
    readinessOverview(db, user.id),
  ]);
  const results = assessments.length ? await db.select().from(t.assessmentResults).where(inArray(t.assessmentResults.assessmentId, assessments.map((a) => a.id))) : [];
  const resultBy = new Map(results.map((r) => [r.assessmentId, r]));
  const now = nowMs();
  const sorted = [...assessments].sort((a, b) => (a.dueAt?.getTime() ?? Infinity) - (b.dueAt?.getTime() ?? Infinity));
  const upcoming = sorted.filter((a) => resultBy.get(a.id)?.status !== "graded" && (!a.dueAt || a.dueAt.getTime() > now));
  const exam = upcoming.find((a) => a.kind === "midterm" || a.kind === "final") ?? null;
  const [roadmap] = exam ? await latestRoadmaps(db, user.id, [exam.id]) : [];
  const ready = overview.courses.find((c) => c.courseId === course.id) ?? null;

  const roots = tree.topics.filter((x) => !x.parentId);
  const leafUnder = (rootId: string) => {
    const ids = new Set([rootId]);
    let grew = true;
    while (grew) {
      grew = false;
      for (const x of tree.topics) if (x.parentId && ids.has(x.parentId) && !ids.has(x.id)) (ids.add(x.id), (grew = true));
    }
    return tree.topics.filter((x) => ids.has(x.id) && x.level === "topic");
  };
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
  const started = (xs: { id: string }[]) => xs.filter((x) => (tree.coverage[x.id]?.state ?? "not_started") !== "not_started").length;
  const tested = (xs: { id: string }[]) => xs.filter((x) => ["independently_tested", "completed"].includes(tree.coverage[x.id]?.state ?? "")).length;
  const href = (k: string) => (k === "syllabus" ? `/courses/${course.id}` : `/courses/${course.id}?tab=${k}`);
  const examLine = exam ? `${exam.title}: ${exam.dueAt && exam.dateStatus !== "tba" ? `${day(exam.dueAt)}, in ${Math.max(0, Math.ceil((exam.dueAt.getTime() - now) / 86_400_000))} days` : "date to be announced"}` : "No midterm or final coming up";

  return (
    <NxPage
      big={course.code}
      header={
        <PageHeader
          big={course.code}
          eyebrow={[course.title, course.section && `Section ${course.section}`, course.instructor, course.archivedAt && "Archived"].filter(Boolean).join(" · ")}
          title={`${course.code} · ${course.title}`}
          context={
            <>
              {examLine}.{" "}
              {ready && (
                <>
                  Readiness: <span className="font-medium text-[#1a1a1a]">{READINESS_LABEL[ready.readiness.status]}</span> ({ready.readiness.why[0].replace(/\.$/, "")}).
                </>
              )}
            </>
          }
          actions={
            <>
              {ready?.next && <NxButton href={ready.next.href}>{ready.next.label.length > 34 ? `${ready.next.label.slice(0, 32)}…` : ready.next.label}</NxButton>}
              <NxGhost href={`/grades/${course.id}`}>Grades</NxGhost>
            </>
          }
        />
      }
    >
      <NxTabs
        label={`${course.code} sections`}
        active={tab}
        tabs={[
          { key: "syllabus", label: "Syllabus", href: href("syllabus"), count: roots.length },
          { key: "assessments", label: "Assessments", href: href("assessments"), count: assessments.length },
          { key: "roadmap", label: "Exam roadmap", href: href("roadmap") },
          { key: "details", label: "Details", href: href("details") },
        ]}
      />

      {tab === "syllabus" && (
        <div className="space-y-3">
          <p className="px-1 text-[14px] text-[rgba(26,26,26,0.65)]">Open a chapter to see its topics. Coverage, confidence and demonstrated mastery are kept apart, and each topic can start a focus session.</p>
          <div className="nx-card overflow-hidden">
            {roots.map((r) => {
              const leaves = r.level === "topic" ? [r] : leafUnder(r.id);
              return (
                <details key={r.id} className="group border-b border-[var(--border)] last:border-b-0">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 hover:bg-[rgb(250,250,250)] md:px-6 [&::-webkit-details-marker]:hidden">
                    <span className="min-w-0">
                      <span className="block text-[16px] font-medium tracking-[-0.01em]">
                        {r.code ? <span className="mr-2 font-mono text-[13px] text-[rgba(26,26,26,0.5)]">{r.code}</span> : null}
                        {r.title}
                      </span>
                      <span className="text-[13px] text-[rgba(26,26,26,0.6)]">
                        {leaves.length} topic{leaves.length === 1 ? "" : "s"} · {started(leaves)} started · {tested(leaves)} tested on your own
                      </span>
                    </span>
                    <span aria-hidden className="text-[rgba(26,26,26,0.5)] transition-transform group-open:rotate-180">
                      ⌄
                    </span>
                  </summary>
                  <div className="border-t border-[var(--border)] bg-[rgb(252,252,252)] px-4 py-4 md:px-6">
                    <SyllabusTree {...treeProps} rootId={r.id} />
                  </div>
                </details>
              );
            })}
            {!roots.length && <p className="px-6 py-6 text-[15px] text-[rgba(26,26,26,0.7)]">No syllabus yet. Add the chapters from the course outline below.</p>}
          </div>
          <details className="nx-card">
            <summary className="cursor-pointer list-none px-5 py-4 text-[15px] hover:bg-[rgb(250,250,250)] md:px-6 [&::-webkit-details-marker]:hidden">+ Add a chapter or topic</summary>
            <div className="border-t border-[var(--border)] px-5 py-4 md:px-6">
              <AddRoot courseId={course.id} />
            </div>
          </details>
        </div>
      )}

      {tab === "assessments" && (
        <div className="nx-card overflow-hidden">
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
                  <span className="text-[14px]">
                    {r?.status === "graded" && r.score != null ? (
                      <>
                        {r.score} / {r.maxPoints ?? a.maxPoints}
                        {!r.verified && <span className="ml-2 text-[12px] text-[rgba(26,26,26,0.55)]">imported, please confirm</span>}
                      </>
                    ) : past ? (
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
            <span>Scores are entered and checked on the Grades page, where they update your standing.</span>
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
