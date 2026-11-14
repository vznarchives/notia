import { and, asc, eq, sql } from "drizzle-orm";
import type { Db } from "@/db/create";
import * as t from "@/db/schema";
import { applyGrowth, isExcludedSpecies, STARTER_SPECIES, ZONE_AMBIENCES } from "@/domain/greenhouse";
import { CARE_LABEL, CARE_RULES, type CareResource } from "@/domain/rewards";
import { careBalances, recordCare, recordTokens, unlockAchievement } from "./ledger";

/** One zone per course, each with one starter plant (distinct species where possible). */
export async function ensureGreenhouse(db: Db, userId: string, preferred: Record<string, string> = {}) {
  const courses = await db.select().from(t.courses).where(eq(t.courses.userId, userId)).orderBy(asc(t.courses.createdAt));
  const zones = await db.select().from(t.greenhouseZones).where(eq(t.greenhouseZones.userId, userId));
  const plants = await db.select().from(t.ownedPlants).where(eq(t.ownedPlants.userId, userId));
  const species = await db.select().from(t.plantSpecies);
  const usedSlugs = new Set(plants.map((p) => species.find((s) => s.id === p.speciesId)?.slug));

  for (const [i, c] of courses.entries()) {
    let zone = zones.find((z) => z.courseId === c.id);
    if (!zone) {
      [zone] = await db
        .insert(t.greenhouseZones)
        .values({ userId, courseId: c.id, name: `${c.code} bench`, ambience: ZONE_AMBIENCES[i % ZONE_AMBIENCES.length], position: i })
        .returning();
    }
    if (plants.some((p) => p.zoneId === zone!.id)) continue;
    const wanted = preferred[c.code];
    const pick =
      species.find((s) => s.slug === wanted && !usedSlugs.has(s.slug)) ??
      species.find((s) => s.isStarter && !usedSlugs.has(s.slug)) ??
      species.find((s) => s.isStarter);
    if (!pick) continue;
    if (isExcludedSpecies(pick.scientificName, pick.commonName, pick.slug)) throw new Error("Excluded species in catalogue");
    usedSlugs.add(pick.slug);
    await db.insert(t.ownedPlants).values({ userId, speciesId: pick.id, zoneId: zone.id, acquiredVia: "starter", isActive: true });
  }
}

export async function activePlantForCourse(db: Db, userId: string, courseId: string) {
  const rows = await db
    .select({ plant: t.ownedPlants, species: t.plantSpecies })
    .from(t.ownedPlants)
    .innerJoin(t.greenhouseZones, eq(t.ownedPlants.zoneId, t.greenhouseZones.id))
    .innerJoin(t.plantSpecies, eq(t.ownedPlants.speciesId, t.plantSpecies.id))
    .where(and(eq(t.ownedPlants.userId, userId), eq(t.greenhouseZones.courseId, courseId), eq(t.ownedPlants.isActive, true)))
    .orderBy(asc(t.ownedPlants.acquiredAt))
    .limit(1);
  return rows[0] ?? null;
}

/**
 * Persist a growth event and advance the plant. Idempotent per key.
 * Returns null if this event was already applied.
 */
export async function growPlant(
  db: Db,
  userId: string,
  plantId: string,
  award: { points: number; eventType: string; reason: string; sourceType: string; sourceId?: string | null; idempotencyKey: string },
) {
  if (!(award.points > 0)) return null;
  const [plant] = await db
    .select()
    .from(t.ownedPlants)
    .where(and(eq(t.ownedPlants.id, plantId), eq(t.ownedPlants.userId, userId)))
    .for("update");
  if (!plant) throw new Error("Plant not found");
  const next = applyGrowth({ points: plant.growthPoints, stage: plant.stage }, award.points);
  const inserted = await db
    .insert(t.plantGrowthEvents)
    .values({
      userId,
      plantId,
      points: award.points,
      eventType: award.eventType,
      reason: award.reason,
      sourceType: award.sourceType,
      sourceId: award.sourceId ?? null,
      stageBefore: plant.stage,
      stageAfter: next.stage,
      idempotencyKey: award.idempotencyKey,
    })
    .onConflictDoNothing()
    .returning();
  if (!inserted.length) return null;
  await db.update(t.ownedPlants).set({ growthPoints: next.points, stage: next.stage }).where(eq(t.ownedPlants.id, plantId));
  return { event: inserted[0], ...next };
}

export async function tokenBalance(db: Db, userId: string) {
  const [r] = await db
    .select({ bal: sql<number>`coalesce(sum(${t.botanicalTokenTransactions.amount}), 0)::int` })
    .from(t.botanicalTokenTransactions)
    .where(eq(t.botanicalTokenTransactions.userId, userId));
  return Number(r?.bal ?? 0);
}

export async function buyDecoration(db: Db, userId: string, slug: string) {
  return db.transaction(async (tx) => {
    const [deco] = await tx.select().from(t.decorations).where(eq(t.decorations.slug, slug));
    if (!deco) throw new Error("Unknown decoration");
    const bal = await tokenBalance(tx as unknown as Db, userId);
    if (bal < deco.costTokens) throw new Error(`Not enough tokens (${bal} of ${deco.costTokens}).`);
    const txRow = await recordTokens(tx as unknown as Db, userId, {
      amount: -deco.costTokens,
      rule: "spend_decoration",
      reason: `Bought ${deco.name}`,
      sourceType: "decoration",
      sourceId: deco.id,
      idempotencyKey: `buy:${deco.slug}:${crypto.randomUUID()}`,
    });
    const [item] = await tx.insert(t.inventoryItems).values({ userId, decorationId: deco.id, tokenTransactionId: txRow?.id ?? null }).returning();
    return item;
  });
}

export async function buyPlant(db: Db, userId: string, speciesSlug: string, zoneId: string) {
  return db.transaction(async (tx) => {
    const [sp] = await tx.select().from(t.plantSpecies).where(eq(t.plantSpecies.slug, speciesSlug));
    if (!sp) throw new Error("Unknown species");
    if (isExcludedSpecies(sp.scientificName, sp.commonName, sp.slug)) throw new Error("That species is reserved for your habit garden.");
    const [zone] = await tx.select().from(t.greenhouseZones).where(and(eq(t.greenhouseZones.id, zoneId), eq(t.greenhouseZones.userId, userId)));
    if (!zone) throw new Error("Zone not found");
    const bal = await tokenBalance(tx as unknown as Db, userId);
    if (bal < sp.costTokens) throw new Error(`Not enough tokens (${bal} of ${sp.costTokens}).`);
    await recordTokens(tx as unknown as Db, userId, {
      amount: -sp.costTokens,
      rule: "spend_plant",
      reason: `Propagated a ${sp.scientificName}`,
      sourceType: "plant_species",
      sourceId: sp.id,
      idempotencyKey: `plant:${sp.slug}:${crypto.randomUUID()}`,
    });
    // New plant becomes the zone's active plant; the old one keeps its growth forever.
    await tx.update(t.ownedPlants).set({ isActive: false }).where(and(eq(t.ownedPlants.zoneId, zoneId), eq(t.ownedPlants.userId, userId)));
    const [p] = await tx.insert(t.ownedPlants).values({ userId, speciesId: sp.id, zoneId, acquiredVia: "tokens", isActive: true }).returning();
    return p;
  });
}

/** While a starter has no growth yet, Nadia may swap it for another starter species. */
export async function swapStarter(db: Db, userId: string, plantId: string, speciesSlug: string) {
  const [plant] = await db.select().from(t.ownedPlants).where(and(eq(t.ownedPlants.id, plantId), eq(t.ownedPlants.userId, userId)));
  if (!plant) throw new Error("Plant not found");
  if (plant.growthPoints > 0 || plant.acquiredVia !== "starter") throw new Error("Only an ungrown starter can be swapped.");
  const [sp] = await db.select().from(t.plantSpecies).where(eq(t.plantSpecies.slug, speciesSlug));
  if (!sp || !sp.isStarter) throw new Error("Pick one of the starter species.");
  await db.update(t.ownedPlants).set({ speciesId: sp.id }).where(eq(t.ownedPlants.id, plantId));
}

export async function setActivePlant(db: Db, userId: string, plantId: string) {
  const [plant] = await db.select().from(t.ownedPlants).where(and(eq(t.ownedPlants.id, plantId), eq(t.ownedPlants.userId, userId)));
  if (!plant) throw new Error("Plant not found");
  await db.update(t.ownedPlants).set({ isActive: false }).where(and(eq(t.ownedPlants.zoneId, plant.zoneId), eq(t.ownedPlants.userId, userId)));
  await db.update(t.ownedPlants).set({ isActive: true }).where(eq(t.ownedPlants.id, plantId));
}

export async function placeDecoration(db: Db, userId: string, itemId: string, zoneId: string | null) {
  await db
    .update(t.inventoryItems)
    .set({ placedZoneId: zoneId })
    .where(and(eq(t.inventoryItems.id, itemId), eq(t.inventoryItems.userId, userId)));
}

/**
 * Tend a plant: spend one earned care resource and grow the plant.
 * The resource ledger (DB trigger) guarantees it was earned through study first.
 */
export async function applyCare(db: Db, userId: string, plantId: string, resource: CareResource) {
  if (!(resource in CARE_RULES.growth)) throw new Error("Unknown care action");
  return db.transaction(async (rawTx) => {
    const tx = rawTx as unknown as Db;
    const [plant] = await tx.select().from(t.ownedPlants).where(and(eq(t.ownedPlants.id, plantId), eq(t.ownedPlants.userId, userId)));
    if (!plant) throw new Error("Plant not found");
    const bal = await careBalances(tx, userId);
    if (bal[resource] < 1) throw new Error(`No ${CARE_LABEL[resource].name.toLowerCase()} yet. ${CARE_LABEL[resource].earnedBy}.`);
    const spend = await recordCare(tx, userId, {
      resource,
      amount: -1,
      rule: "applied_to_plant",
      reason: `Applied to a plant`,
      sourceType: "owned_plant",
      sourceId: plantId,
      idempotencyKey: `apply:${crypto.randomUUID()}`,
    });
    const r = await growPlant(tx, userId, plantId, {
      points: CARE_RULES.growth[resource],
      eventType: `care_${resource}`,
      reason: resource === "water" ? "Watered (earned by recall and review)" : resource === "light" ? "Given light (earned by new learning)" : "Fed nutrients (earned by independent problem solving)",
      sourceType: "care_resource",
      sourceId: spend?.id ?? null,
      idempotencyKey: `care-growth:${spend?.id}`,
    });
    if (r?.advanced) await unlockAchievement(tx, userId, "first_stage");
    return { points: r?.points ?? plant.growthPoints, stage: r?.stage ?? plant.stage, advanced: !!r?.advanced };
  });
}

export async function saveZoneLayout(db: Db, userId: string, zoneId: string, layout: unknown) {
  const [zone] = await db.select().from(t.greenhouseZones).where(and(eq(t.greenhouseZones.id, zoneId), eq(t.greenhouseZones.userId, userId)));
  if (!zone) throw new Error("Zone not found");
  await db
    .insert(t.greenhouseLayouts)
    .values({ userId, zoneId, layout })
    .onConflictDoUpdate({ target: t.greenhouseLayouts.zoneId, set: { layout, updatedAt: new Date() } });
}

export { STARTER_SPECIES };
