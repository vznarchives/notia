import { and, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { NotiaAccordion } from "@/notia/accordion";
import { NotiaStatement } from "@/notia/statement";
import { CourseForm } from "./course-form";

export const metadata = { title: "Add a course" };

/**
 * Add a course, built from the template's Statement (what adding a course sets up) and FAQ accordion
 * (the form, then what comes next).
 */
export default async function NewCoursePage() {
  const user = await requireUser();
  const db = await getDb();
  const courses = await db.select({ code: t.courses.code }).from(t.courses).where(and(eq(t.courses.userId, user.id), isNull(t.courses.archivedAt)));
  const n = courses.length;

  return (
    <>
      <NotiaStatement
        c={{
          statement: n ? `${n} course${n === 1 ? "" : "s"} so far. Add another and it gets its own syllabus, grades and plant.` : "Add your first course. It gets its own syllabus, grades and plant.",
          intro: "Nothing is filled in for you, so nothing is invented. You build the syllabus and the grading scheme from the course outline, right after this.",
          big: { value: String(n), label: n === 1 ? "Course active right now." : "Courses active right now." },
          people: { value: "5", label: "syllabus levels: chapters to objectives" },
          small: { value: "1", label: "New plant, a rooted cutting." },
          dial: { title: "Grading scheme", label: "Enter each assessment and its weight from the outline; the path to an A is worked out from there." },
          quote: { text: courses.length ? `Already here: ${courses.map((c) => c.code).join(", ")}.` : "Start with the course whose outline you have open.", by: "Your courses", badge: "New" },
          news: "Code and title are all that's needed · section and instructor are optional · everything can be edited later.",
        }}
      />
      <NotiaAccordion
        c={{
          eyebrow: "ADD A COURSE",
          intro: "Fill in the course, then build its syllabus and grading scheme on the course page.",
          title: "A new course.",
          cta: { label: "My Courses", href: "/courses" },
          initialOpen: 0,
          rows: [
            { q: "Course details", body: <div className="notia-ui-dark"><CourseForm /></div> },
            {
              q: "What happens next",
              a: "The new course opens straight away. Add its syllabus (chapters, lessons, topics, subtopics and objectives) and its assessments with their weights from the outline. Coverage, confidence and mastery are tracked per topic from then on, the Study Plan starts planning for its deadlines, and its plant starts growing from your evidence.",
            },
            {
              q: "Can I change or archive it later?",
              a: "Yes. Every detail can be edited in the course's settings, and finished courses can be archived. Archiving keeps all records and the plant's growth; it only moves the course out of today's planning.",
            },
          ],
          more: {
            heading: "Keep going",
            intro: "Once the course exists, these pages fill in from it.",
            cta: { label: "Courses", href: "/courses" },
            items: [
              { href: "/grades", tag: "Grades", title: "Path to an A", text: "Enter assessments and weights to see what each remaining one needs.", where: "Grades" },
              { href: "/plan", tag: "Plan", title: "Planned around deadlines", text: "The Study Plan fits the new course's work into your daily study time.", where: "Study Plan" },
              { href: "/greenhouse", tag: "Growth", title: "A plant for the course", text: "It starts as a rooted cutting and grows only from real learning.", where: "Conservatory" },
            ],
          },
        }}
      />
    </>
  );
}
