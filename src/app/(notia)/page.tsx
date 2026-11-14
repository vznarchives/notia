import { getDb } from "@/db/client";
import { requireUser } from "@/server/auth";
import { dashboardData } from "@/server/dashboard";
import { studyStats } from "@/server/stats";
import { greeting } from "@/lib/format";
import { BAND_LABEL, type MasteryBand } from "@/domain/mastery";
import { NotiaHero } from "@/notia/hero";
import { NotiaStatement } from "@/notia/statement";

export const metadata = { title: "Dashboard" };

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const COUNT = ["", "One", "Two", "Three"];

/**
 * Dashboard, built from the template's own sections (hero, statement + bento) with Nadia's data.
 * Everything shown comes from saved records; nothing is estimated or invented.
 */
export default async function Dashboard() {
  const user = await requireUser();
  const db = await getDb();
  const d = await dashboardData(db, user.id);

  if (d.empty) {
    return (
      <NotiaHero
        c={{
          lead: `${greeting(user.displayName)}.`,
          title: "Let's set up your term.",
          lede: "Add your first course, or import Fall 2026, and Notia will plan what to study each day.",
          cta: { label: "Add a course", href: "/courses/new" },
          card: { title: "My Courses", meta: "// No courses yet", href: "/courses" },
          proof: "Nothing is tracked until you add a course.",
          ticker: [],
        }}
      />
    );
  }

  const stats = await studyStats(db, user.id);
  const open = d.missions.filter((m) => m.status === "planned");
  const focus = open[0] ?? null;
  const count = Math.min(open.length, 3);
  const L = d.learning;
  const goal = d.progress.dailyMinutes || 120;
  const exam = d.exams[0] ?? null;
  const band = (focus?.mastery?.band ?? "not_enough_evidence") as MasteryBand;

  return (
    <>
      <NotiaHero
        c={{
          lead: `${greeting(user.displayName)}.`,
          title: focus ? (count === 1 ? "One thing today." : `${COUNT[count]} things today.`) : "Today is clear.",
          lede: focus
            ? "Start with the focus card. Everything else can wait, and moving a task never costs you anything."
            : "Rest is part of studying too. Add a task in the Study Plan if you want more.",
          cta: focus ? { label: "Start Study", href: `/focus?task=${focus.id}` } : { label: "Open Study Plan", href: "/plan" },
          card: focus
            ? { title: focus.title, meta: `// ${focus.course?.code ?? "Study"} · ${focus.durationMin} min · ${BAND_LABEL[band]}`, href: `/focus?task=${focus.id}` }
            : { title: "Study Plan", meta: "// Nothing planned today", href: "/plan" },
          proof: `${L.covered} of ${L.topics} topics covered. ${plural(L.reviewsDue, "review")} due today.`,
          ticker: stats.deadlines.slice(0, 5).map((x) => `${x.course} ${x.days === 0 ? "today" : `${x.days}d`}`),
        }}
      />
      <NotiaStatement
        c={{
          statement: `You've covered ${L.covered} of ${L.topics} topics and mastered ${L.mastered}. Coverage is what you've studied; mastery is what you've shown you can solve on your own.`,
          intro: "Notia keeps coverage, confidence and demonstrated mastery apart, and only counts what you've actually logged.",
          big: { value: `${L.covered}/${L.topics}`, label: "Topics covered: studied and tested, or marked covered by you." },
          people: { value: String(L.reviewsDue), label: L.reviewsDue === 1 ? "review due today" : "reviews due today" },
          small: { value: String(L.mastered), label: "Topics independently mastered." },
          dial: { title: "Study progress", label: `${d.progress.minutes} of ${goal} focused minutes today · ${d.progress.tasksDone}/${d.progress.tasksPlanned} tasks.` },
          quote: {
            text: exam
              ? `${exam.course} ${exam.title} ${exam.days == null ? "is scheduled; the date is still to be announced." : exam.days === 0 ? "is today." : `is in ${plural(exam.days, "day")}.`}`
              : "No midterm or final coming up. A good time to consolidate.",
            by: "Upcoming examination",
            badge: exam?.course ?? "",
          },
          news: `${L.started} topics started · ${L.proficient} proficient · ${L.assessed} assessed · ${plural(L.openMistakes, "open mistake")} in the journal.`,
        }}
      />
    </>
  );
}
