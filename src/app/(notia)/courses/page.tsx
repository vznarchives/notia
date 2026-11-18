import Link from "next/link";
import { and, asc, eq, inArray, isNotNull, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { courseGrades } from "@/server/grades";
import { NxButton, NxPage, NxTabs, PageHeader } from "@/notia/page-header";
import { pct } from "@/notia/grade-text";
import { nowMs } from "@/lib/format";

export const metadata = { title: "My Courses" };

const date = (d: Date) => d.toLocaleDateString("en-CA", { month: "short", day: "numeric", timeZone: "America/Montreal" });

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
  const rows = await Promise.all(
    list.map(async (c) => {
      const mine = topics.filter((x) => x.courseId === c.id);
      const started = mine.filter((x) => (covBy.get(x.id) ?? "not_started") !== "not_started").length;
      const tested = mine.filter((x) => ["independently_tested", "completed"].includes(covBy.get(x.id) ?? "")).length;
      const g = await courseGrades(db, user.id, c.id);
      const next = g.model.assessments.filter((a) => a.dueAt && a.dueAt.getTime() >= now && !g.model.resultBy.has(a.id)).sort((a, b) => a.dueAt!.getTime() - b.dueAt!.getTime())[0];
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
          context={showArchived ? `${archived.length} archived course${archived.length === 1 ? "" : "s"}. Their records and plants are kept.` : active.length ? `${active.length} active course${active.length === 1 ? "" : "s"}. Open one for its syllabus, assessments and exam roadmap.` : "No courses yet. Add one, or import Fall 2026 from the Dashboard."}
          actions={<div className="flex gap-2"><NxButton href="/courses/import">Import materials</NxButton><NxButton href="/courses/new">Add a course</NxButton></div>}
        />
      }
    >
      <NxTabs
        label="Which courses"
        active={showArchived ? "archived" : "active"}
        tabs={[
          { key: "active", label: "Active", href: "/courses", count: active.length },
          { key: "archived", label: "Archived", href: "/courses?view=archived", count: archived.length },
        ]}
      />
      {rows.length ? (
        <div className="nx-card overflow-hidden">
          <div className="hidden grid-cols-[1.6fr_1fr_1fr_1.3fr_auto] gap-4 border-b border-[var(--border)] px-6 py-2.5 md:grid">
            {["Course", "Topics", "Graded so far", "Next deadline", ""].map((h) => (
              <span key={h} className="nx-mono text-[11px] text-[rgba(26,26,26,0.5)]">
                {h}
              </span>
            ))}
          </div>
          <ul>
            {rows.map(({ c, total, started, tested, graded, target, next }) => (
              <li key={c.id} className="grid gap-x-4 gap-y-2 border-b border-[var(--border)] px-5 py-4 last:border-b-0 md:grid-cols-[1.6fr_1fr_1fr_1.3fr_auto] md:items-center md:px-6">
                <div className="min-w-0">
                  <Link href={`/courses/${c.id}`} className="text-[17px] font-medium tracking-[-0.02em] hover:underline">
                    {c.code}
                  </Link>
                  <p className="truncate text-[14px] text-[rgba(26,26,26,0.65)]">{c.title}</p>
                  <p className="truncate text-[12px] text-[rgba(26,26,26,0.5)]">{[c.instructor, c.semester, c.archivedAt && `archived ${date(c.archivedAt)}`].filter(Boolean).join(" · ")}</p>
                </div>
                <p className="text-[14px]">
                  <span className="text-[rgba(26,26,26,0.55)] md:hidden">Topics: </span>
                  {started} of {total} started
                  <span className="block text-[12px] text-[rgba(26,26,26,0.5)]">{tested} tested on your own</span>
                </p>
                <p className="text-[14px]">
                  <span className="text-[rgba(26,26,26,0.55)] md:hidden">Graded so far: </span>
                  {graded == null ? <span className="text-[rgba(26,26,26,0.6)]">Nothing graded yet</span> : pct(graded)}
                  <span className="block text-[12px] text-[rgba(26,26,26,0.5)]">target {target}%</span>
                </p>
                <p className="text-[14px]">
                  <span className="text-[rgba(26,26,26,0.55)] md:hidden">Next: </span>
                  {next?.dueAt ? (
                    <>
                      {next.title}
                      <span className="block text-[12px] text-[rgba(26,26,26,0.5)]">{date(next.dueAt)}</span>
                    </>
                  ) : (
                    <span className="text-[rgba(26,26,26,0.6)]">Nothing due soon</span>
                  )}
                </p>
                <div className="flex gap-2">
                  <Link href={`/courses/${c.id}`} className="inline-flex h-9 items-center rounded-[10px] bg-[#1a1a1a] px-3.5 text-[13px] text-white hover:opacity-90">
                    {c.archivedAt ? "Open to restore" : "Open"}
                  </Link>
                  <Link href={`/grades/${c.id}`} className="inline-flex h-9 items-center rounded-[10px] border border-[var(--border)] bg-white px-3.5 text-[13px] hover:bg-[rgb(246,246,246)]">
                    Grades
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="nx-card px-6 py-8 text-[15px] text-[rgba(26,26,26,0.7)]">
          {showArchived ? "Nothing archived. Archive a finished course from its Details tab; its records and plant are kept." : "No active courses yet. Add one to start planning."}
        </div>
      )}
    </NxPage>
  );
}
