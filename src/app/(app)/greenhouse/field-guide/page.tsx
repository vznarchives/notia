import Link from "next/link";
import { PlantArt } from "@/components/plant-art";
import { RARITY_TIERS, STAGE_THRESHOLDS, STAGES, ALL_SPECIES } from "@/domain/greenhouse";
import { PageTitle } from "@/components/page-title";

export const metadata = { title: "Field guide" };

export default function FieldGuide() {
  return (
    <div className="space-y-6">
      <div>
        <Link href="/greenhouse" className="mono-label text-muted-foreground hover:text-foreground">
          ← Greenhouse
        </Link>
        <div className="mt-4">
          <PageTitle eyebrow="Field guide" lead="Every species," title="at every stage.">
            Tiers are fictional game labels, not market value.
          </PageTitle>
        </div>
      </div>
      {ALL_SPECIES.map((s) => (
        <section key={s.slug} className="rounded-[24px] bg-card p-6">
          <h2 className="text-lg italic">{s.scientificName}</h2>
          <p className="text-sm text-muted-foreground">
            {s.commonName} · {RARITY_TIERS.find((r) => r.key === s.rarityTier)?.label} (game tier) · {s.description}
          </p>
          <div className="mt-3 grid grid-cols-5 gap-2 text-center text-forest">
            {STAGES.map((st, i) => (
              <figure key={st}>
                <PlantArt art={s.art} stage={i} id={`fg-${s.slug}-${i}`} size={120} className="mx-auto" title={`${s.scientificName}, ${st}`} />
                <figcaption className="text-xs text-foreground">{st}</figcaption>
                <figcaption className="text-[10px] text-muted-foreground">{STAGE_THRESHOLDS[i]} pts</figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
