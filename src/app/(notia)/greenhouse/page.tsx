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
import { NotiaAccordion } from "@/notia/accordion";
import { NotiaExperiences } from "@/notia/experiences";
import { NotiaPricing } from "@/notia/pricing";
import { NotiaStatement } from "@/notia/statement";
import type { PricingTier } from "@/notia/types";
import { PlantButton } from "./plant-button";

export const metadata = { title: "Conservatory" };

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const epithet = (name: string) => name.replace(/^Anthurium\s+/, "");

/**
 * Conservatory, built from the template's Statement (the collection at a glance), testimonial carousel
 * (one card per growing plant), Pricing (discovered / still to find, behind the switch) and FAQ accordion
 * (every species with its five stages and planting; recent growth; milestones reached).
 */
export default async function ConservatoryPage({ searchParams }: { searchParams: Promise<{ open?: string }> }) {
  const { open } = await searchParams;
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
  const missing = DISCOVERIES.filter((d) => !sync.unlocked.has(d.slug));
  const plantedFor = (slug: string) => growing.filter((p) => p.slug === slug).map((p) => codeOf(p.courseId));
  const totalPoints = growing.reduce((s, p) => s + p.points, 0);
  const tallest = [...growing].sort((a, b) => b.stage - a.stage || b.points - a.points)[0];
  const latest = events[0];
  const got = Object.keys(ACHIEVEMENTS).filter((k) => achievements.some((a) => a.key === k)).length;

  const discoveredTier = (d: (typeof DISCOVERIES)[number]): PricingTier => {
    const where = plantedFor(d.slug);
    return {
      name: epithet(d.scientificName),
      figure: String(where.length),
      unit: "",
      caption: where.length === 1 ? "Course growing it" : "Courses growing it",
      summary: species(d.slug)?.commonName ?? d.scientificName,
      cta: "Plant",
      href: `/greenhouse?open=${d.slug}`,
      points: [d.milestone, where.length ? `Growing for ${where.join(", ")}` : "Not planted yet", "Never wilts or loses a stage", "Five stages, Propagation to Specimen"],
    };
  };
  const missingTier = (d: (typeof DISCOVERIES)[number]): PricingTier => {
    const [n, goal] = d.progress(sync.counts);
    return {
      name: epithet(d.scientificName),
      figure: `${Math.round((Math.min(n, goal) / goal) * 100)}%`,
      unit: "",
      caption: "Of the way there",
      summary: d.milestone,
      cta: "See it",
      href: `/greenhouse?open=${d.slug}`,
      points: [`${Math.min(n, goal)} of ${goal} so far`, "Unlocks at a learning milestone", "Stays yours for good once found", species(d.slug)?.commonName ?? d.scientificName],
    };
  };

  const openIdx = open ? DISCOVERIES.findIndex((d) => d.slug === open) : -1;

  return (
    <>
      <NotiaStatement
        c={{
          statement: growing.length
            ? `${plural(growing.length, "plant")} growing, ${found.length} of ${DISCOVERIES.length} Anthuriums discovered. They never wilt and never lose a stage.`
            : "Your plants arrive with your first course. They never wilt and never lose a stage.",
          intro: "Taking a day off changes nothing here. Growth comes only from academic milestones: a topic tested on your own, a mistake corrected, mastery reached.",
          big: { value: `${found.length}/${DISCOVERIES.length}`, label: "Anthuriums discovered in your collection." },
          people: { value: String(growing.length), label: growing.length === 1 ? "plant growing, one per course" : "plants growing, one per course" },
          small: { value: String(totalPoints), label: "Growth points across your plants." },
          dial: { title: tallest ? tallest.stageName : "Propagation", label: tallest ? `${tallest.nickname ?? tallest.name} for ${codeOf(tallest.courseId)} is your most grown plant, stage ${tallest.stage + 1} of ${STAGES.length}.` : "Every plant starts as a rooted cutting." },
          quote: {
            text: latest ? `${latest.reason.replace(/\.$/, "")}. ${plantName.get(latest.plantId) ?? "A plant"} grew by ${latest.points} point${latest.points === 1 ? "" : "s"}${latest.stageAfter > latest.stageBefore ? ` and reached ${STAGES[latest.stageAfter]}` : ""}.` : "No growth yet. The first comes from a topic tested on your own, or a corrected mistake.",
            by: "Latest growth",
            badge: latest ? codeOf(growing.find((p) => p.id === latest.plantId)?.courseId ?? null) : "",
          },
          news: `${plural(got, "milestone")} reached · stages at ${STAGE_THRESHOLDS.join(", ")} growth points · nothing here can be bought or lost.`,
        }}
      />
      <NotiaExperiences
        c={{
          heading: "Growing",
          intro: "One plant per course, growing from that course's real progress. Plant any discovered species for a course below.",
          items: growing.length
            ? growing.map((p) => {
                const code = codeOf(p.courseId);
                const next = p.stage < STAGES.length - 1;
                return {
                  quote: next
                    ? `${p.name} is at the ${p.stageName} stage, ${p.progress.pct}% of the way to ${p.progress.next}: ${p.progress.pointsToNext} more growth points from ${code}.`
                    : `${p.name} is a full Specimen. It keeps every leaf for good, and ${code}'s progress still counts.`,
                  name: (p.nickname ?? epithet(p.name)).toUpperCase(),
                  role: `${p.stageName} · stage ${p.stage + 1} of ${STAGES.length} · ${p.points} points`,
                  href: `/courses/${p.courseId}`,
                  avatar: code.slice(0, 2),
                  badge: code,
                };
              })
            : [{ quote: "Add a course and its plant appears here as a rooted cutting.", name: "CONSERVATORY", role: "Plants arrive with your first course", href: "/courses/new", avatar: "+", badge: "" }],
          news: "Plants grow from evidence, never from time spent or days in a row.",
        }}
      />
      <NotiaPricing
        c={{
          heading: "Anthuriums",
          intro: "Each species unlocks at a learning milestone and stays yours for good. Plant it for any course and it grows from that course's progress.",
          switch: { left: "Discovered", right: "Still to find", note: `(${found.length}/${DISCOVERIES.length})`, label: "Show species still to find" },
          active: found.slice(0, 4).map(discoveredTier),
          archived: missing.slice(0, 4).map(missingTier),
          news: `${found.length} discovered · ${missing.length} still to find · every species is listed below with all five stages.`,
        }}
      />
      <NotiaAccordion
        key={open ?? "none"}
        c={{
          eyebrow: "THE COLLECTION",
          intro: "Every species at every stage. Open a discovered one to plant it for a course; the plant it replaces keeps all its growth.",
          title: "Every Anthurium, every stage.",
          cta: { label: "Practice", href: "/practice" },
          initialOpen: openIdx,
          rows: [
            ...DISCOVERIES.map((d) => {
              const isFound = sync.unlocked.has(d.slug);
              const s = species(d.slug);
              const art = artFor(d.slug);
              const where = plantedFor(d.slug);
              const [n, goal] = d.progress(sync.counts);
              return {
                q: `${d.scientificName} · ${isFound ? (where.length ? `growing for ${where.join(", ")}` : "discovered") : `${Math.min(n, goal)}/${goal} to discover`}`,
                body: (
                  <div className="notia-ui-dark space-y-4">
                    <p className="text-[14px] text-white/70">
                      {s ? `${s.commonName}. ${s.description} ` : ""}
                      {isFound ? "Discovered." : `Unlocks when you ${d.milestone.charAt(0).toLowerCase()}${d.milestone.slice(1)}.`}
                    </p>
                    {art && (
                      <div className={isFound ? "flex gap-3 overflow-x-auto pb-1 text-center md:grid md:grid-cols-5 md:gap-2" : "flex gap-3 overflow-x-auto pb-1 text-center opacity-40 grayscale md:grid md:grid-cols-5 md:gap-2"}>
                        {STAGES.map((st, i) => (
                          <figure key={st} className="w-[104px] shrink-0 md:w-auto">
                            <PlantArt art={art} stage={i} id={`col-${d.slug}-${i}`} size={110} className="mx-auto" potColor="#9c7b62" title={`${d.scientificName}, ${st}`} />
                            <figcaption className="text-[12px]">{st}</figcaption>
                            <figcaption className="font-mono text-[10px] text-white/50">{STAGE_THRESHOLDS[i]} pts</figcaption>
                          </figure>
                        ))}
                      </div>
                    )}
                    {isFound ? (
                      <div className="max-w-sm">
                        <PlantButton slug={d.slug} zones={zoneOptions} />
                      </div>
                    ) : (
                      <p className="font-mono text-[12px] text-white/55">
                        {Math.min(n, goal)} of {goal} so far
                      </p>
                    )}
                  </div>
                ),
              };
            }),
            {
              q: `Recent growth · ${plural(events.length, "event")}`,
              body: (
                <div className="notia-ui-dark">
                  <ul className="divide-y divide-white/10">
                    {events.map((e) => {
                      const p = plants.find((x) => x.id === e.plantId);
                      return (
                        <li key={e.id} className="flex items-start justify-between gap-4 py-2.5 text-[14px]">
                          <span>
                            {e.reason}
                            <span className="block text-[12px] text-white/55">
                              {plantName.get(e.plantId)}
                              {p ? ` · ${codeOf(p.courseId)}` : ""} · {e.createdAt.toLocaleDateString("en-CA", { month: "short", day: "numeric" })}
                              {e.stageAfter > e.stageBefore ? ` · reached ${STAGES[e.stageAfter]}` : ""}
                            </span>
                          </span>
                          <span className="font-mono text-[13px]">+{e.points}</span>
                        </li>
                      );
                    })}
                    {!events.length && <li className="py-2 text-[14px] text-white/60">No growth yet. The first comes from a topic tested on your own, or a corrected mistake.</li>}
                  </ul>
                </div>
              ),
            },
            {
              q: `Milestones reached · ${got} of ${Object.keys(ACHIEVEMENTS).length}`,
              body: (
                <div className="notia-ui-dark">
                  <ul className="space-y-2.5">
                    {Object.entries(ACHIEVEMENTS).map(([k, a]) => {
                      const has = achievements.some((x) => x.key === k);
                      return (
                        <li key={k} className={has ? "text-[14px]" : "text-[14px] text-white/40"}>
                          <span className="mr-2" aria-hidden>
                            {has ? "●" : "○"}
                          </span>
                          {a.title}
                          <span className="sr-only">{has ? " (reached)" : " (not yet)"}</span>
                          <span className="block pl-5 text-[12px] text-white/50">{a.description}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ),
            },
          ],
          more: {
            heading: "Keep going",
            intro: "Growth comes from real learning. These are the places it happens.",
            cta: { label: "Progress", href: "/progress" },
            items: [
              { href: "/focus", tag: "Focus", title: "Solve problems on your own", text: "Correct answers without hints are the main source of growth, and unlock new species.", where: "Focus session" },
              { href: "/archive", tag: "Review", title: "Correct a mistake for real", text: "A new, independent answer resolves a mistake and grows a new leaf.", where: "Mistake journal" },
              { href: "/progress", tag: "Progress", title: "Get topics tested and secure", text: "Coverage and demonstrated mastery milestones unlock the rarer Anthuriums.", where: "Learning Progress" },
            ],
          },
        }}
      />
    </>
  );
}
