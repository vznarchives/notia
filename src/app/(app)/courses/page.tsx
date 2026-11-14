import Link from "next/link";
import { asc, eq, inArray } from "drizzle-orm";
import { Plus } from "lucide-react";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { bandRank } from "@/domain/mastery";
import { CourseShelf } from "@/components/immersive/course-shelf";
import { CtaLink, PageTitle } from "@/components/page-title";
import { BentoKpis } from "@/components/stats/bento-kpis";

export const metadata = { title: "Courses" };

export default async function CoursesPage() {
  const user = await requireUser();
  const db = await getDb();
  const courses = await db.select().from(t.courses).where(eq(t.courses.userId, user.id)).orderBy(asc(t.courses.code));
  const ids = courses.map((c) => c.id);
  const topics = ids.length ? await db.select().from(t.syllabusTopics).where(inArray(t.syllabusTopics.courseId, ids)) : [];
  const leafIds = topics.filter((x) => x.level === "topic").map((x) => x.id);
  const [coverage, mastery] = leafIds.length
    ? await Promise.all([
        db.select().from(t.topicCoverage).where(inArray(t.topicCoverage.topicId, leafIds)),
        db.select().from(t.topicMastery).where(inArray(t.topicMastery.topicId, leafIds)),
      ])
    : [[], []];

  return (
    <div className="space-y-6">
      <PageTitle eyebrow="Courses" lead="Coverage and mastery," title="tracked separately." actions={<CtaLink href="/courses/new" icon={Plus}>Add a course</CtaLink>}>
        Coverage is what you&apos;ve worked through. Mastery is estimated only from problems you log.
      </PageTitle>
      {!courses.length && (
        <p className="rounded-2xl border border-dashed p-6 text-sm text-muted-foreground">
          No courses yet. Import Fall 2026 from <Link className="text-forest underline" href="/">Today</Link>, or add one by hand.
        </p>
      )}
      <CourseShelf
        books={courses.map((c) => {
          const mine = topics.filter((x) => x.courseId === c.id && x.level === "topic");
          return {
            id: c.id,
            code: c.code,
            title: c.title,
            color: c.color,
            topics: mine.length,
            evidenced: mine.filter((x) => (mastery.find((m) => m.topicId === x.id)?.band ?? "not_enough_evidence") !== "not_enough_evidence").length,
            strong: mine.filter((x) => bandRank(mastery.find((m) => m.topicId === x.id)?.band ?? "") >= bandRank("proficient")).length,
          };
        })}
      />
      <div className="calm-only">
        <BentoKpis
          tiles={courses.map((c, i) => {
            const mine = topics.filter((x) => x.courseId === c.id && x.level === "topic");
            const covered = mine.filter((x) => ["practised", "independently_tested", "completed"].includes(coverage.find((v) => v.topicId === x.id)?.state ?? "")).length;
            const evidenced = mine.filter((x) => (mastery.find((m) => m.topicId === x.id)?.band ?? "not_enough_evidence") !== "not_enough_evidence").length;
            const strong = mine.filter((x) => bandRank(mastery.find((m) => m.topicId === x.id)?.band ?? "") >= bandRank("proficient")).length;
            return {
              href: `/courses/${c.id}`,
              label: c.title,
              chip: c.code,
              value: `${covered}/${mine.length}`,
              sub: `topics practised · ${evidenced} with evidence · ${strong} proficient+${c.instructor ? ` · ${c.instructor}` : ""}`,
              fill: mine.length ? covered / mine.length : 0,
              variant: (["sage", "sand", "mauve", "moss", "graph"] as const)[i % 5],
              span: 4 as const,
            };
          })}
        />
      </div>
    </div>
  );
}
