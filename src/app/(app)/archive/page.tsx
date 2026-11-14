import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { ArchiveList } from "./archive-list";
import { PageTitle } from "@/components/page-title";

export const metadata = { title: "Research Archive" };

export default async function ArchivePage() {
  const user = await requireUser();
  const db = await getDb();
  const rows = await db
    .select({ m: t.mistakeRecords, topic: t.syllabusTopics, course: t.courses, attempt: t.questionAttempts })
    .from(t.mistakeRecords)
    .innerJoin(t.syllabusTopics, eq(t.mistakeRecords.topicId, t.syllabusTopics.id))
    .innerJoin(t.courses, eq(t.syllabusTopics.courseId, t.courses.id))
    .leftJoin(t.questionAttempts, eq(t.mistakeRecords.attemptId, t.questionAttempts.id))
    .where(eq(t.mistakeRecords.userId, user.id))
    .orderBy(desc(t.mistakeRecords.createdAt));

  return (
    <div className="space-y-6">
      <PageTitle eyebrow="Mistake journal" lead="Nothing here counts against you." title="Mistakes are just evidence.">
        A mistake is marked corrected when you later solve a problem on that topic on your own, and your plant grows a new leaf.
      </PageTitle>
      {rows.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-6 text-sm text-muted-foreground">
          Nothing archived yet. In a focus session, when a problem doesn&apos;t work out, add a short note about what tripped you up and it will appear here.{" "}
          <Link className="text-forest underline" href="/">
            Back to today
          </Link>
        </p>
      ) : (
        <ArchiveList
          items={rows.map((r) => ({
            id: r.m.id,
            description: r.m.description,
            resolved: r.m.resolved,
            at: r.m.createdAt.toLocaleDateString("en-CA", { month: "short", day: "numeric" }),
            topicId: r.topic.id,
            topic: `${r.topic.code ? `${r.topic.code} ` : ""}${r.topic.title}`,
            course: r.course.code,
            difficulty: r.attempt?.difficulty ?? null,
          }))}
        />
      )}
    </div>
  );
}
