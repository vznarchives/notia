import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Quote, TrendingUp } from "lucide-react";
import { getDb } from "@/db/client";
import { requireUser } from "@/server/auth";
import { dashboardData } from "@/server/dashboard";
import { checkDrive } from "@/server/import/fall2026";
import { studyStats } from "@/server/stats";
import { ImportCard } from "@/components/import-card";
import { MissionCard } from "@/components/mission-card";
import { PlantArt } from "@/components/plant-art";
import { PageTitle } from "@/components/page-title";
import { Burst, DarkCta, Eyebrow, SectionTicker, StatGrid, TwoTone } from "@/components/template";
import { courseColor, greeting } from "@/lib/format";
import { formatDay } from "@/domain/dates";
import { BAND_LABEL, type MasteryBand } from "@/domain/mastery";

export const metadata = { title: "Dashboard" };

const KIND: Record<string, string> = { final: "Final exam", midterm: "Midterm", quiz: "Quiz", assignment: "Assignment", lab: "Lab", project: "Project" };

/** A photo dropped at public/backgrounds/hero.jpg replaces the placeholder hillside. */
function heroImage() {
  return fs.existsSync(path.join(process.cwd(), "public", "backgrounds", "hero.jpg")) ? "/backgrounds/hero.jpg" : "/backgrounds/misty-hills.jpg";
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export default async function Dashboard() {
  const user = await requireUser();
  const db = await getDb();
  const d = await dashboardData(db, user.id);

  if (d.empty) {
    const drive = await checkDrive();
    return (
      <div className="space-y-6">
        <PageTitle eyebrow="Welcome" lead={`${greeting(user.displayName)}.`} title="Let's set up your term." />
        <ImportCard driveNote={drive.note} driveReadable={drive.readable} />
      </div>
    );
  }

  const stats = await studyStats(db, user.id);
  const open = d.missions.filter((m) => m.status === "planned");
  const focus = open[0] ?? null;
  const next = open.slice(0, 3);
  const rest = open.length - next.length;
  const L = d.learning;
  const exam = d.exams[0] ?? null;
  const goal = d.progress.dailyMinutes || 120;
  const pct = Math.min(100, Math.round((d.progress.minutes / goal) * 100));
  const band = (focus?.mastery?.band ?? "not_enough_evidence") as MasteryBand;

  return (
    <div className="space-y-16 md:space-y-24">
      {/* ───── Hero: the template's image card, repurposed as "what to do next" ───── */}
      <section aria-labelledby="hello" className="relative -mt-2 overflow-hidden rounded-[20px] bg-[#e6e6e6] text-[#1a1a1a]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={heroImage()} alt="" className="absolute inset-0 h-full w-full object-cover object-[50%_70%]" />
        <div className="absolute inset-x-0 top-0 h-[62%] bg-gradient-to-b from-[#f0f0f0] via-[#f0f0f0]/85 to-transparent" aria-hidden />
        <div className="absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t from-black/75 via-black/35 to-transparent" aria-hidden />

        <div className="relative grid min-h-[600px] gap-8 p-6 sm:p-10 lg:grid-cols-[1fr_330px]">
          <div className="max-w-xl space-y-5 pt-2 sm:pt-6">
            <Eyebrow className="text-[#1a1a1a]/55">{formatDay(d.today, { weekday: "long", month: "long", day: "numeric" })}</Eyebrow>
            <h1 id="hello" className="text-[clamp(2.4rem,4.6vw,3.7rem)] font-medium leading-[1.02] tracking-[-0.045em]">
              <span className="text-[#1a1a1a]/45">{greeting(user.displayName)}.</span>
              <br />
              {focus ? (next.length === 1 ? "One thing today." : `${["", "One", "Two", "Three"][next.length]} things today.`) : "Today is clear."}
            </h1>
            <p className="max-w-sm text-[15px] leading-relaxed text-[#1a1a1a]/75">
              {focus ? "Start with the focus card. Everything else can wait, and moving a task never costs you anything." : "Rest is part of studying too. Add a task from the Study Plan if you want more."}
            </p>
            <DarkCta href={focus ? `/focus?task=${focus.id}` : "/plan"}>{focus ? "Start Study" : "Open Study Plan"}</DarkCta>
          </div>

          {/* The template's outlined feature card ("Digital Brain"), now Today's Focus */}
          {focus && (
            <aside aria-label="Today's focus" className="h-fit self-start rounded-[20px] border-2 border-[#3f5a45]/50 bg-white/95 p-1.5 shadow-[0_10px_30px_rgb(0_0_0/0.08)] backdrop-blur">
              <div className="space-y-3 rounded-[15px] bg-[#1a1a1a] p-5 text-white">
                <div className="flex items-center justify-between">
                  <span className="mono-label text-white/55">{"// Today's focus"}</span>
                  {focus.course && <span className="rounded-full border border-white/25 px-2 py-0.5 font-mono text-[11px]">{focus.course.code}</span>}
                </div>
                <p className="text-[22px] font-medium leading-tight tracking-[-0.03em]">{focus.title}</p>
                {focus.reason && <p className="text-[13px] leading-snug text-white/65">{focus.reason}</p>}
              </div>
              <div className="px-3.5 pb-2 pt-3">
                <StatGrid
                  items={[
                    { value: `${focus.durationMin} min`, label: "Estimated time" },
                    { value: BAND_LABEL[band], label: "Demonstrated mastery" },
                  ]}
                />
                <Link href={`/focus?task=${focus.id}`} className="mt-2 flex items-center justify-between rounded-[10px] px-1 py-2 text-[14px] hover:bg-black/[0.03]">
                  <span>
                    Start this session
                    <span className="block font-mono text-[11px] text-[#1a1a1a]/50">{`// ${KIND[focus.kind] ?? "Study"}`}</span>
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </aside>
          )}

          {/* Bottom strip: the template's proof line + logo row, now coverage + upcoming deadlines */}
          <div className="flex flex-col gap-4 self-end text-white lg:col-span-2 lg:flex-row lg:items-end lg:justify-between">
            <p className="max-w-xs text-[13px] leading-snug text-white/85">
              {plural(L.covered, "topic")} covered of {L.topics}, {plural(L.reviewsDue, "review")} due today.
            </p>
            <ul className="flex flex-wrap items-center gap-x-8 gap-y-2" aria-label="Coming up">
              {stats.deadlines.slice(0, 5).map((x, i) => (
                <li key={i} className="flex items-baseline gap-2">
                  <span className="text-[20px] font-semibold tracking-[-0.03em]">{x.course}</span>
                  <span className="font-mono text-[11px] text-white/70">{x.days === 0 ? "today" : `${x.days}d`}</span>
                </li>
              ))}
              {!stats.deadlines.length && <li className="font-mono text-[12px] text-white/70">{"// nothing due in the next 30 days"}</li>}
            </ul>
          </div>
        </div>
      </section>

      {/* ───── Today's study plan ───── */}
      <section aria-labelledby="plan" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-3">
            <Eyebrow>{"Today's study plan"}</Eyebrow>
            <h2 id="plan" className="text-[clamp(1.6rem,3vw,2.4rem)] font-medium tracking-[-0.04em]">
              {next.length ? "The next three, in order." : "All done for today."}
            </h2>
          </div>
          <Link href="/plan" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            {rest > 0 ? `View ${rest} more in your plan` : "Open the Study Plan"} <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        {next.length ? (
          <div className="grid gap-3 lg:grid-cols-3">
            {next.map((m, i) => (
              <MissionCard key={m.id} m={m} today={d.today} index={i} feature={i === 0} />
            ))}
          </div>
        ) : (
          <div className="rounded-[20px] border border-dashed border-foreground/15 p-8 text-sm text-muted-foreground">
            Nothing left on today&apos;s list. <Link className="underline" href="/plan">Add a task</Link> or open a course.
          </div>
        )}
      </section>

      {/* ───── Progress summary: the template's statement + bento ───── */}
      <section aria-labelledby="progress" className="space-y-8">
        <div className="space-y-4">
          <Eyebrow>Progress summary</Eyebrow>
          <h2 id="progress" className="sr-only">
            Progress summary
          </h2>
          <TwoTone
            strong={`You've covered ${L.covered} of ${L.topics} topics and mastered ${L.mastered}.`}
            soft="Coverage is what you've studied. Mastery only counts what you've shown you can solve on your own."
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.15fr_0.95fr_1fr_1.1fr]">
          {/* dark figure card */}
          <Link href="/progress" className="flex min-h-[300px] flex-col justify-between rounded-[20px] bg-[#1a1a1a] p-6 text-white transition-opacity hover:opacity-95 dark:bg-[#1f1f1f]">
            <span className="grid h-10 w-10 place-items-center rounded-[10px] bg-white text-[#1a1a1a]">
              <TrendingUp className="h-4 w-4" />
            </span>
            <div className="space-y-6">
              <p className="text-[44px] font-medium leading-none tracking-[-0.05em]">
                {L.covered}
                <span className="text-white/35">/{L.topics}</span>
              </p>
              <p className="text-[13px] text-white/70">Topics covered: studied and tested, or marked covered by you.</p>
            </div>
          </Link>

          {/* dashed card + small card */}
          <div className="grid gap-3">
            <Link href="/progress#reviews" className="flex flex-col items-center justify-center gap-2 rounded-[20px] border border-dashed border-foreground/20 p-5 text-center hover:bg-card/50">
              <span className="text-[38px] font-medium leading-none tracking-[-0.05em]">{L.reviewsDue}</span>
              <span className="text-[12px] font-medium">{L.reviewsDue === 1 ? "Review due today" : "Reviews due today"}</span>
            </Link>
            <div className="flex items-center gap-4 rounded-[20px] bg-[#e6e6e6] p-5 dark:bg-[#232323]">
              <span className="text-[34px] font-light leading-none tracking-[-0.05em]">{L.mastered}</span>
              <span className="text-[12px] leading-snug text-muted-foreground">Topics independently mastered (secure, with spaced evidence)</span>
            </div>
          </div>

          {/* ring card */}
          <Link href="/plan" className="flex flex-col justify-between rounded-[20px] bg-[#e6e6e6] p-6 hover:opacity-95 dark:bg-[#232323]">
            <div className="grid place-items-center py-2">
              <svg viewBox="0 0 120 120" className="h-32 w-32" role="img" aria-label={`${d.progress.minutes} of ${goal} minutes studied today`}>
                {Array.from({ length: 48 }, (_, i) => (
                  <line
                    key={i}
                    x1="60"
                    y1="6"
                    x2="60"
                    y2="18"
                    strokeWidth="2"
                    strokeLinecap="round"
                    className={i < Math.round((pct / 100) * 48) ? "stroke-foreground" : "stroke-foreground/15"}
                    transform={`rotate(${i * 7.5} 60 60)`}
                  />
                ))}
                <circle cx="60" cy="60" r="22" className="fill-foreground/80" />
                <text x="60" y="65" textAnchor="middle" className="fill-background font-mono text-[13px]">
                  {pct}%
                </text>
              </svg>
            </div>
            <div className="space-y-1">
              <p className="text-[17px] font-medium tracking-[-0.02em]">Study progress</p>
              <p className="text-[12px] text-muted-foreground">
                {d.progress.minutes} of {goal} focused minutes today · {d.progress.tasksDone}/{d.progress.tasksPlanned} tasks
              </p>
            </div>
          </Link>

          {/* quote card → next exam */}
          <Link href="/grades" className="flex flex-col justify-between rounded-[20px] bg-card p-6 hover:opacity-95">
            <div className="flex items-start justify-between">
              <Quote className="h-6 w-6 fill-current" />
              <span className="font-mono text-[13px] font-semibold">{exam?.course ?? "—"}</span>
            </div>
            <div className="space-y-3">
              <p className="text-[17px] leading-snug tracking-[-0.02em]">
                {exam
                  ? `${exam.title} ${exam.days == null ? "is scheduled, date to be announced." : exam.days === 0 ? "is today." : `is in ${plural(exam.days, "day")}.`}`
                  : "No midterm or final coming up. A good time to consolidate."}
              </p>
              <p className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-foreground/40" /> Upcoming examination
              </p>
            </div>
          </Link>
        </div>

        <p className="flex flex-wrap items-center gap-x-6 gap-y-1 font-mono text-[11px] text-muted-foreground">
          <span className="flex items-center gap-2">
            <Burst className="h-3 w-3" />
            {"//NOTIA"}
          </span>
          <span>{L.started} topics started · {L.proficient} proficient · {L.assessed} assessed · {plural(L.openMistakes, "open mistake")} in the journal</span>
        </p>
      </section>

      {/* ───── Upcoming deadlines: the "Our Works" ticker + case cards ───── */}
      <section aria-labelledby="deadlines" className="space-y-8">
        <SectionTicker word="Deadlines" id="deadlines" />
        {stats.deadlines.length ? (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {stats.deadlines.slice(0, 6).map((x, i) => (
              <li key={i} className="flex flex-col overflow-hidden rounded-[20px] border border-border bg-card">
                <div className="flex items-center gap-2 p-4">
                  <span className="tag-pill">{KIND[x.kind] ?? x.kind}</span>
                </div>
                <div className="flex flex-1 flex-col items-center justify-center gap-1 px-5 pb-6 pt-2 text-center">
                  <span className="text-[26px] font-semibold tracking-[-0.04em]">{x.course}</span>
                  <span className="text-[14px] text-muted-foreground">{x.title}</span>
                </div>
                <StatGrid
                  items={[
                    { value: x.when, label: "Due" },
                    { value: x.days === 0 ? "Today" : plural(x.days, "day"), label: "Time left" },
                  ]}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-[20px] border border-dashed border-foreground/15 p-8 text-sm text-muted-foreground">Nothing is due in the next 30 days.</p>
        )}
        <Link href="/grades" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          All assessments and grades <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </section>

      {/* ───── Conservatory preview: deliberately small and secondary ───── */}
      <section aria-labelledby="conservatory" className="grid gap-3 md:grid-cols-[1fr_1.3fr]">
        <div className="flex flex-col justify-between rounded-[20px] bg-card p-6">
          <div className="space-y-3">
            <Eyebrow>Conservatory</Eyebrow>
            <h2 id="conservatory" className="text-xl font-medium leading-tight tracking-[-0.03em]">
              <span className="text-foreground/40">Your plants grow from real learning.</span> Missing a day never hurts them.
            </h2>
          </div>
          <Link href="/greenhouse" className="mt-6 inline-flex w-fit items-center gap-1 text-sm underline-offset-4 hover:underline">
            Visit the Conservatory <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {d.plants
            .filter((pl) => pl.isActive)
            .slice(0, 3)
            .map((pl) => {
              const course = d.courses.find((c) => c.id === pl.courseId);
              return (
                <Link key={pl.id} href="/greenhouse" className="flex flex-col items-center justify-end rounded-[20px] bg-card px-2 pb-4 pt-6 text-center transition-colors hover:bg-card/70">
                  <PlantArt art={pl.art} stage={pl.stage} id={`dash-${pl.id}`} size={88} potColor={courseColor(course?.color).pot} title={`${pl.name}, ${pl.stageName}`} />
                  <span className="mt-2 text-[12px] italic">{pl.name}</span>
                  <span className="text-[11px] text-muted-foreground">
                    {pl.stageName} · {course?.code}
                  </span>
                </Link>
              );
            })}
        </div>
      </section>
    </div>
  );
}
