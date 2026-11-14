import Link from "next/link";
import { and, desc, eq, isNull } from "drizzle-orm";
import { ArrowUpRight, Lock } from "lucide-react";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { plantsByCourse } from "@/server/dashboard";
import { syncDiscoveries } from "@/server/discoveries";
import { ACHIEVEMENTS } from "@/server/ledger";
import { xpTotal } from "@/server/ledger";
import { DISCOVERIES } from "@/domain/discoveries";
import { ALL_SPECIES, STAGE_THRESHOLDS, STAGES, type PlantArt as Art } from "@/domain/greenhouse";
import { PlantArt } from "@/components/plant-art";
import { PageTitle } from "@/components/page-title";
import { Eyebrow, SectionTicker, StatGrid, TwoTone } from "@/components/template";
import { courseColor } from "@/lib/format";
import { PlantButton } from "./plant-button";

export const metadata = { title: "Conservatory" };

/** The template's team cards sit on saturated colour fields; Notia uses quiet botanical tints. */
const CARD_TINTS = ["bg-[#e3e9df] dark:bg-[#232a24]", "bg-[#ece6e0] dark:bg-[#2b2622]", "bg-[#e6e3ec] dark:bg-[#26242c]", "bg-[#e0e8e8] dark:bg-[#222a2a]"];

export default async function ConservatoryPage() {
  const user = await requireUser();
  const db = await getDb();
  const [courses, zones, plants, events, achievements, xp, sync] = await Promise.all([
    db.select().from(t.courses).where(and(eq(t.courses.userId, user.id), isNull(t.courses.archivedAt))),
    db.select().from(t.greenhouseZones).where(eq(t.greenhouseZones.userId, user.id)),
    plantsByCourse(db, user.id),
    db.select().from(t.plantGrowthEvents).where(eq(t.plantGrowthEvents.userId, user.id)).orderBy(desc(t.plantGrowthEvents.createdAt)).limit(8),
    db.select().from(t.achievements).where(eq(t.achievements.userId, user.id)),
    xpTotal(db, user.id),
    syncDiscoveries(db, user.id),
  ]);
  const growing = plants.filter((p) => p.isActive && courses.some((c) => c.id === p.courseId));
  const plantName = new Map(plants.map((p) => [p.id, p.nickname ?? p.name]));
  const zoneOptions = zones
    .filter((z) => courses.some((c) => c.id === z.courseId))
    .map((z) => ({ id: z.id, label: courses.find((c) => c.id === z.courseId)!.code }));
  const artFor = (slug: string) => ALL_SPECIES.find((s) => s.slug === slug)?.art as Art | undefined;
  const found = DISCOVERIES.filter((d) => sync.unlocked.has(d.slug)).length;

  return (
    <div className="space-y-16 md:space-y-24">
      <PageTitle eyebrow="Conservatory" lead="Your plants grow from real learning." title="They never wilt, and never lose a stage.">
        Taking a day off changes nothing here. Growth comes only from academic milestones: a topic tested on your own, a mistake corrected, mastery reached.
      </PageTitle>

      {/* Growing now: one plant per course, on the template's tinted portrait cards */}
      <section aria-labelledby="growing" className="space-y-5">
        <Eyebrow>Growing now</Eyebrow>
        <h2 id="growing" className="sr-only">
          Growing now
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {growing.map((p, i) => {
            const course = courses.find((c) => c.id === p.courseId);
            const next = p.stage < STAGES.length - 1 ? STAGE_THRESHOLDS[p.stage + 1] : null;
            return (
              <article key={p.id} className="flex flex-col overflow-hidden rounded-[20px] bg-card">
                <div className={`grid h-56 place-items-end justify-center rounded-[20px] pb-3 ${CARD_TINTS[i % CARD_TINTS.length]}`}>
                  <PlantArt art={p.art} stage={p.stage} id={`cons-${p.id}`} size={170} potColor={courseColor(course?.color).pot} title={`${p.name}, ${p.stageName}`} />
                </div>
                <div className="space-y-2 p-4">
                  <p className="text-[15px] italic">{p.nickname ?? p.name}</p>
                  <p className="font-mono text-[11px] text-muted-foreground">
                    {course?.code} · {p.stageName} ({p.stage + 1}/{STAGES.length})
                  </p>
                  <div className="h-1.5 overflow-hidden rounded-full bg-foreground/10" role="img" aria-label={next ? `${p.progress.pct}% of the way to ${p.progress.next}` : "Fully grown"}>
                    <div className="h-full rounded-full bg-[#3f5a45] dark:bg-[#a9c3a3]" style={{ width: `${p.progress.pct}%` }} />
                  </div>
                  <p className="text-[12px] text-muted-foreground">{next ? `${p.points} growth points · ${p.progress.pointsToNext} to ${p.progress.next}` : `${p.points} growth points · a full Specimen`}</p>
                </div>
              </article>
            );
          })}
          {!growing.length && <p className="text-sm text-muted-foreground">Plants appear here once you have a course.</p>}
        </div>
      </section>

      {/* The collection */}
      <section aria-labelledby="collection" className="space-y-8">
        <SectionTicker word="Anthuriums" id="collection" />
        <TwoTone strong={`${found} of ${DISCOVERIES.length} discovered.`} soft="Each one unlocks at a learning milestone and stays yours for good. Plant it for any course and it starts growing from that course's progress." />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {DISCOVERIES.map((d) => {
            const art = artFor(d.slug);
            const open = sync.unlocked.has(d.slug);
            const [n, goal] = d.progress(sync.counts);
            const plantedIn = plants.filter((p) => p.slug === d.slug).map((p) => courses.find((c) => c.id === p.courseId)?.code).filter(Boolean);
            return (
              <li key={d.slug} className="flex flex-col overflow-hidden rounded-[20px] border border-border bg-card">
                <div className="flex items-center justify-between p-4">
                  <span className="tag-pill">{open ? "Discovered" : "Not yet"}</span>
                  {!open && <Lock className="h-3.5 w-3.5 text-muted-foreground" aria-hidden />}
                </div>
                <div className={open ? "grid place-items-center pb-2" : "grid place-items-center pb-2 opacity-25 grayscale"}>
                  {art && <PlantArt art={art} stage={open ? 3 : 1} id={`disc-${d.slug}`} size={120} potColor="#9c7b62" title={d.scientificName} />}
                </div>
                <div className="space-y-1 px-4 pb-4">
                  <p className="text-[15px] italic">{d.scientificName}</p>
                  <p className="text-[12px] text-muted-foreground">{d.milestone}</p>
                </div>
                <div className="mt-auto">
                  {open ? (
                    <div className="border-t border-border p-3">
                      {plantedIn.length ? <p className="mb-2 font-mono text-[11px] text-muted-foreground">Growing for {plantedIn.join(", ")}</p> : null}
                      <PlantButton slug={d.slug} zones={zoneOptions} />
                    </div>
                  ) : (
                    <StatGrid
                      items={[
                        { value: `${Math.min(n, goal)}/${goal}`, label: "Milestone progress" },
                        { value: `${Math.round((Math.min(n, goal) / goal) * 100)}%`, label: "Of the way there" },
                      ]}
                    />
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Recent growth + achievements */}
      <section className="grid gap-3 lg:grid-cols-[1.3fr_1fr]">
        <div className="rounded-[20px] bg-card p-6">
          <Eyebrow>Recent growth</Eyebrow>
          <ul className="mt-4 divide-y divide-border">
            {events.map((e) => (
              <li key={e.id} className="flex items-start justify-between gap-4 py-2.5 text-sm">
                <span>
                  {e.reason}
                  <span className="block text-[12px] text-muted-foreground">
                    {plantName.get(e.plantId)} · {e.createdAt.toLocaleDateString("en-CA", { month: "short", day: "numeric" })}
                    {e.stageAfter > e.stageBefore ? ` · reached ${STAGES[e.stageAfter]}` : ""}
                  </span>
                </span>
                <span className="font-mono text-[13px]">+{e.points}</span>
              </li>
            ))}
            {!events.length && <li className="py-2 text-sm text-muted-foreground">No growth yet. The first comes from a topic tested on your own, or a corrected mistake.</li>}
          </ul>
        </div>
        <div className="rounded-[20px] bg-[#1a1a1a] p-6 text-white dark:bg-[#1f1f1f]">
          <p className="mono-label text-white/55">{"// Achievements"}</p>
          <p className="mt-3 text-[40px] font-medium leading-none tracking-[-0.05em]">
            {xp}
            <span className="ml-2 text-[14px] font-normal tracking-normal text-white/55">growth XP</span>
          </p>
          <ul className="mt-5 space-y-2">
            {Object.entries(ACHIEVEMENTS).map(([k, a]) => {
              const got = achievements.find((x) => x.key === k);
              return (
                <li key={k} className={got ? "text-[13px]" : "text-[13px] text-white/35"}>
                  <span className="mr-2">{got ? "●" : "○"}</span>
                  {a.title}
                  <span className="block pl-5 text-[11px] text-white/45">{a.description}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <Link href="/greenhouse/field-guide" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        Field guide to every species <ArrowUpRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}
