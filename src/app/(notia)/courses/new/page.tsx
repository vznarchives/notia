import Link from "next/link";
import { and, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { NxPage, PageHeader } from "@/notia/page-header";
import { CourseForm } from "./course-form";

export const metadata = { title: "Add a course" };

/** Add a course: one short form, then the new course opens to build its syllabus and grading scheme. */
export default async function NewCoursePage() {
  const user = await requireUser();
  const db = await getDb();
  const courses = await db.select({ code: t.courses.code }).from(t.courses).where(and(eq(t.courses.userId, user.id), isNull(t.courses.archivedAt)));
  return (
    <NxPage
      header={
        <PageHeader
          eyebrow="My Courses · Add a course"
          title="Add a course"
          context={courses.length ? `Already here: ${courses.map((c) => c.code).join(", ")}. Code and title are all that's needed; everything can be edited later.` : "Code and title are all that's needed; everything can be edited later."}
        />
      }
    >
      <div className="mx-auto max-w-2xl space-y-3">
        <section className="nx-card p-5 md:p-6" aria-label="Course details">
          <p className="mb-4 text-sm"><Link className="underline" href="/courses/import">Import a ZIP, folder or syllabus files instead</Link></p><CourseForm />
        </section>
        <p className="px-1 text-[13px] text-[rgba(26,26,26,0.6)]">
          Next, the course opens so you can add its syllabus (chapters, lessons, topics) and its assessments with their weights, from the outline. Nothing is filled in for you, so nothing is invented. The Study Plan starts
          planning for its deadlines, and it gets its own plant.
        </p>
      </div>
    </NxPage>
  );
}
