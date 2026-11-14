import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq, inArray } from "drizzle-orm";
import { FileText } from "lucide-react";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { latestRoadmaps } from "@/server/planner";
import { courseTree } from "@/server/syllabus";
import { fmtDateTime, nowMs } from "@/lib/format";
import { SyllabusTree } from "./syllabus-tree";
import { RoadmapCard } from "./roadmap-card";
import { CourseSettings } from "./course-settings";
import { CtaLink, PageTitle } from "@/components/page-title";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const db = await getDb();
  const [c] = await db.select({ code: t.courses.code }).from(t.courses).where(and(eq(t.courses.id, id), eq(t.courses.userId, user.id)));
  return { title: c ? `${c.code}` : "Course" };
}

export default async function CoursePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const db = await getDb();
  let tree;
  try {
    tree = await courseTree(db, user.id, id);
  } catch {
    notFound();
  }
  const { course } = tree;
  const exams = await db
    .select()
    .from(t.assessments)
    .where(and(eq(t.assessments.courseId, id), eq(t.assessments.userId, user.id), inArray(t.assessments.kind, ["midterm", "final"])));
  const results = exams.length ? await db.select().from(t.assessmentResults).where(inArray(t.assessmentResults.assessmentId, exams.map((e) => e.id))) : [];
  const roadmaps = await latestRoadmaps(db, user.id, exams.map((e) => e.id));
  const [term] = course.termId ? await db.select().from(t.academicTerms).where(eq(t.academicTerms.id, course.termId)) : [];
  const upcomingExams = exams.filter((e) => !results.some((r) => r.assessmentId === e.id && r.status === "graded") && (!e.dueAt || e.dueAt.getTime() > nowMs()));

  return (
    <div className="space-y-8">
      <div>
        <Link href="/courses" className="mono-label text-muted-foreground hover:text-foreground">
          ← All courses
        </Link>
        <div className="mt-4">
          <PageTitle
            eyebrow={[course.code, course.section && `Section ${course.section}`, course.instructor].filter(Boolean).join(" · ")}
            lead={`${course.code}.`}
            title={course.title}
            actions={<CtaLink href={`/grades/${course.id}`}>Grades</CtaLink>}
          />
        </div>
      </div>

      {upcomingExams.length > 0 && (
        <section className="space-y-3" aria-labelledby="readiness">
          <h2 id="readiness" className="text-xl">Exam readiness roadmaps</h2>
          <div className="grid gap-3 lg:grid-cols-2">
            {upcomingExams.map((e) => {
              const r = roadmaps.find((x) => x.assessmentId === e.id) ?? null;
              const topicTitle = new Map(tree.topics.map((x) => [x.id, `${x.code ? `${x.code} ` : ""}${x.title}`]));
              return (
                <RoadmapCard
                  key={e.id}
                  exam={{ id: e.id, title: e.title, when: e.dueAt ? fmtDateTime(e.dueAt) : `Date not published${term?.examPeriodStart ? ` — exam period starts ${term.examPeriodStart}` : ""}` }}
                  roadmap={
                    r
                      ? {
                          realistic: r.realistic,
                          summary: r.summary,
                          generatedAt: r.generatedAt.toISOString(),
                          requiredMinutes: r.requiredMinutes,
                          availableMinutes: r.availableMinutes,
                          assumed: r.planningDateAssumed,
                          milestones: (r.milestones as { start: string; end: string; label: string; topicIds: string[]; topicTitles: string[]; minutes: number }[]).map((m) => ({
                            ...m,
                            topicTitles: m.topicIds.length ? m.topicIds.map((tid) => topicTitle.get(tid) ?? "") : m.topicTitles,
                          })),
                        }
                      : null
                  }
                />
              );
            })}
          </div>
        </section>
      )}

      <section className="space-y-3" aria-labelledby="syllabus">
        <div>
          <h2 id="syllabus" className="text-xl">Syllabus</h2>
          <p className="text-sm text-muted-foreground">
            Everything is editable. Coverage (what you&apos;ve worked through), mastery (estimated from logged attempts only) and your confidence (1–5) are
            shown separately. Each imported item shows its source and status.
          </p>
        </div>
        <SyllabusTree
          courseId={course.id}
          topics={tree.topics.map((x) => ({ id: x.id, parentId: x.parentId, level: x.level, code: x.code, title: x.title, week: x.week, status: x.status, sourceRef: x.sourceRef, examinable: x.examinable }))}
          coverage={Object.fromEntries(Object.entries(tree.coverage).map(([k, v]) => [k, v.state]))}
          mastery={Object.fromEntries(Object.entries(tree.mastery).map(([k, v]) => [k, { band: v.band, score: v.score, attempts: v.attemptCount }]))}
          confidence={tree.confidence}
          reviews={tree.reviews}
          prereqs={tree.prereqs.map((p) => ({ id: p.id, topicId: p.topicId, prerequisiteTopicId: p.prerequisiteTopicId, status: p.status, sourceRef: p.sourceRef }))}
          external={tree.externalTopics.map((x) => ({ id: x.id, label: `${x.courseCode} ${x.code ? `${x.code} ` : ""}${x.title}` }))}
          questionCounts={tree.questions.reduce<Record<string, number>>((a, q) => ((a[q.topicId] = (a[q.topicId] ?? 0) + 1), a), {})}
        />
      </section>

      {tree.docs.length > 0 && (
        <section className="space-y-3" aria-labelledby="sources">
          <h2 id="sources" className="text-xl">Sources</h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {tree.docs.map((d) => (
              <li key={d.id} className="flex items-start gap-2 rounded-xl border border-border bg-card p-3 text-sm">
                <FileText className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0">
                  <p className="font-medium">{d.title}</p>
                  <p className="break-all text-xs text-muted-foreground">{d.sourcePath}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <CourseSettings course={{ id: course.id, title: course.title, section: course.section, instructor: course.instructor, color: course.color, semester: course.semester, archived: !!course.archivedAt }} />
    </div>
  );
}
