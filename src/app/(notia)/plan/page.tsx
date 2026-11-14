import { and, asc, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { dashboardData, estimateXp, plantsByCourse } from "@/server/dashboard";
import { buildTodayPlan, upcomingTasks } from "@/server/planner";
import { studyStats } from "@/server/stats";
import { regeneratePlanAction } from "@/app/actions";
import { MissionCard } from "@/components/mission-card";
import { formatDay, isoDayInTz } from "@/domain/dates";
import { BAND_LABEL, type MasteryBand } from "@/domain/mastery";
import { NotiaAccordion } from "@/notia/accordion";
import { NotiaProcess } from "@/notia/process";
import { NotiaStatement } from "@/notia/statement";
import { PlanControls } from "./plan-controls";

export const metadata = { title: "Study Plan" };

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const KIND: Record<string, [string, string]> = { final: ["Final exam", "FE"], midterm: ["Midterm", "MT"], quiz: ["Quiz", "Q"], assignment: ["Assignment", "A"], lab: ["Lab", "L"], project: ["Project", "P"] };

/**
 * Study Plan, built from the template's Statement (today at a glance), FAQ accordion (today's tasks, each
 * row holding the task's actions) and Process (the next study days as steps, upcoming deadlines as cards).
 */
export default async function PlanPage() {
  const user = await requireUser();
  const db = await getDb();
  const now = new Date();
  const today = isoDayInTz(now, user.timezone);
  const [tasks, upcoming, courses, plants, mastery, stats, d] = await Promise.all([
    buildTodayPlan(db, user.id, now),
    upcomingTasks(db, user.id, today, 14),
    db.select().from(t.courses).where(and(eq(t.courses.userId, user.id), isNull(t.courses.archivedAt))).orderBy(asc(t.courses.code)),
    plantsByCourse(db, user.id),
    db.select().from(t.topicMastery).where(eq(t.topicMastery.userId, user.id)),
    studyStats(db, user.id, now),
    dashboardData(db, user.id, now),
  ]);
  const mBy = new Map(mastery.map((m) => [m.topicId, m]));
  const codeOf = (id: string | null) => (id ? courses.find((c) => c.id === id)?.code ?? "" : "");
  const enrich = (x: (typeof tasks)[number]) => ({
    ...x,
    course: x.courseId ? { code: codeOf(x.courseId), color: courses.find((c) => c.id === x.courseId)?.color ?? "sage" } : null,
    mastery: x.topicId ? { band: mBy.get(x.topicId)?.band ?? "not_enough_evidence", score: mBy.get(x.topicId)?.score ?? null } : null,
    xpEstimate: estimateXp(x.durationMin),
    plant: plants.find((p) => p.courseId === x.courseId && p.isActive) ?? null,
  });
  const open = tasks.filter((x) => x.status === "planned").map(enrich);
  const closed = tasks.filter((x) => x.status !== "planned").map(enrich);
  const planned = open.reduce((a, x) => a + x.durationMin, 0);
  const goal = user.dailyStudyMinutes;
  const byDay = new Map<string, typeof upcoming>();
  for (const u of upcoming) if (u.plannedFor !== today) byDay.set(u.plannedFor, [...(byDay.get(u.plannedFor) ?? []), u]);
  const days = [...byDay.entries()].slice(0, 4);
  const exam = d.empty ? null : (d.exams[0] ?? null);
  const courseIdByCode = new Map(courses.map((c) => [c.code, c.id]));

  return (
    <>
      <NotiaStatement
        c={{
          statement: open.length
            ? `${plural(open.length, "task")} today, ${planned} of your ${goal} minutes planned. Start with the first; everything else can wait.`
            : `Nothing open today. ${closed.length ? `${plural(closed.length, "task")} already done or set aside.` : "Rest is part of studying too."}`,
          intro: "Ordered by exam dates, deadlines, prerequisites, mastery gaps and due reviews. Anything you pin or add stays put, and missed tasks roll forward with no penalty.",
          big: { value: `${planned}/${goal}`, label: "Minutes planned today against your daily study time." },
          people: { value: String(open.length), label: open.length === 1 ? "task open today" : "tasks open today" },
          small: { value: String(closed.length), label: "Done or set aside today." },
          dial: { title: "Next two weeks", label: `${plural(upcoming.filter((u) => u.plannedFor !== today).length, "task")} planned across ${plural(byDay.size, "day")}.` },
          quote: {
            text: exam ? `${exam.course} ${exam.title} ${exam.days == null ? "is scheduled; the date is still to be announced." : exam.days === 0 ? "is today." : `is in ${plural(exam.days, "day")}.`}` : "No midterm or final coming up.",
            by: "Upcoming examination",
            badge: exam?.course ?? "",
          },
          news: "The planner never fills more than your daily study time, and moving a task never costs you anything.",
        }}
      />
      <NotiaAccordion
        c={{
          eyebrow: "TODAY",
          intro: "Open a task to start it, move it, mark it done or pin it in place.",
          title: open.length ? "Today's tasks, in order." : "Today is clear.",
          cta: open[0] ? { label: "Start Study", href: `/focus?task=${open[0].id}` } : { label: "Start Study", href: "/focus" },
          initialOpen: open.length ? 0 : -1,
          rows: [
            ...open.map((m, i) => ({
              q: `${String(i + 1).padStart(2, "0")} · ${m.title}${m.course ? ` · ${m.course.code}` : ""} · ${m.durationMin} min`,
              body: (
                <div className="notia-ui-dark">
                  {m.mastery && <p className="mb-2 text-[13px] text-white/60">Demonstrated mastery: {BAND_LABEL[(m.mastery.band ?? "not_enough_evidence") as MasteryBand]}</p>}
                  <MissionCard m={m} today={today} hideTitle />
                </div>
              ),
            })),
            ...(closed.length
              ? [
                  {
                    q: `Done or set aside today · ${closed.length}`,
                    body: (
                      <div className="notia-ui-dark grid gap-3 md:grid-cols-2">
                        {closed.map((m) => (
                          <MissionCard key={m.id} m={m} today={today} compact />
                        ))}
                      </div>
                    ),
                  },
                ]
              : []),
            {
              q: "Add a task",
              body: (
                <div className="notia-ui-dark">
                  <PlanControls today={today} courses={courses.map((c) => ({ id: c.id, code: c.code }))} only="add" />
                </div>
              ),
            },
          ],
          more: {
            heading: "Keep going",
            intro: "The plan comes from your courses, your evidence and your deadlines. These pages feed it.",
            cta: { label: "Progress", href: "/progress" },
            items: [
              { href: "/progress", tag: "Progress", title: "Mastery gaps move tasks up", text: "Topics with little evidence are planned sooner, and due reviews come back on schedule.", where: "Learning Progress" },
              { href: "/practice", tag: "Practice", title: "Practice before the exam", text: "Log past papers and mock exams to see your trend, apart from official grades.", where: "Practice exams" },
              { href: "/archive", tag: "Review", title: "Mistakes come back when due", text: "The mistake journal schedules reviews until you solve a new one on your own.", where: "Mistake journal" },
            ],
          },
        }}
      />
      <NotiaProcess
        c={{
          eyebrow: "COMING UP",
          title: "The next two weeks, as planned today.",
          steps: days.map(([day, items], i) => ({
            num: `// ${String(i + 1).padStart(2, "0")}`,
            title: formatDay(day, { weekday: "long", month: "short", day: "numeric" }),
            tag: `${plural(items.length, "task")} · ${items.reduce((a, x) => a + x.durationMin, 0)} min`,
            text: items.map((x) => `${x.title}${x.courseId ? ` (${codeOf(x.courseId)})` : ""}`).join(" · "),
          })),
          summary: days.length
            ? "MISSED TASKS ROLL FORWARD WITH NO PENALTY. ANYTHING YOU PIN OR ADD STAYS PUT; RE-PLANNING ONLY REORDERS THE REST."
            : "NOTHING SCHEDULED FOR THE NEXT TWO WEEKS YET. NEW TASKS ARE PLANNED EACH MORNING FROM YOUR DEADLINES AND EVIDENCE.",
          build: { label: "Re-plan today", href: "#replan", action: regeneratePlanAction },
          team: {
            title: "Deadlines the plan is working toward.",
            intro: "The next assessments across your courses, from their outlines.",
            cta: { label: "Grades", href: "/grades" },
            items: stats.deadlines.slice(0, 4).map((x) => {
              const [label, abbr] = KIND[x.kind] ?? [x.kind, x.kind.slice(0, 2).toUpperCase()];
              const num = /\d+/.exec(x.title)?.[0] ?? "";
              return {
                title: `${x.course} ${x.title}`.toUpperCase(),
                meta: `${label} · ${x.when} · ${x.days === 0 ? "today" : `in ${plural(x.days, "day")}`}`,
                note: "Tasks for this are planned automatically before the due date, within your daily study time.",
                badge: abbr.length === 1 ? `${abbr}${num}` : abbr,
                href: courseIdByCode.has(x.course) ? `/grades/${courseIdByCode.get(x.course)}` : "/grades",
              };
            }),
          },
        }}
      />
    </>
  );
}
