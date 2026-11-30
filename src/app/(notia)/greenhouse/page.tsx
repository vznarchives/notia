import { and, desc, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { plantsByCourse } from "@/server/dashboard";
import { syncDiscoveries } from "@/server/discoveries";
import { ACHIEVEMENTS } from "@/server/ledger";
import { DISCOVERIES } from "@/domain/discoveries";
import { ALL_SPECIES, STAGE_THRESHOLDS, STAGES, type PlantArt as Art } from "@/domain/greenhouse";
import { PlantArt } from "@/components/plant-art";
import { courseColor } from "@/lib/format";
import { NxPage, NxTabs, PageHeader } from "@/notia/page-header";
import { PlantButton } from "./plant-button";

export const metadata = { title: "Conservatory" };


/**
 * Conservatory: the plants growing now (one per course), the collection as a grid (plant a discovered
 * species for any course; every species' five stages one click away), recent growth and milestones.
 */
export default async function ConservatoryPage({searchParams}:{searchParams:Promise<{view?:string}>}) {
  const {view:requested}=await searchParams;
  const view=["collection","activity"].includes(requested ?? "") ? requested! : "growing";
  const user = await requireUser();
  const db = await getDb();
  const [courses, zones, plants, events, achievements, sync] = await Promise.all([
    db.select().from(t.courses).where(and(eq(t.courses.userId, user.id), isNull(t.courses.archivedAt))),
    db.select().from(t.greenhouseZones).where(eq(t.greenhouseZones.userId, user.id)),
    plantsByCourse(db, user.id),
    db.select().from(t.plantGrowthEvents).where(eq(t.plantGrowthEvents.userId, user.id)).orderBy(desc(t.plantGrowthEvents.createdAt)).limit(12),
    db.select().from(t.achievements).where(eq(t.achievements.userId, user.id)),
    syncDiscoveries(db, user.id),
  ]);
  const codeOf = (id: string | null) => courses.find((c) => c.id === id)?.code ?? "";
  const growing = plants.filter((p) => p.isActive && courses.some((c) => c.id === p.courseId));
  const plantName = new Map(plants.map((p) => [p.id, p.nickname ?? p.name]));
  const zoneOptions = zones.filter((z) => courses.some((c) => c.id === z.courseId)).map((z) => ({ id: z.id, label: codeOf(z.courseId) }));
  const artFor = (slug: string) => ALL_SPECIES.find((s) => s.slug === slug)?.art as Art | undefined;
  const species = (slug: string) => ALL_SPECIES.find((s) => s.slug === slug);
  const found = DISCOVERIES.filter((d) => sync.unlocked.has(d.slug));
  const plantedFor = (slug: string) => growing.filter((p) => p.slug === slug).map((p) => codeOf(p.courseId));
  const got = Object.keys(ACHIEVEMENTS).filter((k) => achievements.some((a) => a.key === k)).length;

  return (
    <NxPage
      big="Conservatory"
      header={
        <PageHeader
          big="Conservatory"
          eyebrow="Conservatory"
          title="Conservatory"
          context="Your learning, growing one course at a time. Plants never wilt or lose progress."
        />
      }
    >
      <div className="notia-plants-workspace"><div className="notia-plan-overview"><div><span>Growing now</span><strong>{growing.length}</strong><small>One plant per course</small></div><div><span>Species discovered</span><strong>{found.length} <small>/ {DISCOVERIES.length}</small></strong><small>Unlocked through learning</small></div><div><span>Milestones reached</span><strong>{got}</strong><small>Of {Object.keys(ACHIEVEMENTS).length} milestones</small></div></div>
        <NxTabs label="Plant sections" active={view} tabs={[{key:"growing",label:"Growing now",href:"/greenhouse"},{key:"collection",label:"Collection",href:"/greenhouse?view=collection"},{key:"activity",label:"Growth & milestones",href:"/greenhouse?view=activity"}]}/>
        {view==="growing" && <section aria-labelledby="growing-h">
          <h2 id="growing-h" className="mb-3 px-1 text-[20px] font-medium tracking-[-0.02em]">
            Growing now
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {growing.map((p) => {
              const c = courses.find((x) => x.id === p.courseId);
              const last = p.stage >= STAGES.length - 1;
              return (
                <li key={p.id} className="nx-card notia-growing-plant">
                  <div className="grid h-44 place-items-end justify-center rounded-[16px] bg-[rgb(244,244,240)]">
                    <PlantArt art={p.art} stage={p.stage} id={`grow-${p.id}`} size={150} potColor={courseColor(c?.color).pot} title={`${p.name}, ${p.stageName}`} />
                  </div>
                  <p className="mt-4 text-[17px] italic">{p.nickname ?? p.name}</p>
                  <p className="text-[13px] text-[rgba(26,26,26,0.6)]">
                    {c?.code} · {p.stageName}, stage {p.stage + 1} of {STAGES.length}
                  </p>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[rgba(26,26,26,0.1)]" role="img" aria-label={last ? "Fully grown" : `${p.progress.pct}% of the way to ${p.progress.next}`}>
                    <div className="h-full rounded-full bg-[#1a1a1a]" style={{ width: `${last ? 100 : p.progress.pct}%` }} />
                  </div>
                  <p className="mt-1.5 text-[12px] text-[rgba(26,26,26,0.55)]">{last ? `${p.points} growth points · a full Specimen` : `${p.points} growth points · ${p.progress.pointsToNext} more to ${p.progress.next}`}</p>
                </li>
              );
            })}
            {!growing.length && <li className="nx-card px-6 py-6 text-[15px] text-[rgba(26,26,26,0.7)]">Plants appear here once you have a course.</li>}
          </ul>
        </section>}

        {view==="collection" && <section aria-labelledby="collection-h">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 px-1">
            <h2 id="collection-h" className="text-[20px] font-medium tracking-[-0.02em]">
              The collection · {found.length} of {DISCOVERIES.length}
            </h2>
            <p className="text-[13px] text-[rgba(26,26,26,0.6)]">Each species unlocks at a learning milestone and stays yours for good.</p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {DISCOVERIES.map((d) => {
              const isFound = sync.unlocked.has(d.slug);
              const art = artFor(d.slug);
              const where = plantedFor(d.slug);
              const [n, goal] = d.progress(sync.counts);
              return (
                <li key={d.slug} className="nx-card notia-collection-plant">
                  <div className={isFound ? "grid h-32 place-items-end justify-center" : "grid h-32 place-items-end justify-center opacity-30 grayscale"}>
                    {art && <PlantArt art={art} stage={isFound ? 3 : 1} id={`col-${d.slug}`} size={110} potColor="#9c7b62" title={d.scientificName} />}
                  </div>
                  <p className="mt-3 text-[15px] italic">{d.scientificName}</p>
                  <p className="text-[12px] text-[rgba(26,26,26,0.6)]">{species(d.slug)?.commonName}</p>
                  <p className="mt-2 text-[13px]">{isFound ? (where.length ? `Growing for ${where.join(", ")}` : "Discovered") : `${Math.min(n, goal)} of ${goal}: ${d.milestone.charAt(0).toLowerCase()}${d.milestone.slice(1)}`}</p>
                  <div className="mt-auto space-y-2 pt-3">
                    {isFound && <PlantButton slug={d.slug} zones={[...zoneOptions].sort((a, b) => Number(where.includes(a.label)) - Number(where.includes(b.label)))} />}
                    {art && (
                      <details>
                        <summary className="cursor-pointer list-none text-[12px] text-[rgba(26,26,26,0.6)] underline-offset-2 hover:underline [&::-webkit-details-marker]:hidden">See all five stages</summary>
                        <div className="mt-2 flex gap-1 overflow-x-auto">
                          {STAGES.map((st, i) => (
                            <figure key={st} className="w-14 shrink-0 text-center">
                              <PlantArt art={art} stage={i} id={`st-${d.slug}-${i}`} size={56} className="mx-auto" potColor="#9c7b62" title={`${d.scientificName}, ${st}`} />
                              <figcaption className="text-[11px] leading-tight text-[rgba(26,26,26,0.65)]">{st}</figcaption>
                              <figcaption className="text-[10px] text-[rgba(26,26,26,0.55)]">{STAGE_THRESHOLDS[i]} pts</figcaption>
                            </figure>
                          ))}
                        </div>
                      </details>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>}

        {view==="activity" && <div className="notia-plants-activity grid items-start gap-6 lg:grid-cols-2">
          <section aria-labelledby="growth-h" className="nx-card p-5">
            <h2 id="growth-h" className="text-[18px] font-medium tracking-[-0.02em]">
              Recent growth
            </h2>
            <ul className="mt-2 divide-y divide-[var(--border)]">
              {events.map((e) => (
                <li key={e.id} className="flex items-start justify-between gap-4 py-2.5 text-[14px]">
                  <span>
                    {e.reason}
                    <span className="block text-[12px] text-[rgba(26,26,26,0.55)]">
                      {plantName.get(e.plantId)} · {e.createdAt.toLocaleDateString("en-CA", { month: "short", day: "numeric" })}
                      {e.stageAfter > e.stageBefore ? ` · reached ${STAGES[e.stageAfter]}` : ""}
                    </span>
                  </span>
                  <span className="font-mono text-[13px]">+{e.points}</span>
                </li>
              ))}
              {!events.length && <li className="py-2 text-[14px] text-[rgba(26,26,26,0.65)]">No growth yet. The first comes from a topic tested on your own, or a corrected mistake.</li>}
            </ul>
          </section>
          <section aria-labelledby="ms-h" className="nx-card p-5">
            <h2 id="ms-h" className="text-[18px] font-medium tracking-[-0.02em]">
              Milestones · {got} of {Object.keys(ACHIEVEMENTS).length}
            </h2>
            <ul className="mt-2 space-y-2">
              {Object.entries(ACHIEVEMENTS).map(([k, a]) => {
                const has = achievements.some((x) => x.key === k);
                return (
                  <li key={k} className={has ? "text-[14px]" : "text-[14px] text-[rgba(26,26,26,0.45)]"}>
                    <span aria-hidden className="mr-2">
                      {has ? "●" : "○"}
                    </span>
                    {a.title}
                    <span className="sr-only">{has ? " (reached)" : " (not yet)"}</span>
                    <span className="block pl-5 text-[12px] text-[rgba(26,26,26,0.5)]">{a.description}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>}
      </div>
    </NxPage>
  );
}
