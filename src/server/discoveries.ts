import { and, eq, sql } from "drizzle-orm";
import type { Db } from "@/db/create";
import * as t from "@/db/schema";
import { DISCOVERIES, discoveryKey, isReached, type LearningCounts } from "@/domain/discoveries";
import { isExcludedSpecies } from "@/domain/greenhouse";

/** Counts straight from saved records. Nothing here is estimated. */
export async function learningCounts(db: Db, userId: string): Promise<LearningCounts> {
  const [cov] = await db
    .select({
      covered: sql<number>`count(*) filter (where ${t.topicCoverage.state} in ('independently_tested','completed'))::int`,
      tested: sql<number>`count(*) filter (where ${t.topicCoverage.state} in ('independently_tested','completed'))::int`,
    })
    .from(t.topicCoverage)
    .innerJoin(t.syllabusTopics, eq(t.topicCoverage.topicId, t.syllabusTopics.id))
    .where(and(eq(t.topicCoverage.userId, userId), eq(t.syllabusTopics.level, "topic")));
  const [mas] = await db
    .select({ n: sql<number>`count(*) filter (where ${t.topicMastery.band} = 'secure')::int` })
    .from(t.topicMastery)
    .where(eq(t.topicMastery.userId, userId));
  const [att] = await db
    .select({ n: sql<number>`count(*) filter (where ${t.questionAttempts.correct} and ${t.questionAttempts.hintLevel} = 'none')::int` })
    .from(t.questionAttempts)
    .where(eq(t.questionAttempts.userId, userId));
  const [mis] = await db
    .select({
      resolved: sql<number>`count(*) filter (where ${t.mistakeRecords.resolved})::int`,
      reviewed: sql<number>`count(*) filter (where ${t.mistakeRecords.lastReviewedAt} is not null)::int`,
    })
    .from(t.mistakeRecords)
    .where(eq(t.mistakeRecords.userId, userId));
  const [rev] = await db
    .select({ n: sql<number>`coalesce(sum(${t.reviewSchedules.consecutiveSuccesses}),0)::int` })
    .from(t.reviewSchedules)
    .where(eq(t.reviewSchedules.userId, userId));
  const [pr] = await db.select({ n: sql<number>`count(*)::int` }).from(t.practiceExams).where(eq(t.practiceExams.userId, userId));
  return {
    topicsCovered: Number(cov?.covered ?? 0),
    topicsTested: Number(cov?.tested ?? 0),
    topicsSecure: Number(mas?.n ?? 0),
    independentCorrect: Number(att?.n ?? 0),
    mistakesResolved: Number(mis?.resolved ?? 0),
    reviewsDone: Number(rev?.n ?? 0) + Number(mis?.reviewed ?? 0),
    practiceExams: Number(pr?.n ?? 0),
  };
}

/** Saves newly reached discoveries. Once saved, a discovery is never taken away. */
export async function syncDiscoveries(db: Db, userId: string) {
  const counts = await learningCounts(db, userId);
  const saved = await db.select({ key: t.achievements.key, at: t.achievements.unlockedAt }).from(t.achievements).where(eq(t.achievements.userId, userId));
  const have = new Map(saved.map((s) => [s.key, s.at]));
  const fresh: string[] = [];
  for (const d of DISCOVERIES) {
    const key = discoveryKey(d.slug);
    if (have.has(key) || !isReached(d, counts)) continue;
    const rows = await db
      .insert(t.achievements)
      .values({ userId, key, title: `Discovered ${d.scientificName}`, description: d.milestone })
      .onConflictDoNothing()
      .returning();
    if (rows.length) {
      have.set(key, rows[0].unlockedAt);
      fresh.push(d.slug);
    }
  }
  return { counts, unlocked: new Map(DISCOVERIES.filter((d) => have.has(discoveryKey(d.slug))).map((d) => [d.slug, have.get(discoveryKey(d.slug))!])), fresh };
}

/** Plant a discovered species in a course's corner of the Conservatory. Free: no currency. */
export async function plantDiscovery(db: Db, userId: string, slug: string, zoneId: string) {
  const { unlocked } = await syncDiscoveries(db, userId);
  if (!unlocked.has(slug)) throw new Error("Reach this plant's milestone first.");
  return db.transaction(async (tx) => {
    const [sp] = await tx.select().from(t.plantSpecies).where(eq(t.plantSpecies.slug, slug));
    if (!sp) throw new Error("Unknown species");
    if (isExcludedSpecies(sp.scientificName, sp.commonName, sp.slug)) throw new Error("That species is reserved for another project.");
    const [zone] = await tx.select().from(t.greenhouseZones).where(and(eq(t.greenhouseZones.id, zoneId), eq(t.greenhouseZones.userId, userId)));
    if (!zone) throw new Error("Choose a course");
    const [existing] = await tx
      .select()
      .from(t.ownedPlants)
      .where(and(eq(t.ownedPlants.userId, userId), eq(t.ownedPlants.zoneId, zoneId), eq(t.ownedPlants.speciesId, sp.id)));
    if (existing?.isActive) throw new Error("That plant is already growing for this course.");
    // The chosen plant becomes the one that grows; the previous plant keeps all its growth forever.
    await tx.update(t.ownedPlants).set({ isActive: false }).where(and(eq(t.ownedPlants.zoneId, zoneId), eq(t.ownedPlants.userId, userId)));
    if (existing) {
      // Planted here before: bring that same plant back, with every point and stage it already had.
      const [p] = await tx.update(t.ownedPlants).set({ isActive: true }).where(eq(t.ownedPlants.id, existing.id)).returning();
      return p;
    }
    const [p] = await tx.insert(t.ownedPlants).values({ userId, speciesId: sp.id, zoneId, acquiredVia: "discovery", isActive: true }).returning();
    return p;
  });
}
