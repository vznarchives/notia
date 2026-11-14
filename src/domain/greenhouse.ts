/**
 * Greenhouse rules + catalogue. Pure.
 *
 *  - 5 growth stages. Stages only ever advance (DB triggers enforce this too).
 *  - Plants never wilt, die, or lose stages. Missing a day changes nothing.
 *  - Rarity tiers are FICTIONAL game tiers. They say nothing about real-world
 *    market value and NOTIA never shows prices for real plants.
 *  - The 10 species reserved for Nadia's habit system (DOPA) are blocked.
 */

export const STAGES = ["Propagation", "Juvenile", "Established", "Mature", "Specimen"] as const;
export type StageName = (typeof STAGES)[number];
/** cumulative growth points needed to reach each stage */
export const STAGE_THRESHOLDS = [0, 12, 35, 80, 150] as const;

export function stageForPoints(points: number): number {
  let s = 0;
  for (let i = 0; i < STAGE_THRESHOLDS.length; i++) if (points >= STAGE_THRESHOLDS[i]) s = i;
  return s;
}

/** Apply growth; never returns a lower stage than before. */
export function applyGrowth(current: { points: number; stage: number }, add: number) {
  if (!(add > 0)) throw new Error("Growth points must be positive");
  const points = current.points + add;
  const stage = Math.max(current.stage, stageForPoints(points));
  return { points, stage, advanced: stage > current.stage };
}

export function progressToNextStage(points: number) {
  const stage = stageForPoints(points);
  if (stage >= STAGES.length - 1) return { stage, next: null, pct: 100, pointsToNext: 0 };
  const lo = STAGE_THRESHOLDS[stage];
  const hi = STAGE_THRESHOLDS[stage + 1];
  return { stage, next: STAGES[stage + 1], pct: Math.round(((points - lo) / (hi - lo)) * 100), pointsToNext: hi - points };
}

/* ─────────────────────────── Excluded species ─────────────────────────── */

export const EXCLUDED_SPECIES = [
  "Alocasia Black Velvet",
  "Alocasia Regal Shield",
  "Alocasia Silver Dragon",
  "Alocasia Pink Dragon",
  "Monstera Thai Constellation",
  "Alocasia Black Velvet Pink Variegata",
  "Alocasia Frydek Variegated",
  "Alocasia Venom",
  "Monstera Albo",
  "Alocasia Pink Nobilis",
] as const;

export const normalizeSpeciesName = (n: string) => n.toLowerCase().replace(/[^a-z0-9]+/g, "");

export function isExcludedSpecies(...names: (string | null | undefined)[]): string | null {
  let best: string | null = null;
  for (const n of names) {
    if (!n) continue;
    const norm = normalizeSpeciesName(n);
    // Prefer the most specific match (e.g. "…Black Velvet Pink Variegata" over "…Black Velvet").
    for (const ex of EXCLUDED_SPECIES)
      if (norm.includes(normalizeSpeciesName(ex)) && (!best || ex.length > best.length)) best = ex;
  }
  return best;
}

/* ─────────────────────────── Catalogue ─────────────────────────── */

export const RARITY_TIERS = [
  { key: "dewleaf", label: "Dewleaf", note: "Fictional game tier" },
  { key: "silverline", label: "Silverline", note: "Fictional game tier" },
  { key: "velvet_crown", label: "Velvet Crown", note: "Fictional game tier" },
] as const;

export interface PlantArt {
  shape: "heart" | "lance" | "ellipse" | "tear" | "strap";
  aspect: number; // length / width of a leaf
  leaf: string; // base leaf colour
  leafDark: string;
  vein: string;
  habit: "upright" | "crawling" | "vine" | "pendant";
  sheen: "velvet" | "satin" | "waxy";
}

export interface SpeciesDef {
  slug: string;
  scientificName: string;
  commonName: string;
  genus: string;
  rarityTier: (typeof RARITY_TIERS)[number]["key"];
  description: string;
  isStarter: boolean;
  costTokens: number;
  art: PlantArt;
}

export const STARTER_SPECIES: SpeciesDef[] = [
  {
    slug: "anthurium-crystallinum",
    scientificName: "Anthurium crystallinum",
    commonName: "Crystal Anthurium",
    genus: "Anthurium",
    rarityTier: "dewleaf",
    description: "Broad heart-shaped velvet leaves traced with crystalline silver veins.",
    isStarter: true,
    costTokens: 15,
    art: { shape: "heart", aspect: 1.25, leaf: "#3f6b4f", leafDark: "#2a4a37", vein: "#dfe8d8", habit: "upright", sheen: "velvet" },
  },
  {
    slug: "anthurium-clarinervium",
    scientificName: "Anthurium clarinervium",
    commonName: "Velvet Cardboard Anthurium",
    genus: "Anthurium",
    rarityTier: "dewleaf",
    description: "Thick, near-black heart leaves with bold ivory veins — compact and sculptural.",
    isStarter: true,
    costTokens: 15,
    art: { shape: "heart", aspect: 1.05, leaf: "#2f4a3a", leafDark: "#1d3026", vein: "#f1ede0", habit: "upright", sheen: "velvet" },
  },
  {
    slug: "anthurium-warocqueanum",
    scientificName: "Anthurium warocqueanum",
    commonName: "Queen Anthurium",
    genus: "Anthurium",
    rarityTier: "velvet_crown",
    description: "Long, pendant, deep-green velvet leaves with pale veins — the queen of the greenhouse.",
    isStarter: true,
    costTokens: 40,
    art: { shape: "lance", aspect: 3.2, leaf: "#2e5240", leafDark: "#1c3529", vein: "#b9cdb0", habit: "pendant", sheen: "velvet" },
  },
  {
    slug: "philodendron-gloriosum",
    scientificName: "Philodendron gloriosum",
    commonName: "Gloriosum",
    genus: "Philodendron",
    rarityTier: "silverline",
    description: "A crawling philodendron with satin heart leaves and pale pink-white veins.",
    isStarter: true,
    costTokens: 25,
    art: { shape: "heart", aspect: 1.3, leaf: "#4a7356", leafDark: "#30503b", vein: "#ead9d4", habit: "crawling", sheen: "satin" },
  },
  {
    slug: "philodendron-melanochrysum",
    scientificName: "Philodendron melanochrysum",
    commonName: "Black Gold Philodendron",
    genus: "Philodendron",
    rarityTier: "velvet_crown",
    description: "Elongated velvet leaves, dark olive with a golden shimmer, climbing upward.",
    isStarter: true,
    costTokens: 40,
    art: { shape: "lance", aspect: 2.4, leaf: "#3b4d2e", leafDark: "#243120", vein: "#c9b26b", habit: "upright", sheen: "velvet" },
  },
  {
    slug: "hoya-callistophylla",
    scientificName: "Hoya callistophylla",
    commonName: "Callistophylla Hoya",
    genus: "Hoya",
    rarityTier: "silverline",
    description: "Waxy trailing leaves with dark, finely drawn veins — a patient vining hoya.",
    isStarter: true,
    costTokens: 25,
    art: { shape: "ellipse", aspect: 2.1, leaf: "#7d9a5a", leafDark: "#5b7541", vein: "#304626", habit: "vine", sheen: "waxy" },
  },
];

const sp = (slug: string, scientificName: string, commonName: string, rarityTier: SpeciesDef["rarityTier"], costTokens: number, description: string, art: PlantArt): SpeciesDef => ({
  slug,
  scientificName,
  commonName,
  genus: scientificName.split(" ")[0],
  rarityTier,
  description,
  isStarter: false,
  costTokens,
  art,
});

/** Discoverable species (bought as cuttings with botanical tokens). */
export const EXTRA_SPECIES: SpeciesDef[] = [
  sp("anthurium-forgetii", "Anthurium forgetii", "Forget's Anthurium", "silverline", 30, "Teardrop leaves with no upper lobes (no sinus), dark velvet with silver veins.", { shape: "tear", aspect: 1.35, leaf: "#34573f", leafDark: "#21392b", vein: "#d5e0d0", habit: "upright", sheen: "velvet" }),
  sp("anthurium-magnificum", "Anthurium magnificum", "Magnificum", "silverline", 30, "Very large, leathery heart leaves with bold pale veins on four-angled petioles.", { shape: "heart", aspect: 1.2, leaf: "#3a6046", leafDark: "#253f2f", vein: "#e8ecd9", habit: "upright", sheen: "satin" }),
  sp("anthurium-regale", "Anthurium regale", "Royal Anthurium", "velvet_crown", 45, "Tall, elongated heart leaves with graceful pale venation. One grand leaf at a time.", { shape: "heart", aspect: 1.75, leaf: "#3c6a4c", leafDark: "#254533", vein: "#dde6cf", habit: "upright", sheen: "velvet" }),
  sp("anthurium-veitchii", "Anthurium veitchii", "King Anthurium", "velvet_crown", 45, "Long pendant leaves, deeply corrugated with rib after rib.", { shape: "strap", aspect: 3.4, leaf: "#4f8058", leafDark: "#33583c", vein: "#2c4a33", habit: "pendant", sheen: "satin" }),
  sp("anthurium-luxurians", "Anthurium luxurians", "Quilted Anthurium", "velvet_crown", 45, "Thick, glossy, deeply quilted (bullate) heart leaves that darken as they mature.", { shape: "heart", aspect: 1.15, leaf: "#2b4a38", leafDark: "#172a20", vein: "#4f7559", habit: "upright", sheen: "waxy" }),
  sp("anthurium-papillilaminum", "Anthurium papillilaminum", "Papillilaminum", "velvet_crown", 45, "Elongated, near-black velvet leaves with only faint veins.", { shape: "heart", aspect: 1.9, leaf: "#22382c", leafDark: "#111d17", vein: "#52705d", habit: "upright", sheen: "velvet" }),
  sp("anthurium-dressleri", "Anthurium dressleri", "Dressler's Anthurium", "velvet_crown", 45, "Dark velvet heart leaves with soft pale veins. Loves humidity.", { shape: "heart", aspect: 1.35, leaf: "#2a4435", leafDark: "#16261d", vein: "#c2d2c2", habit: "upright", sheen: "velvet" }),
  sp("philodendron-verrucosum", "Philodendron verrucosum", "Ecuador Philodendron", "silverline", 30, "Velvet heart leaves with bright lime veins, climbing on bristly petioles.", { shape: "heart", aspect: 1.3, leaf: "#3d6a3f", leafDark: "#274628", vein: "#b9d98a", habit: "upright", sheen: "velvet" }),
  sp("philodendron-patriciae", "Philodendron patriciae", "Patricia's Philodendron", "velvet_crown", 45, "Very long, pleated pendant leaves with a pale midrib.", { shape: "strap", aspect: 4.2, leaf: "#3f6b47", leafDark: "#27452e", vein: "#cfdcc0", habit: "pendant", sheen: "satin" }),
  sp("hoya-undulata", "Hoya undulata", "Wavy Hoya", "silverline", 30, "Wavy-edged leaves mottled green and purple, flecked with silver.", { shape: "ellipse", aspect: 1.9, leaf: "#5d6a52", leafDark: "#4a3d4c", vein: "#b9b6a8", habit: "vine", sheen: "waxy" }),
  sp("begonia-pavonina", "Begonia pavonina", "Peacock Begonia", "silverline", 30, "Leaves that shimmer iridescent blue in low light.", { shape: "tear", aspect: 1.25, leaf: "#2f6177", leafDark: "#1d3d54", vein: "#8fc0cf", habit: "crawling", sheen: "waxy" }),
];

export const ALL_SPECIES: SpeciesDef[] = [...STARTER_SPECIES, ...EXTRA_SPECIES];

// Hard guarantee at module load: none of the catalogue is reserved for DOPA.
for (const s of ALL_SPECIES) {
  const hit = isExcludedSpecies(s.scientificName, s.commonName, s.slug);
  if (hit) throw new Error(`Catalogue error: ${s.scientificName} is reserved (${hit})`);
}

export const DECORATIONS = [
  { slug: "terracotta-pot", name: "Terracotta pot", kind: "pot", description: "A warm, unglazed clay pot.", costTokens: 6, art: { color: "#b9714f" } },
  { slug: "moss-pole", name: "Sphagnum moss pole", kind: "moss", description: "Something for climbers to hold on to.", costTokens: 8, art: { color: "#7b8f5a" } },
  { slug: "river-stones", name: "River stones", kind: "stone", description: "Smooth grey stones for the bench.", costTokens: 4, art: { color: "#a39e93" } },
  { slug: "grow-light", name: "Soft grow light", kind: "light", description: "A gentle champagne glow over the zone.", costTokens: 12, art: { color: "#e6d3a3" } },
  { slug: "brass-label", name: "Brass plant label", kind: "label", description: "A small engraved label.", costTokens: 3, art: { color: "#c8a95b" } },
] as const;

export const ZONE_AMBIENCES = ["misty", "warm", "cool"] as const;
