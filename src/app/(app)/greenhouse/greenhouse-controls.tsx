"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PlantArt } from "@/components/plant-art";
import { buyDecorationAction, buyPlantAction, placeDecorationAction, renamePlantAction, setActivePlantAction, swapStarterAction } from "@/app/actions";
import type { PlantArt as Art } from "@/domain/greenhouse";

type R = { ok: boolean; error?: string };
function useAct() {
  const [pending, start] = useTransition();
  return {
    pending,
    act: (fn: () => Promise<R>, msg: string) =>
      start(async () => {
        const r = await fn();
        if (r.ok) toast.success(msg);
        else toast.error(r.error ?? "Something went wrong");
      }),
  };
}

export function PlantControls({
  plant,
  starters,
}: {
  plant: { id: string; nickname: string | null; isActive: boolean; canSwap: boolean; slug: string };
  starters: { slug: string; name: string }[];
}) {
  const { pending, act } = useAct();
  const [name, setName] = useState(plant.nickname ?? "");
  return (
    <details className="mt-3 text-sm">
      <summary className="cursor-pointer text-xs text-muted-foreground">Care options</summary>
      <div className="mt-2 space-y-2">
        <form
          className="flex gap-1"
          onSubmit={(e) => {
            e.preventDefault();
            act(() => renamePlantAction(plant.id, name), "Name saved");
          }}
        >
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nickname" className="h-7 text-xs" maxLength={40} />
          <Button size="xs" type="submit" disabled={pending}>
            Save
          </Button>
        </form>
        {!plant.isActive && (
          <Button size="xs" variant="outline" disabled={pending} onClick={() => act(() => setActivePlantAction(plant.id), "This plant now receives this course's growth")}>
            Grow this one now
          </Button>
        )}
        {plant.canSwap && (
          <label className="flex items-center gap-1 text-xs">
            Swap starter:
            <select
              className="h-7 rounded-md border border-input bg-background px-1"
              defaultValue={plant.slug}
              onChange={(e) => act(() => swapStarterAction(plant.id, e.target.value), "Starter swapped")}
              disabled={pending}
            >
              {starters.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
    </details>
  );
}

export function Shop({
  balance,
  zones,
  species,
  decorations,
  inventory,
}: {
  balance: number;
  zones: { id: string; name: string }[];
  species: { slug: string; name: string; common: string; tier: string; cost: number; description: string; art: Art }[];
  decorations: { slug: string; name: string; cost: number; description: string }[];
  inventory: { id: string; name: string; zoneId: string | null }[];
}) {
  const { pending, act } = useAct();
  const [zone, setZone] = useState(zones[0]?.id ?? "");
  return (
    <section className="space-y-6 rounded-[24px] bg-card p-5 sm:p-7" aria-labelledby="shop">
      <div>
        <h2 id="shop" className="text-xl">Potting bench</h2>
        <p className="text-sm text-muted-foreground">
          Spend botanical tokens on new cuttings and decorations. Spending never affects your grades, XP or existing plants. Every token is in the ledger on
          the Progress page.
        </p>
      </div>
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold">New cuttings</h3>
          <label className="flex items-center gap-1 text-sm">
            for
            <select value={zone} onChange={(e) => setZone(e.target.value)} className="h-8 rounded-lg border border-input bg-background px-2">
              {zones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {species.map((s) => (
            <div key={s.slug} className="flex gap-3 rounded-2xl bg-muted p-3">
              <div className="shrink-0 text-forest" aria-hidden>
                <PlantArt art={s.art} stage={2} id={`shop-${s.slug}`} size={60} />
              </div>
              <div className="min-w-0 space-y-1 text-sm">
                <p className="font-medium italic">{s.name}</p>
                <p className="text-xs text-muted-foreground">
                  {s.tier} <span title="Fictional game tier — not real-world value">(game tier)</span>
                </p>
                <p className="text-xs text-muted-foreground">{s.description}</p>
                <Button size="xs" disabled={pending || balance < s.cost || !zone} onClick={() => act(() => buyPlantAction(s.slug, zone), `A ${s.name} cutting is on the bench`)}>
                  {s.cost} tokens
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="space-y-2">
        <h3 className="font-semibold">Decorations</h3>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {decorations.map((d) => (
            <div key={d.slug} className="flex items-center justify-between gap-2 rounded-2xl bg-muted p-3 text-sm">
              <div>
                <p className="font-medium">{d.name}</p>
                <p className="text-xs text-muted-foreground">{d.description}</p>
              </div>
              <Button size="xs" variant="outline" disabled={pending || balance < d.cost} onClick={() => act(() => buyDecorationAction(d.slug), `${d.name} added to your inventory`)}>
                {d.cost}
              </Button>
            </div>
          ))}
        </div>
      </div>
      {inventory.length > 0 && (
        <div className="space-y-2">
          <h3 className="font-semibold">Inventory</h3>
          <ul className="grid gap-2 sm:grid-cols-2">
            {inventory.map((i) => (
              <li key={i.id} className="flex items-center justify-between gap-2 rounded-lg bg-muted px-3 py-2 text-sm">
                {i.name}
                <select
                  className="h-7 rounded-md border border-input bg-background px-1 text-xs"
                  value={i.zoneId ?? ""}
                  onChange={(e) => act(() => placeDecorationAction(i.id, e.target.value || null), "Placed")}
                  aria-label={`Place ${i.name}`}
                >
                  <option value="">In storage</option>
                  {zones.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.name}
                    </option>
                  ))}
                </select>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
