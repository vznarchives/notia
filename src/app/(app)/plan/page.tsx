import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { estimateXp, plantsByCourse } from "@/server/dashboard";
import { buildTodayPlan, upcomingTasks } from "@/server/planner";
import { MissionCard } from "@/components/mission-card";
import { PlanControls } from "./plan-controls";
import { formatDay, isoDayInTz } from "@/domain/dates";
import { PageTitle } from "@/components/page-title";

export const metadata = { title: "Plan" };

export default async function PlanPage() {
  const user = await requireUser();
  const db = await getDb();
  const now = new Date();
  const today = isoDayInTz(now, user.timezone);
  const [tasks, upcoming, courses, plants, mastery] = await Promise.all([
    buildTodayPlan(db, user.id, now),
    upcomingTasks(db, user.id, today, 14),
    db.select().from(t.courses).where(eq(t.courses.userId, user.id)).orderBy(asc(t.courses.code)),
    plantsByCourse(db, user.id),
    db.select().from(t.topicMastery).where(eq(t.topicMastery.userId, user.id)),
  ]);
  const mBy = new Map(mastery.map((m) => [m.topicId, m]));
  const enrich = (x: (typeof tasks)[number]) => ({
    ...x,
    course: x.courseId ? { code: courses.find((c) => c.id === x.courseId)?.code ?? "", color: courses.find((c) => c.id === x.courseId)?.color ?? "sage" } : null,
    mastery: x.topicId ? { band: mBy.get(x.topicId)?.band ?? "not_enough_evidence", score: mBy.get(x.topicId)?.score ?? null } : null,
    xpEstimate: estimateXp(x.durationMin),
    plant: plants.find((p) => p.courseId === x.courseId && p.isActive) ?? null,
  });
  const open = tasks.filter((x) => x.status === "planned").map(enrich);
  const closed = tasks.filter((x) => x.status !== "planned").map(enrich);
  const planned = open.reduce((a, x) => a + x.durationMin, 0);
  const byDay = new Map<string, typeof upcoming>();
  for (const u of upcoming) byDay.set(u.plannedFor, [...(byDay.get(u.plannedFor) ?? []), u]);

  return (
    <div className="space-y-12">
      <PageTitle
        eyebrow={formatDay(today, { weekday: "long", month: "long", day: "numeric" })}
        lead="Plan."
        title={`${planned} of ${user.dailyStudyMinutes} minutes planned.`}
        actions={<PlanControls today={today} courses={courses.map((c) => ({ id: c.id, code: c.code }))} />}
      >
        Ordered by exam dates, deadlines, prerequisites, mastery gaps and due reviews. Anything you pin or add stays put, and missed tasks roll forward with no
        penalty.
      </PageTitle>

      <section className="space-y-4" aria-labelledby="today">
        <h2 id="today" className="mono-label text-muted-foreground">
          {`// Today · ${open.length} open`}
        </h2>
        {open.length ? (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {open.map((m, i) => (
              <MissionCard key={m.id} m={m} today={today} index={i} feature={i === 0} />
            ))}
          </div>
        ) : (
          <p className="rounded-[24px] border border-dashed border-foreground/15 p-8 text-sm text-muted-foreground">Nothing open for today.</p>
        )}
        {closed.length > 0 && (
          <details className="rounded-[24px] bg-card p-5">
            <summary className="cursor-pointer text-sm font-medium">Done or set aside today ({closed.length})</summary>
            <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {closed.map((m) => (
                <MissionCard key={m.id} m={m} today={today} compact />
              ))}
            </div>
          </details>
        )}
      </section>

      <section className="space-y-4" aria-labelledby="upcoming">
        <h2 id="upcoming" className="mono-label text-muted-foreground">
          {"// Coming up"}
        </h2>
        {byDay.size === 0 && <p className="text-sm font-light text-muted-foreground">Nothing scheduled for the next two weeks yet. New missions are planned each morning.</p>}
        <div className="space-y-8">
          {[...byDay.entries()].map(([day, items]) => (
            <div key={day}>
              <h3 className="mb-3 text-xl font-medium tracking-[-0.03em]">{formatDay(day, { weekday: "long", month: "short", day: "numeric" })}</h3>
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {items.map((x) => (
                  <MissionCard key={x.id} m={enrich(x)} today={today} compact />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
