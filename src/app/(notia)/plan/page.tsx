import Link from "next/link";
import { and, asc, eq, inArray, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { dashboardData } from "@/server/dashboard";
import { buildTodayPlan, upcomingTasks } from "@/server/planner";
import { studyStats } from "@/server/stats";
import { formatDay, isoDayInTz } from "@/domain/dates";
import { BAND_LABEL, type MasteryBand } from "@/domain/mastery";
import { NxButton, PageHeader } from "@/notia/page-header";
import { ReplanButton } from "./replan-button";
import { TodayList, type PlanTask } from "./today-list";

export const metadata = { title: "Study Plan" };

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/**
 * Study Plan: one ordered list for today (start, done, move, pin, edit, add), with the next days and
 * the deadlines the plan works toward beside it. Purpose: know what to do now, and change it easily.
 */
export default async function PlanPage() {
  const user = await requireUser();
  const db = await getDb();
  const now = new Date();
  const today = isoDayInTz(now, user.timezone);
  const [tasks, upcoming, courses, stats, d] = await Promise.all([
    buildTodayPlan(db, user.id, now),
    upcomingTasks(db, user.id, today, 7),
    db.select().from(t.courses).where(and(eq(t.courses.userId, user.id), isNull(t.courses.archivedAt))).orderBy(asc(t.courses.code)),
    studyStats(db, user.id, now),
    dashboardData(db, user.id, now),
  ]);
  const topicIds = [...new Set(tasks.map((x) => x.topicId).filter((v): v is string => !!v))];
  const [topics, mastery] = topicIds.length
    ? await Promise.all([
        db.select({ id: t.syllabusTopics.id, code: t.syllabusTopics.code, title: t.syllabusTopics.title }).from(t.syllabusTopics).where(inArray(t.syllabusTopics.id, topicIds)),
        db.select().from(t.topicMastery).where(and(eq(t.topicMastery.userId, user.id), inArray(t.topicMastery.topicId, topicIds))),
      ])
    : [[], []];
  const codeOf = (id: string | null) => (id ? (courses.find((c) => c.id === id)?.code ?? null) : null);
  const items: PlanTask[] = tasks.map((x) => {
    const tp = topics.find((y) => y.id === x.topicId);
    const m = mastery.find((y) => y.topicId === x.topicId);
    return {
      id: x.id,
      title: x.title,
      label: (() => {
        const code = codeOf(x.courseId);
        return code && x.title.startsWith(`${code}: `) ? x.title.slice(code.length + 2).replace(/^./, (ch) => ch.toUpperCase()) : x.title;
      })(),
      reason: x.reason,
      kind: x.kind,
      durationMin: x.durationMin,
      status: x.status,
      pinned: x.pinned,
      carried: x.rescheduledCount > 0,
      course: codeOf(x.courseId),
      topic: tp ? `${tp.code ? `${tp.code} ` : ""}${tp.title}` : null,
      mastery: x.topicId ? BAND_LABEL[(m?.band ?? "not_enough_evidence") as MasteryBand] : null,
      mine: x.source === "user",
    };
  });
  const open = items.filter((x) => x.status === "planned");
  const planned = open.reduce((s, x) => s + x.durationMin, 0);
  const goal = user.dailyStudyMinutes;
  const exam = d.empty ? null : (d.exams[0] ?? null);
  const byDay = new Map<string, typeof upcoming>();
  for (const u of upcoming) byDay.set(u.plannedFor, [...(byDay.get(u.plannedFor) ?? []), u]);
  const courseIdByCode = new Map(courses.map((c) => [c.code, c.id]));

  return (
    <div className="nx">
      <div className="nx-panel">
        <div className="nx-wrap pb-16">
          <PageHeader
            eyebrow={`Study Plan · ${formatDay(today, { weekday: "long", month: "long", day: "numeric" })}`}
            title="Today's plan"
            context={
              <>
                {open.length ? `${plural(open.length, "task")}, in order of priority. ` : "Nothing left for today. "}
                {exam ? `${exam.course} ${exam.title} ${exam.days == null ? "date to be announced" : exam.days === 0 ? "is today" : `in ${plural(exam.days, "day")}`}.` : ""}
              </>
            }
            actions={
              <>
                {open[0] && <NxButton href={`/focus?task=${open[0].id}`}>Start the first task</NxButton>}
                <ReplanButton />
              </>
            }
          >
            <div className="mt-6 max-w-xl">
              <div className="flex justify-between text-[13px] text-[rgba(26,26,26,0.6)]">
                <span>
                  {planned} of your {goal} minutes planned
                </span>
                <Link href="/settings?open=you" className="underline-offset-2 hover:text-[#1a1a1a] hover:underline">
                  Change daily time
                </Link>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[rgba(26,26,26,0.1)]" role="img" aria-label={`${planned} of ${goal} minutes planned`}>
                <div className="h-full rounded-full bg-[#1a1a1a]" style={{ width: `${Math.min(100, Math.round((planned / Math.max(1, goal)) * 100))}%` }} />
              </div>
            </div>
          </PageHeader>

          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <section aria-label="Today">
              <TodayList tasks={items} today={today} courses={courses.map((c) => ({ id: c.id, code: c.code }))} />
              <p className="mt-3 px-1 text-[13px] text-[rgba(26,26,26,0.55)]">The plan never fills more than your daily time. Moving or skipping a task never costs you anything; pinned and your own tasks stay put when you re-plan.</p>
            </section>

            <aside className="space-y-6">
              <section aria-labelledby="next-days" className="nx-card p-5">
                <h2 id="next-days" className="nx-mono text-[rgba(26,26,26,0.55)]">
                  Next 7 days
                </h2>
                {byDay.size ? (
                  <ul className="mt-3 divide-y divide-[var(--border)]">
                    {[...byDay.entries()].map(([day, xs]) => (
                      <li key={day} className="py-3">
                        <p className="flex justify-between text-[14px] font-medium">
                          {formatDay(day, { weekday: "long", month: "short", day: "numeric" })}
                          <span className="font-normal text-[rgba(26,26,26,0.55)]">{xs.reduce((s, x) => s + x.durationMin, 0)} min</span>
                        </p>
                        <ul className="mt-1 space-y-0.5 text-[13px] text-[rgba(26,26,26,0.65)]">
                          {xs.map((x) => (
                            <li key={x.id}>
                              {x.title}
                              {x.courseId && !x.title.startsWith(codeOf(x.courseId) ?? "~") ? ` · ${codeOf(x.courseId)}` : ""}
                            </li>
                          ))}
                        </ul>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-[14px] text-[rgba(26,26,26,0.65)]">Nothing planned ahead yet. New tasks are planned each morning from your deadlines and evidence.</p>
                )}
              </section>

              <section aria-labelledby="deadlines" className="nx-card p-5">
                <h2 id="deadlines" className="nx-mono text-[rgba(26,26,26,0.55)]">
                  Deadlines ahead
                </h2>
                {stats.deadlines.length ? (
                  <ul className="mt-3 divide-y divide-[var(--border)]">
                    {stats.deadlines.slice(0, 5).map((x) => (
                      <li key={`${x.course}-${x.title}`} className="py-2.5">
                        <Link href={courseIdByCode.has(x.course) ? `/grades/${courseIdByCode.get(x.course)}` : "/grades"} className="flex items-baseline justify-between gap-3 text-[14px] hover:underline">
                          <span>
                            <span className="font-medium">{x.course}</span> {x.title}
                          </span>
                          <span className="shrink-0 text-[13px] text-[rgba(26,26,26,0.55)]">{x.days === 0 ? "today" : `in ${plural(x.days, "day")}`}</span>
                        </Link>
                        <p className="text-[12px] text-[rgba(26,26,26,0.5)]">{x.when}</p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-[14px] text-[rgba(26,26,26,0.65)]">No dated assessments yet. Add them on a course&apos;s Grades page.</p>
                )}
              </section>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
