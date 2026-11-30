import Link from "next/link";
import { getDb } from "@/db/client";
import { requireUser } from "@/server/auth";
import { dashboardData } from "@/server/dashboard";
import { checkDrive } from "@/server/import/fall2026";
import { todayTasks } from "@/server/plan-view";
import { studyGlance } from "@/server/glance";
import { StudyGlance } from "@/components/stats/study-glance";
import { HomeBanner } from "@/notia/home-banner";
import { readinessOverview } from "@/server/readiness";
import { studyStats } from "@/server/stats";
import { greeting, courseColor } from "@/lib/format";
import { isoDayInTz } from "@/domain/dates";
import { READINESS_LABEL, type ReadinessStatus } from "@/domain/readiness";
import { STAGES } from "@/domain/greenhouse";
import { ImportCard } from "@/components/import-card";
import { PlantArt } from "@/components/plant-art";
import { NxButton, NxPage, PageHeader } from "@/notia/page-header";
import { cn } from "@/lib/utils";
import { TodayList } from "./plan/today-list";
import { DashSections } from "./dash-sections";

export const metadata = { title: "Dashboard" };

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const COUNT = ["", "One", "Two", "Three"];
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
  const [{ items, courses }, overview, stats, glance] = await Promise.all([todayTasks(db, user.id, now), readinessOverview(db, user.id, now), studyStats(db, user.id, now), studyGlance(db,user.id,now)]);
  const open = items.filter((x) => x.status === "planned");
  const focus = open[0] ?? null;
  const count = Math.min(open.length, 3);
  const planned = open.reduce((s, x) => s + x.durationMin, 0);
  const exam = d.exams[0] ?? null;
  const plant = d.plants.find((p) => p.isActive && courses.some((c) => c.id === p.courseId)) ?? null;
  const plantCourse = plant ? courses.find((c) => c.id === plant.courseId) : null;
  const courseIdByCode = new Map(courses.map((c) => [c.code, c.id]));
  const t = overview.totals;
  const established = overview.courses.filter((c) => c.readiness.status !== "not_established");
  const examLine = exam ? `${exam.course} ${exam.title} ${exam.days == null ? "(date to be announced)" : exam.days === 0 ? "is today" : `in ${plural(exam.days, "day")}`}` : null;

  return (
    <div className="notia-home-page">
      <div className="notia-home-hero"><HomeBanner c={{
        lead: `${greeting(user.displayName, now, user.timezone)}.`,
        title: focus ? (count === 1 ? "One thing today." : `${COUNT[count]} things today.`) : "Today is clear.",
        lede: "", cta: { label: focus ? "Start Study" : "Study Plan", href: focus ? `/focus?task=${focus.id}` : "/plan" },
        proof: t ? `${t.tested} of ${t.required} required topics tested on your own. ${plural(t.reviewsDue, "review")} due today.` : "",
        ticker: overview.courses.filter(c=>c.exam).map(c=>`${c.code} final · ${c.exam!.date ?? "Date TBA"}`),
      }} /></div>
      <div className="nx">
        <div className="nx-panel">
          <div className="nx-wrap">
            <div className="notia-dashboard-content">
              <section className="notia-home-stats" aria-label="Study statistics"><StudyGlance g={glance} /></section>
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
                        <div className="notia-home-plan">
                          <TodayList tasks={items} today={today} courses={courses.map((c) => ({ id: c.id, code: c.code }))} hideAdd prominentDates />
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] px-5 py-3 text-[13px] text-[rgba(26,26,26,0.6)] md:px-6">
                          <span>
                            {planned} of your {user.dailyStudyMinutes} minutes planned.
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
                        <div className="hidden grid-cols-[1.1fr_1.1fr_0.8fr_1.6fr] gap-3 border-b border-[var(--border)] px-6 py-2.5 lg:grid">
                          {["Course", "Next exam", "Readiness", "Next step"].map((h) => (
                            <span key={h} className="nx-mono text-[11px] text-[rgba(26,26,26,0.5)]">
                              {h}
                            </span>
                          ))}
                        </div>
                        <ul>
                          {overview.courses.map((c) => (
                            <li key={c.courseId} className="grid grid-cols-2 gap-x-3 gap-y-2 border-b border-[var(--border)] px-5 py-4 last:border-b-0 md:px-6 lg:grid-cols-[1.1fr_1.1fr_0.8fr_1.6fr] lg:items-center">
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
                                    <span className="block text-[13px] text-[rgba(26,26,26,0.6)]">{c.exam.date ? c.exam.date : "Date to be announced"}</span>
                                  </>
                                ) : (
                                  <span className="text-[rgba(26,26,26,0.6)]">None scheduled</span>
                                )}
                              </p>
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

                              </div>
                            </li>
                          ))}
                        </ul>
                        <div className="border-t border-[var(--border)] px-6 py-4"><Link href="/progress" className="text-sm underline underline-offset-4">View topic progress</Link></div>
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
    </div>
  );
}
