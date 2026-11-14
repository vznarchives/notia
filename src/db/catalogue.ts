import { sql } from "drizzle-orm";
import { ALL_SPECIES, DECORATIONS } from "@/domain/greenhouse";
import type { Db } from "./create";
import { decorations, plantSpecies } from "./schema";

/** Idempotently upsert the global plant + decoration catalogues. */
export async function seedCatalogue(db: Db) {
  for (const s of ALL_SPECIES) {
    await db
      .insert(plantSpecies)
      .values({
        slug: s.slug,
        scientificName: s.scientificName,
        commonName: s.commonName,
        genus: s.genus,
        rarityTier: s.rarityTier,
        description: s.description,
        isStarter: s.isStarter,
        costTokens: s.costTokens,
        art: s.art,
      })
      .onConflictDoUpdate({
        target: plantSpecies.slug,
        set: { description: sql`excluded.description`, art: sql`excluded.art`, costTokens: sql`excluded.cost_tokens`, rarityTier: sql`excluded.rarity_tier` },
      });
  }
  for (const d of DECORATIONS) {
    await db
      .insert(decorations)
      .values({ slug: d.slug, name: d.name, kind: d.kind, description: d.description, costTokens: d.costTokens, art: d.art })
      .onConflictDoNothing({ target: decorations.slug });
  }
}
