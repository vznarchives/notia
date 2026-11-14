import { and, asc, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { courseGrades } from "@/server/grades";
import { NotiaWorks } from "@/notia/works";
import { neededShort, pathToAText, pct } from "@/notia/grade-text";

export const metadata = { title: "Grades" };

/**
 * Grades overview, built from the template's Our Works section: one case card per course,
 * the path to an A in the courses block, the honesty principle in the vision block, the four numbers explained.
 */
export default async function GradesPage() {
  const user = await requireUser();
  const db = await getDb();
  const courses = await db.select().from(t.courses).where(and(eq(t.courses.userId, user.id), isNull(t.courses.archivedAt))).orderBy(asc(t.courses.code));
  const rows = await Promise.all(courses.map(async (c) => ({ c, g: await courseGrades(db, user.id, c.id) })));
  const first = rows[0] ? `/grades/${rows[0].c.id}` : "/courses";

  return (
    <NotiaWorks
      c={{
        heading: "Grades",
        labels: ["Graded so far", "Secured", "Forecast", "Needed for target"],
        deadlines: rows.slice(0, 5).map(({ c, g }) => ({
          title: `Target ${g.target}%`,
          course: c.code,
          due: pct(g.analysis.gradedToDate),
          left: pct(g.analysis.secured),
          kind: g.analysis.projected == null ? "Not yet" : pct(g.analysis.projected),
          status: neededShort(g.needed),
          href: `/grades/${c.id}`,
        })),
        courses: {
          eyebrow: "PATH TO AN A",
          intro: "Two separate questions for every course: can an A still happen mathematically, and does your evidence support it?",
          title: "The path to an A.",
          cta: "Details",
          href: first,
          items: rows.slice(0, 3).map(({ c, g }) => ({
            label: `${c.code} · ${c.title}`,
            summary: `${pathToAText(g.pathToA, g.aMin)} Evidence: ${g.readiness.label.toLowerCase()}.`,
            href: `/grades/${c.id}`,
          })),
        },
        vision: {
          name: "HONEST MATHS",
          role: "Recorded · secured · forecast, kept apart",
          note: "Imported scores wait for your confirmation, and a past item with no score is never counted as zero.",
          statement: "Only what's recorded counts as fact. Projections are labelled as forecasts, and Notia never promises a grade.",
          plant: <span className="notia-portrait">A</span>,
        },
        tools: {
          intro: "FOUR NUMBERS, KEPT APART. EACH ONE ANSWERS A DIFFERENT QUESTION ABOUT WHERE YOU STAND.",
          title: "Open details",
          href: first,
          items: [
            "Graded so far: the average of what's been marked",
            "Secured: locked in even if everything left scored 0.",
            "Forecast: clearly labelled, never a promise",
            "Needed: the average required on what's left.",
          ],
          ticker: rows.map(({ c }) => c.code),
        },
      }}
    />
  );
}
