import { and, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { NxPage, NxTabs, PageHeader } from "@/notia/page-header";

/** Shared header and tabs for Learning Progress: topics, practice exams and the mistake journal (same counts on every tab). */
export async function ProgressFrame({ active, context, actions, children }: { active: "topics" | "practice" | "journal"; context: React.ReactNode; actions?: React.ReactNode; children: React.ReactNode }) {
  const user = await requireUser();
  const db = await getDb();
  const [practice, open] = await Promise.all([db.$count(t.practiceExams, eq(t.practiceExams.userId, user.id)), db.$count(t.mistakeRecords, and(eq(t.mistakeRecords.userId, user.id), eq(t.mistakeRecords.resolved, false)))]);
  return (
    <NxPage header={<PageHeader eyebrow="Learning" title={active === "topics" ? "Learning progress" : active === "practice" ? "Practice exam history" : "Mistake journal"} context={context} actions={actions} />}>
      <NxTabs
        label="Learning Progress"
        active={active}
        tabs={[
          { key: "topics", label: "Topic overview", href: "/progress" },
          { key: "practice", label: "Exam history", href: "/practice", count: practice },
          { key: "journal", label: "Mistake journal", href: "/archive", count: open },
        ]}
      />
      {children}
    </NxPage>
  );
}
