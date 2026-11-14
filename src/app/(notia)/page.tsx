import { getDb } from "@/db/client";
import { requireUser } from "@/server/auth";
import { dashboardData } from "@/server/dashboard";
import { studyStats } from "@/server/stats";
import { greeting } from "@/lib/format";
import { BAND_LABEL, type MasteryBand } from "@/domain/mastery";
import { PlantArt } from "@/components/plant-art";
import { courseColor } from "@/lib/format";
import { NotiaExperiences } from "@/notia/experiences";
import { NotiaHero } from "@/notia/hero";
import { NotiaStatement } from "@/notia/statement";
import { NotiaWorks } from "@/notia/works";

export const metadata = { title: "Dashboard" };

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const COUNT = ["", "One", "Two", "Three"];
const KIND: Record<string, string> = { final: "Final exam", midterm: "Midterm", quiz: "Quiz", assignment: "Assignment", lab: "Lab", project: "Project", study: "Study", review: "Review", practice: "Practice" };
const kindLabel = (k: string) => KIND[k] ?? k.charAt(0).toUpperCase() + k.slice(1);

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
  const next = open.slice(0, 3);
  const more = open.length - next.length;
  const courseId = new Map(d.courses.map((c) => [c.code, c.id]));
  const plant = d.plants.find((p) => p.isActive && p.courseId === (focus?.courseId ?? null)) ?? d.plants.find((p) => p.isActive) ?? null;
  const plantCourse = plant ? d.courses.find((c) => c.id === plant.courseId) : null;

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
      <NotiaExperiences
        c={{
          heading: "Study Plan",
          intro: next.length ? "The next three, in order. Moving a task never costs you anything." : "Nothing left on today's list. Rest is part of studying too.",
          items: [
            ...next.map((m) => {
              const b = (m.mastery?.band ?? "not_enough_evidence") as MasteryBand;
              return {
                quote: m.reason ? `${m.title}. ${m.reason}` : m.title,
                name: m.course?.code ?? "STUDY",
                role: `${m.durationMin} min · ${BAND_LABEL[b]}`,
                href: `/focus?task=${m.id}`,
                avatar: (m.course?.code ?? "N").slice(0, 2),
                badge: kindLabel(m.kind),
              };
            }),
            ...(more > 0 || !next.length
              ? [{ quote: more > 0 ? `${plural(more, "more task")} planned for today. Open the Study Plan to see them all, move them, or add your own.` : "Open the Study Plan to add a task or plan tomorrow.", name: "STUDY PLAN", role: more > 0 ? "Everything planned today" : "Plan ahead", href: "/plan", avatar: "+", badge: "" }]
              : []),
          ],
          news: `${d.progress.tasksDone} of ${d.progress.tasksPlanned} tasks done today · ${d.progress.minutes} focused minutes · plans adapt to deadlines, gaps and reviews.`,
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
      <NotiaWorks
        c={{
          heading: "Deadlines",
          labels: ["Due", "Time left", "Type", "Status"],
          deadlines: stats.deadlines.slice(0, 5).map((x) => ({
            title: x.title,
            course: x.course,
            due: x.when,
            left: x.days === 0 ? "Today" : plural(x.days, "day"),
            kind: kindLabel(x.kind),
            status: "Not graded yet",
            href: courseId.has(x.course) ? `/grades/${courseId.get(x.course)}` : "/grades",
          })),
          courses: {
            intro: "Each course keeps its full syllabus, assessments, grade breakdown and roadmap in one place.",
            title: "Your courses this term.",
            cta: "My Courses",
            href: "/courses",
            items: d.snapshot.slice(0, 3).map((c) => ({
              label: `${c.code} · ${c.title}`,
              summary: [c.gradedToDate == null ? "No grades recorded yet" : `Graded to date ${c.gradedToDate.toFixed(1)}%`, c.next ? `next: ${c.next.title}` : c.tbaExam ? `${c.tbaExam} date to be announced` : null].filter(Boolean).join(" · "),
              href: `/courses/${c.id}`,
            })),
          },
          vision: {
            name: plant ? plant.nickname ?? plant.name : "Conservatory",
            role: plant ? `${plant.stageName} · ${plantCourse?.code ?? ""} · ${plant.points} growth points` : "Plants arrive with your first course",
            note: "Plants never wilt and never lose a stage. Visit the Conservatory to see your whole collection.",
            statement: plant
              ? `${plant.name} grows only from real learning: a topic tested on your own, a mistake corrected. Missing a day never hurts it.`
              : "Your plants grow only from real learning, and missing a day never hurts them.",
            plant: plant ? <PlantArt art={plant.art} stage={plant.stage} id={`dash-${plant.id}`} size={320} potColor={courseColor(plantCourse?.color).pot} title={`${plant.name}, ${plant.stageName}`} /> : null,
          },
          tools: {
            intro: "TOOLS THAT KEEP STUDYING CALM. EVERYTHING YOU LOG BECOMES REAL EVIDENCE; NOTHING IS ESTIMATED OR INVENTED.",
            title: "Start a focus session",
            href: "/focus",
            items: [
              "Focus sessions log each problem as evidence of mastery",
              "Practice exams are tracked apart from official grades.",
              "The mistake journal brings errors back on a spaced schedule",
              "Scientific calculator with engineering constants, bottom right.",
            ],
            ticker: d.courses.map((c) => c.code),
          },
        }}
      />
    </>
  );
}
