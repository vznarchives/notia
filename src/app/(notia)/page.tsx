import Link from "next/link";
import { and, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t_ from "@/db/schema";
import { requireUser } from "@/server/auth";
import { dashboardData } from "@/server/dashboard";
import { checkDrive } from "@/server/import/fall2026";
import { todayTasks } from "@/server/plan-view";
import { studyGlance } from "@/server/glance";
import { readinessOverview } from "@/server/readiness";
import { studyStats } from "@/server/stats";
import { greeting, courseColor } from "@/lib/format";
import { isoDayInTz } from "@/domain/dates";
import { READINESS_LABEL, type ReadinessStatus } from "@/domain/readiness";
import { STAGES } from "@/domain/greenhouse";
import { ImportCard } from "@/components/import-card";
import { PlantArt } from "@/components/plant-art";
import { StudyGlance } from "@/components/stats/study-glance";
import { NotiaHero } from "@/notia/hero";
import { NxButton, NxPage, PageHeader } from "@/notia/page-header";
import { cn } from "@/lib/utils";
import { TodayList } from "./plan/today-list";
import { DashSections } from "./dash-sections";

export const metadata = { title: "Dashboard" };

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const COUNT = ["", "One", "Two", "Three"];
const pctOf = (n: number, d: number) => (d ? `${Math.round((n / d) * 100)}%` : "—");
const STATUS_STYLE: Record<ReadinessStatus, string> = {
  not_established: "border border-dashed border-[rgba(26,26,26,0.3)] text-[rgba(26,26,26,0.7)]",
  early: "bg-[rgba(26,26,26,0.06)] text-[#1a1a1a]",
  developing: "bg-[rgba(26,26,26,0.1)] text-[#1a1a1a]",
  on_track: "bg-[#1a1a1a] text-white",
  strong: "bg-[#1a1a1a] text-white",
};

/**
 * Dashboard. Answers one question first: what should Nadia study today, and how prepared is she?
 * Hero = today's focus. Then collapsible sections (saved per account): today's plan, exam readiness
 * per course, proof of progress, deadlines, one plant. Minimal Dashboard keeps only the essentials.
 */
export default async function Dashboard() {
  const user = await requireUser();
  const db = await getDb();
  const now = new Date();
  const d = await dashboardData(db, user.id, now);

  if (d.empty) {
    const drive = await checkDrive();
    return (
      <NxPage
        header={
          <PageHeader
            eyebrow="Welcome to Notia"
            title={`${greeting(user.displayName)}. Let's set up your term.`}
            context="Add a course, or import your Fall 2026 courses, and Notia will plan what to study each day."
            actions={<NxButton href="/courses/new">Add a course</NxButton>}
          />
        }
      >
        <ImportCard driveNote={drive.note} driveReadable={drive.readable} />
      </NxPage>
    );
  }

  const today = isoDayInTz(now, user.timezone);
  const [{ items, courses }, overview, stats, glance] = await Promise.all([todayTasks(db, user.id, now), readinessOverview(db, user.id, now), studyStats(db, user.id, now), studyGlance(db, user.id, now)]);
  const open = items.filter((x) => x.status === "planned");
  const focus = open[0] ?? null;
  const count = Math.min(open.length, 3);
  const planned = open.reduce((s, x) => s + x.durationMin, 0);
  const exam = d.exams[0] ?? null;
  const plant = d.plants.find((p) => p.isActive && courses.some((c) => c.id === p.courseId)) ?? null;
  const plantCourse = plant ? courses.find((c) => c.id === plant.courseId) : null;
  const courseIdByCode = new Map(courses.map((c) => [c.code, c.id]));
  const t = overview.totals;
  const finalRows = await db
    .select({ courseId: t_.assessments.courseId, dueAt: t_.assessments.dueAt, dateStatus: t_.assessments.dateStatus })
    .from(t_.assessments)
    .where(and(eq(t_.assessments.userId, user.id), eq(t_.assessments.kind, "final"), inArray(t_.assessments.courseId, courses.map((c) => c.id))));
  const finals = courses.map((c) => {
    const f = finalRows.filter((r) => r.courseId === c.id).sort((a, b) => (a.dueAt?.getTime() ?? Infinity) - (b.dueAt?.getTime() ?? Infinity))[0];
    const days = f?.dueAt && f.dateStatus !== "tba" ? Math.max(0, Math.ceil((f.dueAt.getTime() - now.getTime()) / 86_400_000)) : null;
    return { code: c.code, days, has: !!f };
  }).filter((f) => f.has);
  const established = overview.courses.filter((c) => c.readiness.status !== "not_established");
  const examLine = exam ? `${exam.course} ${exam.title} ${exam.days == null ? "(date to be announced)" : exam.days === 0 ? "is today" : `in ${plural(exam.days, "day")}`}` : null;

  return (
    <>
      <NotiaHero
        c={{
          lead: `${greeting(user.displayName)}.`,
          title: focus ? (count === 1 ? "One thing today." : `${COUNT[count]} things today.`) : "Today is clear.",
          lede: "",
          cta: focus ? { label: "Start Study", href: `/focus?task=${focus.id}` } : { label: "Study Plan", href: "/plan" },
          proof: t ? `${t.tested} of ${t.required} required topics tested on your own. ${plural(t.reviewsDue, "review")} due today.` : "",
          // One minimal countdown per course: its final exam.
          ticker: finals.map((f) => `${f.code} final ${f.days == null ? "TBA" : f.days === 0 ? "today" : `${f.days}d`}`),
        }}
      />
      <div className="nx">
        <div className="nx-panel mt-3">
          <div className="nx-wrap">
            <div className="py-8 md:py-10">
              <DashSections
                nextExam={examLine ? <>Next exam: <span className="font-medium text-[#1a1a1a]">{examLine}</span></> : "No midterm or final scheduled."}
                sections={[
                  {
                    key: "plan",
                    title: "Today's study plan",
                    summary: open.length ? `${plural(open.length, "task")} · ${planned} of ${user.dailyStudyMinutes} minutes` : "Nothing left for today",
                    essential: true,
                    body: (
                      <div>
                        <div className="[&>.nx-card]:rounded-none">
                          <TodayList tasks={items} today={today} courses={courses.map((c) => ({ id: c.id, code: c.code }))} group hideAdd />
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] px-5 py-3 text-[13px] text-[rgba(26,26,26,0.6)] md:px-6">
                          <span>
                            {planned} of your {user.dailyStudyMinutes} minutes planned. Moving a task never costs you anything.
                          </span>
                          <Link href="/plan" className="font-medium text-[#1a1a1a] underline-offset-2 hover:underline max-md:-my-2 max-md:py-2">
                            Open Study Plan
                          </Link>
                        </div>
                      </div>
                    ),
                  },
                  {
                    key: "readiness",
                    title: "Exam readiness",
                    summary: established.length ? established.map((c) => `${c.code}: ${READINESS_LABEL[c.readiness.status]}`).join(" · ") : "Not yet established for any course: more independent practice is needed",
                    body: (
                      <div>
                        <div className="hidden grid-cols-[1.1fr_1.1fr_0.7fr_0.7fr_0.7fr_0.6fr_1fr_1.6fr] gap-3 border-b border-[var(--border)] px-6 py-2.5 lg:grid">
                          {["Course", "Next exam", "Covered", "Tested", "Mastered", "Reviews", "Readiness", "Next step"].map((h) => (
                            <span key={h} className="nx-mono text-[11px] text-[rgba(26,26,26,0.5)]">
                              {h}
                            </span>
                          ))}
                        </div>
                        <ul>
                          {overview.courses.map((c) => (
                            <li key={c.courseId} className="grid grid-cols-2 gap-x-3 gap-y-2 border-b border-[var(--border)] px-5 py-4 last:border-b-0 md:px-6 lg:grid-cols-[1.1fr_1.1fr_0.7fr_0.7fr_0.7fr_0.6fr_1fr_1.6fr] lg:items-center">
                              <div className="col-span-2 lg:col-span-1">
                                <Link href={`/courses/${c.courseId}`} className="font-medium hover:underline">
                                  {c.code}
                                </Link>
                                <p className="truncate text-[13px] text-[rgba(26,26,26,0.6)]">{c.title}</p>
                              </div>
                              <p className="col-span-2 text-[14px] lg:col-span-1">
                                {c.exam ? (
                                  <>
                                    {c.exam.title}
                                    <span className="block text-[13px] text-[rgba(26,26,26,0.6)]">{c.exam.date ? `${c.exam.date} · in ${plural(c.exam.days ?? 0, "day")}` : "Date to be announced"}</span>
                                  </>
                                ) : (
                                  <span className="text-[rgba(26,26,26,0.6)]">None scheduled</span>
                                )}
                              </p>
                              <Stat label="Covered" value={pctOf(c.encountered, c.topics)} sub={`${c.encountered}/${c.topics}`} />
                              <Stat label="Tested" value={pctOf(c.tested, c.topics)} sub={`${c.tested}/${c.topics}`} />
                              <Stat label="Mastered" value={pctOf(c.mastered, c.topics)} sub={`${c.mastered}/${c.topics}`} />
                              <Stat label="Reviews" value={String(c.reviewsDue)} sub="due" />
                              <div className="col-span-2 lg:col-span-1">
                                <span className={cn("inline-block rounded-full px-2.5 py-1 text-[12px]", STATUS_STYLE[c.readiness.status])} title={c.readiness.why.join(" · ")}>
                                  {READINESS_LABEL[c.readiness.status]}
                                </span>
                              </div>
                              <div className="col-span-2 text-[14px] lg:col-span-1">
                                {c.next ? (
                                  <Link href={c.next.href} className="underline-offset-2 hover:underline">
                                    {c.next.label}
                                  </Link>
                                ) : (
                                  <span className="text-[rgba(26,26,26,0.6)]">All topics tested</span>
                                )}
                                <p className="text-[12px] text-[rgba(26,26,26,0.5)]">{c.readiness.why.join(" · ")}</p>
                              </div>
                            </li>
                          ))}
                        </ul>
                        <p className="border-t border-[var(--border)] px-5 py-3 text-[13px] text-[rgba(26,26,26,0.6)] md:px-6">
                          Covered means started at all; it never counts as ready on its own. Readiness needs topics tested on your own (at least 3, and a fifth of the course) and goes up with
                          mastery; old evidence, due reviews and weak timed practice hold it back.
                        </p>
                      </div>
                    ),
                  },
                  {
                    key: "stats",
                    title: "Study statistics",
                    summary: overview.proof[0] ?? "Not enough evidence yet: focus time, attempts and grades appear as you log them",
                    body: (
                      <div className="space-y-3 p-1.5 md:p-4">
                        {overview.proof.length > 1 && (
                          <ul className="space-y-1.5 px-2 pt-1 text-[14px]">
                            {overview.proof.slice(1).map((p) => (
                              <li key={p} className="flex gap-2.5">
                                <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1a1a1a]" />
                                {p}
                              </li>
                            ))}
                          </ul>
                        )}
                        <StudyGlance g={glance} />
                      </div>
                    ),
                  },
                  {
                    key: "deadlines",
                    title: "Upcoming deadlines",
                    summary: stats.deadlines[0] ? `Next: ${stats.deadlines[0].course} ${stats.deadlines[0].title}, ${stats.deadlines[0].days === 0 ? "today" : `in ${plural(stats.deadlines[0].days, "day")}`}` : "Nothing due in the next 30 days",
                    body: stats.deadlines.length ? (
                      <ul>
                        {stats.deadlines.slice(0, 6).map((x) => (
                          <li key={`${x.course}-${x.title}`} className="border-b border-[var(--border)] last:border-b-0">
                            <Link href={courseIdByCode.has(x.course) ? `/grades/${courseIdByCode.get(x.course)}` : "/grades"} className="flex items-baseline justify-between gap-3 px-5 py-3 text-[15px] hover:bg-[rgb(250,250,250)] md:px-6">
                              <span>
                                <span className="font-medium">{x.course}</span> {x.title}
                                <span className="ml-2 text-[13px] text-[rgba(26,26,26,0.55)]">{x.when}</span>
                              </span>
                              <span className="shrink-0 text-[13px] text-[rgba(26,26,26,0.6)]">{x.days === 0 ? "today" : `in ${plural(x.days, "day")}`}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="px-6 py-4 text-[15px] text-[rgba(26,26,26,0.7)]">Nothing due in the next 30 days.</p>
                    ),
                  },
                  {
                    key: "garden",
                    title: "Conservatory",
                    summary: plant ? `${plant.nickname ?? plant.name}, ${plant.stageName}` : "Your plants arrive with your courses",
                    body: plant ? (
                      <div className="flex items-center gap-5 px-5 py-4 md:px-6">
                        <PlantArt art={plant.art} stage={plant.stage} id={`dash-${plant.id}`} size={96} potColor={courseColor(plantCourse?.color).pot} title={`${plant.name}, ${plant.stageName}`} />
                        <div className="min-w-0 space-y-1">
                          <p className="text-[16px] italic">{plant.nickname ?? plant.name}</p>
                          <p className="text-[13px] text-[rgba(26,26,26,0.6)]">
                            {plantCourse?.code} · {plant.stageName} (stage {plant.stage + 1} of {STAGES.length}) · grows only from real learning and never wilts
                          </p>
                          <Link href="/greenhouse" className="text-[14px] underline-offset-2 hover:underline">
                            Open the Conservatory
                          </Link>
                        </div>
                      </div>
                    ) : (
                      <p className="px-6 py-4 text-[15px] text-[rgba(26,26,26,0.7)]">Your plants arrive with your courses.</p>
                    ),
                  },
                ]}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <p className="text-[14px]">
      <span className="text-[13px] text-[rgba(26,26,26,0.55)] lg:hidden">{label}: </span>
      <span className="font-medium">{value}</span> <span className="text-[12px] text-[rgba(26,26,26,0.5)]">{sub}</span>
    </p>
  );
}
