import Link from "next/link";
import { and, asc, eq, inArray, isNotNull, isNull } from "drizzle-orm";
import { Plus } from "lucide-react";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { courseGrades } from "@/server/grades";
import { bandRank } from "@/domain/mastery";
import { CourseShelf } from "@/components/immersive/course-shelf";
import { CtaLink, PageTitle } from "@/components/page-title";
import { SectionTicker, StatGrid } from "@/components/template";

export const metadata = { title: "My Courses" };

export default async function CoursesPage() {
  const user = await requireUser();
  const db = await getDb();
  const [courses, archived] = await Promise.all([
    db.select().from(t.courses).where(and(eq(t.courses.userId, user.id), isNull(t.courses.archivedAt))).orderBy(asc(t.courses.code)),
    db.select().from(t.courses).where(and(eq(t.courses.userId, user.id), isNotNull(t.courses.archivedAt))).orderBy(asc(t.courses.code)),
  ]);
  const ids = courses.map((c) => c.id);
  const topics = ids.length ? await db.select().from(t.syllabusTopics).where(inArray(t.syllabusTopics.courseId, ids)) : [];
  const leafIds = topics.filter((x) => x.level === "topic").map((x) => x.id);
  const [coverage, mastery] = leafIds.length
    ? await Promise.all([db.select().from(t.topicCoverage).where(inArray(t.topicCoverage.topicId, leafIds)), db.select().from(t.topicMastery).where(inArray(t.topicMastery.topicId, leafIds))])
    : [[], []];
  const grades = await Promise.all(courses.map((c) => courseGrades(db, user.id, c.id)));

  const cards = courses.map((c, i) => {
    const mine = topics.filter((x) => x.courseId === c.id && x.level === "topic");
    const state = (id: string) => coverage.find((v) => v.topicId === id)?.state ?? "not_started";
    const band = (id: string) => mastery.find((m) => m.topicId === id)?.band ?? "not_enough_evidence";
    const covered = mine.filter((x) => ["independently_tested", "completed"].includes(state(x.id))).length;
    const assessed = mine.filter((x) => band(x.id) !== "not_enough_evidence").length;
    const strong = mine.filter((x) => bandRank(band(x.id)) >= bandRank("proficient")).length;
    const g = grades[i];
    return { c, mine, covered, assessed, strong, graded: g.analysis.gradedToDate, target: g.target };
  });

  return (
    <div className="space-y-12">
      <PageTitle eyebrow="My Courses" lead="Every course, every topic." title="Coverage and mastery, tracked separately." actions={<CtaLink href="/courses/new" icon={Plus}>Add a course</CtaLink>}>
        Open a course for its syllabus, assessments and roadmap. Archive a course when the term ends: everything is kept.
      </PageTitle>

      {!courses.length && (
        <p className="rounded-[20px] border border-dashed border-foreground/15 p-6 text-sm text-muted-foreground">
          No courses yet. Import Fall 2026 from the <Link className="underline" href="/">Dashboard</Link>, or add one by hand.
        </p>
      )}

      {/* Immersive mode keeps its library shelf */}
      <div className="immersive-only">
        <CourseShelf books={cards.map(({ c, mine, assessed, strong }) => ({ id: c.id, code: c.code, title: c.title, color: c.color, topics: mine.length, evidenced: assessed, strong }))} />
      </div>

      {/* Calm: the template's "Our Works" ticker and case cards */}
      <section aria-labelledby="courses" className="calm-only space-y-8">
        <SectionTicker word="Courses" id="courses" />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map(({ c, mine, covered, assessed, strong, graded, target }) => (
            <li key={c.id}>
              <Link href={`/courses/${c.id}`} className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-border bg-card transition-colors hover:bg-[#1a1a1a] hover:text-white dark:hover:bg-[#ededed] dark:hover:text-[#111]">
                <div className="flex items-center justify-between p-4">
                  <span className="tag-pill group-hover:border-white/30">{c.semester ?? c.title}</span>
                  {c.instructor && <span className="truncate pl-2 text-[11px] text-muted-foreground group-hover:text-white/60">{c.instructor}</span>}
                </div>
                <div className="flex flex-1 flex-col items-center justify-center gap-1 px-5 pb-8 pt-4 text-center">
                  <span className="text-[34px] font-semibold tracking-[-0.045em]">{c.code}</span>
                  <span className="text-[14px] text-muted-foreground group-hover:text-white/70">{c.title}</span>
                </div>
                <div className="group-hover:[&_*]:border-white/10 group-hover:[&_p]:text-white/55">
                  <StatGrid
                    items={[
                      { value: `${covered}/${mine.length}`, label: "Topics covered" },
                      { value: assessed ? `${strong} proficient+` : "Not assessed", label: `Mastery (${assessed} assessed)` },
                      { value: graded == null ? "No grades yet" : `${graded.toFixed(1)}%`, label: "Graded to date" },
                      { value: target ? `${target}%` : "Not set", label: "Target" },
                    ]}
                  />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {archived.length > 0 && (
        <details className="rounded-[20px] bg-card p-5">
          <summary className="cursor-pointer text-sm">
            Archived courses <span className="text-muted-foreground">({archived.length})</span>
          </summary>
          <ul className="mt-3 divide-y divide-border text-sm">
            {archived.map((c) => (
              <li key={c.id} className="flex items-center justify-between py-2">
                <span>
                  <span className="font-mono">{c.code}</span> {c.title}
                </span>
                <Link href={`/courses/${c.id}`} className="text-muted-foreground underline-offset-2 hover:text-foreground hover:underline">
                  Open (restore from Course details)
                </Link>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
