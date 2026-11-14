import { and, asc, desc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { plantsByCourse } from "@/server/dashboard";
import { tokenBalance } from "@/server/greenhouse";
import { careBalances } from "@/server/ledger";
import { EXCLUDED_SPECIES, RARITY_TIERS, STAGE_THRESHOLDS, STAGES, type PlantArt as Art } from "@/domain/greenhouse";
import { bandRank } from "@/domain/mastery";
import { CARE_LABEL, CARE_RULES, GROWTH_RULES } from "@/domain/rewards";
import { Conservatory, type ZoneLayout } from "./conservatory";
import { Shop } from "./greenhouse-controls";
import { CtaLink, PageTitle } from "@/components/page-title";

export const metadata = { title: "Conservatory" };

export default async function GreenhousePage() {
  const user = await requireUser();
  const db = await getDb();
  const [courses, zones, plants, species, decorations, inventory, events, balance, care, layouts, topics, mastery] = await Promise.all([
    db.select().from(t.courses).where(eq(t.courses.userId, user.id)),
    db.select().from(t.greenhouseZones).where(eq(t.greenhouseZones.userId, user.id)).orderBy(asc(t.greenhouseZones.position)),
    plantsByCourse(db, user.id),
    db.select().from(t.plantSpecies).orderBy(asc(t.plantSpecies.costTokens)),
    db.select().from(t.decorations).orderBy(asc(t.decorations.costTokens)),
    db.select().from(t.inventoryItems).where(eq(t.inventoryItems.userId, user.id)),
    db.select().from(t.plantGrowthEvents).where(eq(t.plantGrowthEvents.userId, user.id)).orderBy(desc(t.plantGrowthEvents.createdAt)).limit(300),
    tokenBalance(db, user.id),
    careBalances(db, user.id),
    db.select().from(t.greenhouseLayouts).where(eq(t.greenhouseLayouts.userId, user.id)),
    db.select({ id: t.syllabusTopics.id, courseId: t.syllabusTopics.courseId }).from(t.syllabusTopics).where(and(eq(t.syllabusTopics.userId, user.id), eq(t.syllabusTopics.level, "topic"))),
    db.select().from(t.topicMastery).where(eq(t.topicMastery.userId, user.id)),
  ]);
  const tier = (k: string) => RARITY_TIERS.find((r) => r.key === k)?.label ?? k;
  const decoBy = new Map(decorations.map((d) => [d.id, d]));
  const mBy = new Map(mastery.map((m) => [m.topicId, m.band]));

  return (
    <div className="space-y-8">
      <PageTitle
        eyebrow="Greenhouse"
        lead="Plants grow only from real academic work."
        title="They never wilt or lose a stage."
        actions={
          <>
            <span className="tag-pill bg-card px-3 py-1.5 normal-case">{balance} botanical tokens</span>
            <CtaLink href="/greenhouse/field-guide">Field guide</CtaLink>
          </>
        }
      >
        If you take time off, they simply wait.
      </PageTitle>

      <Conservatory
        care={care}
        starters={species.filter((s) => s.isStarter).map((s) => ({ slug: s.slug, name: s.scientificName }))}
        zones={zones.map((z) => {
          const course = courses.find((c) => c.id === z.courseId);
          const ids = topics.filter((x) => x.courseId === z.courseId).map((x) => x.id);
          return {
            id: z.id,
            name: z.name,
            courseCode: course?.code ?? "",
            courseTitle: course?.title ?? "",
            mastery: {
              topics: ids.length,
              strong: ids.filter((id) => bandRank(mBy.get(id) ?? "") >= bandRank("proficient")).length,
              evidenced: ids.filter((id) => (mBy.get(id) ?? "not_enough_evidence") !== "not_enough_evidence").length,
            },
            layout: (layouts.find((l) => l.zoneId === z.id)?.layout ?? {}) as ZoneLayout,
            decorations: inventory.filter((i) => i.placedZoneId === z.id).map((i) => decoBy.get(i.decorationId)?.name ?? ""),
          };
        })}
        plants={plants.map((p) => ({
          id: p.id,
          zoneId: p.zoneId,
          name: p.name,
          commonName: p.commonName,
          nickname: p.nickname,
          slug: p.slug,
          art: p.art as Art,
          stage: p.stage,
          points: p.points,
          pct: p.progress.pct,
          next: p.progress.next,
          pointsToNext: p.progress.pointsToNext,
          isActive: p.isActive,
          canSwap: p.points === 0 && p.acquiredVia === "starter",
          events: events
            .filter((e) => e.plantId === p.id)
            .slice(0, 6)
            .map((e) => ({
              id: e.id,
              points: e.points,
              reason: e.reason,
              at: e.createdAt.toLocaleDateString("en-CA", { month: "short", day: "numeric" }),
              advancedTo: e.stageAfter > e.stageBefore ? STAGES[e.stageAfter] : null,
            })),
        }))}
      />

      <Shop
        balance={balance}
        zones={zones.map((z) => ({ id: z.id, name: z.name }))}
        species={species.map((s) => ({ slug: s.slug, name: s.scientificName, common: s.commonName, tier: tier(s.rarityTier), cost: s.costTokens, description: s.description, art: s.art as Art }))}
        decorations={decorations.map((d) => ({ slug: d.slug, name: d.name, cost: d.costTokens, description: d.description }))}
        inventory={inventory.map((i) => ({ id: i.id, name: decoBy.get(i.decorationId)?.name ?? "", zoneId: i.placedZoneId }))}
      />

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-[24px] bg-card p-6 text-sm">
          <h2 className="text-lg">How growth works</h2>
          <ul className="mt-2 space-y-1 text-muted-foreground">
            <li>Stages: {STAGES.map((s, i) => `${s} (${STAGE_THRESHOLDS[i]})`).join(" → ")}</li>
            {(["water", "light", "nutrients"] as const).map((r) => (
              <li key={r}>
                <strong className="text-foreground">{CARE_LABEL[r].name}</strong> (+{CARE_RULES.growth[r]} each): {CARE_LABEL[r].earnedBy.toLowerCase()}.
              </li>
            ))}
            <li>Topic independently tested for the first time: +{GROWTH_RULES.topicIndependentlyTested} (automatic)</li>
            <li>Mastery reaches a higher band: +{GROWTH_RULES.masteryBandUpPerStep} per band (automatic)</li>
            <li>New leaf: correcting an earlier mistake on a topic: +{GROWTH_RULES.newLeafPerCorrectedMistake} (automatic)</li>
            <li>Recording a grade: +{GROWTH_RULES.assessmentRecorded} (automatic)</li>
            <li>Rarity tiers are fictional game labels, not real-world value.</li>
          </ul>
        </div>
        <details className="rounded-[24px] bg-card p-6 text-sm">
          <summary className="cursor-pointer text-lg">Reserved species</summary>
          <p className="mt-2 text-muted-foreground">These belong to your separate habit garden, so Notia will never grow them (the database refuses them too):</p>
          <ul className="mt-2 grid grid-cols-1 gap-x-4 text-muted-foreground sm:grid-cols-2">
            {EXCLUDED_SPECIES.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </details>
      </section>
    </div>
  );
}
