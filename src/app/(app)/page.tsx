import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getDb } from "@/db/client";
import { requireUser } from "@/server/auth";
import { dashboardData } from "@/server/dashboard";
import { checkDrive } from "@/server/import/fall2026";
import { studyStats } from "@/server/stats";
import { ImportCard } from "@/components/import-card";
import { MissionCard } from "@/components/mission-card";
import { PlantArt } from "@/components/plant-art";
import { PageTitle } from "@/components/page-title";
import { StudyBento } from "@/components/stats/study-bento";
import { courseColor, greeting } from "@/lib/format";
import { formatDay } from "@/domain/dates";

export const metadata = { title: "Today" };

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
  const top = open.slice(0, 3);
  const rest = open.length - top.length;

  return (
    <div className="space-y-12">
      <PageTitle
        eyebrow={formatDay(d.today, { weekday: "long", month: "long", day: "numeric" })}
        lead={`${greeting(user.displayName)}.`}
        title={top.length ? (top.length === 1 ? "One thing worth doing today." : `${["", "One", "Two", "Three"][top.length]} things worth doing today.`) : "Nothing left on today's list."}
      >
        {top.length ? "That's enough. Everything else can wait, and moving a task never costs you anything." : "Rest is part of studying too."}
      </PageTitle>

      {d.exams.length > 0 && (
        <ul className="-mt-6 flex flex-wrap gap-2" aria-label="Exam countdowns">
          {d.exams.map((e, i) => (
            <li key={i} className="tag-pill bg-card px-3 py-1.5 normal-case">
              <span className="font-semibold">{e.course}</span>
              <span className="text-muted-foreground">{e.title}</span>
              <span>{e.days == null ? "date TBA" : e.days === 0 ? "today" : `${e.days}d`}</span>
            </li>
          ))}
        </ul>
      )}

      <section aria-labelledby="missions" className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 id="missions" className="mono-label text-muted-foreground">
            {"// Today's missions"}
          </h2>
          <Link href="/plan" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            {rest > 0 ? `${rest} more in your plan` : "Open plan"} <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        {top.length ? (
          <div className="grid gap-3 lg:grid-cols-3">
            {top.map((m, i) => (
              <MissionCard key={m.id} m={m} today={d.today} index={i} feature={i === 0} />
            ))}
          </div>
        ) : (
          <div className="rounded-[24px] border border-dashed border-foreground/15 p-8 text-sm text-muted-foreground">
            All done for today. If you want more, <Link className="underline" href="/plan">add a task</Link> or open a course.
          </div>
        )}
      </section>

      <section aria-label="Your study in numbers">
        <StudyBento data={stats} title="Your study" subtitle="From logged work only" />
      </section>

      <section aria-labelledby="greenhouse" className="grid gap-3 md:grid-cols-[1fr_1.4fr]">
        <div className="flex flex-col justify-between rounded-[24px] bg-card p-6">
          <div className="space-y-3">
            <h2 id="greenhouse" className="mono-label text-muted-foreground">
              {"// Greenhouse"}
            </h2>
            <p className="text-2xl font-medium leading-tight tracking-[-0.03em]">
              <span className="text-foreground/40">Plants only grow.</span> Missing a day never hurts them.
            </p>
            <p className="text-sm font-light text-muted-foreground">
              Ready to tend: {d.care.water} water · {d.care.light} light · {d.care.nutrients} nutrients
            </p>
          </div>
          <Link href="/greenhouse" className="mt-6 inline-flex w-fit items-center gap-1 text-sm underline-offset-4 hover:underline">
            Visit the greenhouse <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {d.plants
            .filter((pl) => pl.isActive)
            .map((pl) => {
              const course = d.courses.find((c) => c.id === pl.courseId);
              return (
                <Link key={pl.id} href="/greenhouse" className="flex flex-col items-center justify-end rounded-[24px] bg-card px-2 pb-4 pt-6 text-center transition-colors hover:bg-card/70">
                  <PlantArt art={pl.art} stage={pl.stage} id={`dash-${pl.id}`} size={96} potColor={courseColor(course?.color).pot} title={`${pl.name}, ${pl.stageName}`} />
                  <span className="tag-pill mt-2">{course?.code}</span>
                  <span className="mt-1 text-[11px] font-light text-muted-foreground">{pl.stageName}</span>
                </Link>
              );
            })}
        </div>
      </section>
    </div>
  );
}
