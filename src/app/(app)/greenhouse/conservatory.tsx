"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { Droplets, FlaskConical, Move, Sun, X } from "lucide-react";
import { toast } from "sonner";
import { applyCareAction, renamePlantAction, saveZoneLayoutAction, setActivePlantAction, swapStarterAction } from "@/app/actions";
import { PlantArt } from "@/components/plant-art";
import { usePrefs } from "@/components/prefs-provider";
import { STAGES, type PlantArt as Art } from "@/domain/greenhouse";
import { CARE_LABEL, CARE_RULES, type CareResource } from "@/domain/rewards";
import { RoomScene } from "@/components/immersive/room-scenes";
import { chime } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface CPlant {
  id: string;
  zoneId: string;
  name: string;
  commonName: string;
  nickname: string | null;
  slug: string;
  art: Art;
  stage: number;
  points: number;
  pct: number;
  next: string | null;
  pointsToNext: number;
  isActive: boolean;
  canSwap: boolean;
  events: { id: string; points: number; reason: string; at: string; advancedTo: string | null }[];
}
export interface CZone {
  id: string;
  name: string;
  courseCode: string;
  courseTitle: string;
  mastery: { topics: number; strong: number; evidenced: number };
  layout: ZoneLayout;
  decorations: string[];
}
export interface ZoneLayout {
  slots?: Record<string, number>;
  pots?: Record<string, string>;
  lighting?: "overcast" | "golden" | "lantern";
}

const SLOTS = 8; // 3 on the upper shelf, 5 on the bench
const POTS: Record<string, { label: string; color: string }> = {
  terracotta: { label: "Terracotta", color: "#b9714f" },
  stone: { label: "Stone", color: "#8f8a80" },
  glazed: { label: "Glazed green", color: "#49614f" },
  brass: { label: "Aged brass", color: "#a8843f" },
};
const LIGHTING: Record<NonNullable<ZoneLayout["lighting"]>, { label: string; overlay: string }> = {
  overcast: { label: "Overcast", overlay: "linear-gradient(180deg, rgb(190 205 200 / 0.10), transparent 60%)" },
  golden: { label: "Golden hour", overlay: "linear-gradient(160deg, rgb(240 190 100 / 0.22), transparent 65%)" },
  lantern: { label: "Lantern-lit", overlay: "radial-gradient(60% 50% at 50% 20%, rgb(240 180 90 / 0.22), rgb(10 8 5 / 0.35) 100%)" },
};
const CARE_ICON: Record<CareResource, typeof Sun> = { water: Droplets, light: Sun, nutrients: FlaskConical };

function slotsFor(plants: CPlant[], layout: ZoneLayout) {
  const out = new Map<number, CPlant>();
  const pending: CPlant[] = [];
  for (const p of plants) {
    const s = layout.slots?.[p.id];
    if (s != null && s >= 0 && s < SLOTS && !out.has(s)) out.set(s, p);
    else pending.push(p);
  }
  // default order: bench first (slots 3–7), then shelf
  const order = [5, 4, 6, 3, 7, 1, 0, 2];
  for (const p of pending) {
    const free = order.find((i) => !out.has(i));
    if (free != null) out.set(free, p);
  }
  return out;
}

export function Conservatory({ zones, plants, care, starters }: { zones: CZone[]; plants: CPlant[]; care: Record<CareResource, number>; starters: { slug: string; name: string }[] }) {
  const { prefs } = usePrefs();
  const immersive = prefs.mode === "immersive";
  const [zoneId, setZoneId] = useState(zones[0]?.id ?? "");
  const [selected, setSelected] = useState<string | null>(null);
  const [moving, setMoving] = useState<string | null>(null);
  const [layouts, setLayouts] = useState<Record<string, ZoneLayout>>(() => Object.fromEntries(zones.map((z) => [z.id, z.layout ?? {}])));
  const [grew, setGrew] = useState<{ id: string; n: number } | null>(null);
  const [pending, start] = useTransition();
  const dragId = useRef<string | null>(null);

  const zone = zones.find((z) => z.id === zoneId) ?? zones[0];
  const zonePlants = useMemo(() => plants.filter((p) => p.zoneId === zone?.id), [plants, zone?.id]);
  const layout = useMemo(() => layouts[zone?.id ?? ""] ?? {}, [layouts, zone?.id]);
  const slotMap = useMemo(() => slotsFor(zonePlants, layout), [zonePlants, layout]);
  // Only a plant in the zone being viewed can be inspected.
  const sel = plants.find((p) => p.id === selected && p.zoneId === zone?.id) ?? null;

  const saveLayout = (next: ZoneLayout) => {
    if (!zone) return;
    setLayouts((l) => ({ ...l, [zone.id]: next }));
    start(async () => {
      const r = await saveZoneLayoutAction(zone.id, next);
      if (!r.ok) toast.error(r.error);
    });
  };
  const moveTo = (plantId: string, slot: number) => {
    const current = Object.fromEntries([...slotMap.entries()].map(([s, p]) => [p.id, s]));
    const occupant = slotMap.get(slot);
    const from = current[plantId];
    const slots = { ...current, [plantId]: slot };
    if (occupant && occupant.id !== plantId) slots[occupant.id] = from; // swap places
    saveLayout({ ...layout, slots });
    setMoving(null);
  };
  const tend = (plant: CPlant, resource: CareResource) =>
    start(async () => {
      const r = await applyCareAction(plant.id, resource);
      if (!r.ok) return void toast.error(r.error);
      setGrew((g) => ({ id: plant.id, n: (g?.n ?? 0) + 1 }));
      if (prefs.soundEffects && !prefs.focusOverride) chime("growth");
      if (r.data?.advanced) toast.success(`${plant.nickname ?? plant.name} reached ${STAGES[r.data.stage]}!`);
      else toast.success(`+${CARE_RULES.growth[resource]} growth`);
    });

  if (!zone) return <p className="text-sm text-muted-foreground">Your conservatory appears once you have a course.</p>;

  const plantNode = (p: CPlant, size: number) => (
    <span className="relative block">
      <PlantArt
        key={grew?.id === p.id ? `g${grew.n}` : "s"}
        art={p.art}
        stage={p.stage}
        id={`c-${p.id}`}
        size={size}
        potColor={POTS[layout.pots?.[p.id] ?? "terracotta"]?.color}
        className={cn(grew?.id === p.id && "plant-unfurl")}
        title={`${p.nickname ?? p.name}, ${STAGES[p.stage]}`}
      />
      {grew?.id === p.id && (
        <span key={grew.n} className="leaf-burst pointer-events-none absolute inset-0" aria-hidden>
          {[-60, -30, 0, 30, 60, -45, 45].map((dx, i) => (
            <span key={i} style={{ "--dx": `${dx}px`, "--rot": `${dx * 3}deg`, animationDelay: `${i * 70}ms` } as React.CSSProperties} />
          ))}
        </span>
      )}
    </span>
  );

  return (
    <div className="space-y-4">
      {/* Care resources */}
      <div className="flex flex-wrap items-center gap-2" aria-label="Care resources you have earned">
        {(Object.keys(CARE_LABEL) as CareResource[]).map((r) => {
          const Icon = CARE_ICON[r];
          return (
            <span key={r} className="glass flex h-10 items-center gap-2 rounded-full bg-card px-4 text-sm" title={CARE_LABEL[r].earnedBy}>
              <Icon className="h-4 w-4 text-forest" />
              <span className="font-[family-name:var(--font-mono)] font-medium">{care[r]}</span> <span className="font-light text-muted-foreground">{CARE_LABEL[r].name.toLowerCase()}</span>
            </span>
          );
        })}
        <span className="mono-label text-muted-foreground">{"// earned by studying, spent by tending"}</span>
      </div>

      {/* Zones */}
      <div role="tablist" aria-label="Greenhouse zones" className="flex flex-wrap gap-1.5">
        {zones.map((z) => (
          <button key={z.id} role="tab" aria-selected={z.id === zone.id} onClick={() => setZoneId(z.id)} className={cn("h-10 rounded-full px-4 text-sm", z.id === zone.id ? "bg-primary text-primary-foreground" : "glass bg-card text-muted-foreground hover:text-foreground")}>
            {immersive ? `${z.courseCode} wing` : z.courseCode}
          </button>
        ))}
      </div>

      <div className={cn("grid gap-4", sel && "lg:grid-cols-[1fr_22rem]")}>
        {immersive ? (
          /* ── Immersive: an explorable bench scene ── */
          <section
            className="relative overflow-hidden rounded-3xl border border-border bg-[#101410] shadow-[0_12px_32px_rgb(0_0_0/0.35)]"
            aria-label={`${zone.name}: ${zonePlants.length} plant${zonePlants.length === 1 ? "" : "s"}`}
            style={{ minHeight: 440 }}
          >
            {/* the glasshouse interior, behind the benches */}
            <RoomScene room="conservatory" className="pointer-events-none absolute inset-0 h-full w-full" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/55" />
            <div className="pointer-events-none absolute inset-0" style={{ background: LIGHTING[layout.lighting ?? "overcast"].overlay }} />
            <p className="room-eyebrow relative px-5 pt-4">{zone.courseTitle}</p>

            {[
              { from: 0, count: 3, cls: "mt-6 px-[12%]" },
              { from: 3, count: 5, cls: "mt-2 px-3" },
            ].map((row, ri) => (
              <div key={ri} className={cn("relative", row.cls)}>
                <div className="grid items-end" style={{ gridTemplateColumns: `repeat(${row.count}, minmax(0, 1fr))` }}>
                  {Array.from({ length: row.count }, (_, k) => {
                    const slot = row.from + k;
                    const p = slotMap.get(slot);
                    return (
                      <div
                        key={slot}
                        className="flex min-h-[8.5rem] items-end justify-center"
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => dragId.current && moveTo(dragId.current, slot)}
                      >
                        {p ? (
                          <button
                            draggable
                            onDragStart={() => (dragId.current = p.id)}
                            onClick={() => (moving && moving !== p.id ? moveTo(moving, slot) : setSelected(p.id))}
                            aria-pressed={selected === p.id}
                            aria-label={`${p.nickname ?? p.name}, ${STAGES[p.stage]}${p.isActive ? ", growing now" : ""}. Select to inspect.`}
                            className={cn("group relative rounded-2xl px-1 outline-none transition-transform hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-ring", selected === p.id && "-translate-y-1")}
                          >
                            <span className={cn("absolute inset-x-2 bottom-1 h-3 rounded-full blur-md", selected === p.id ? "bg-[var(--gold)]/50" : "bg-black/40")} aria-hidden />
                            {plantNode(p, ri === 0 ? 104 : 124)}
                            <span className="ornament absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-sm border border-[var(--gold)]/40 bg-[#1b140a]/90 px-1.5 text-[9px] italic tracking-wide">
                              {p.nickname ?? p.name.split(" ").slice(1).join(" ")}
                            </span>
                          </button>
                        ) : (
                          <button
                            onClick={() => moving && moveTo(moving, slot)}
                            disabled={!moving}
                            aria-label={moving ? `Move plant to empty place ${slot + 1}` : `Empty place ${slot + 1}`}
                            className={cn("mb-1 h-16 w-16 rounded-full border border-dashed", moving ? "border-[var(--gold)] bg-[var(--gold)]/10" : "border-transparent")}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
                {/* shelf / bench plank */}
                <div className="h-3 rounded-sm bg-gradient-to-b from-[#3d2815] to-[#20150c] shadow-[0_6px_12px_rgb(0_0_0/0.5)]" />
                <div className="mx-6 flex justify-between">
                  <span className="h-5 w-1.5 bg-[#0a0d0a]" />
                  <span className="h-5 w-1.5 bg-[#0a0d0a]" />
                </div>
              </div>
            ))}

            <div className="relative flex flex-wrap items-center justify-between gap-2 px-4 pb-4 pt-3 text-xs text-[#e6dcc6]">
              <span>{moving ? "Choose a place on the shelves for this plant." : "Select a plant to inspect or tend it. Drag plants to rearrange."}</span>
              <label className="flex items-center gap-1.5">
                Light
                <select value={layout.lighting ?? "overcast"} onChange={(e) => saveLayout({ ...layout, lighting: e.target.value as ZoneLayout["lighting"] })} className="h-7 rounded-md border border-input px-1.5">
                  {Object.entries(LIGHTING).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            {zone.decorations.length > 0 && <p className="relative px-4 pb-3 text-[11px] text-muted-foreground">On this bench: {zone.decorations.join(", ")}</p>}
          </section>
        ) : (
          /* ── Calm: a simple collection ── */
          <section className="grid content-start gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-label={`${zone.name} collection`}>
            {zonePlants.map((p) => (
              <button key={p.id} onClick={() => setSelected(p.id)} aria-pressed={selected === p.id} className={cn("rounded-[24px] border-2 bg-card p-5 text-left transition-colors", selected === p.id ? "border-primary" : "border-transparent hover:border-foreground/10")}>
                <span className="flex justify-center text-forest">{plantNode(p, 120)}</span>
                <span className="mt-3 flex flex-wrap gap-1.5">
                  <span className="tag-pill">{STAGES[p.stage]}</span>
                  <span className="tag-pill">{zone.courseCode}</span>
                  {p.isActive && <span className="tag-pill">growing now</span>}
                </span>
                <span className="mt-3 block text-lg font-medium tracking-[-0.03em]">
                  {p.nickname ? `${p.nickname} · ` : ""}
                  <i className="font-normal">{p.name}</i>
                </span>
                <span className="block text-sm font-light text-muted-foreground">{p.commonName}</span>
                <span className="mt-4 block h-1 overflow-hidden rounded-full bg-muted">
                  <span className="block h-full rounded-full bg-foreground" style={{ width: `${p.pct}%` }} />
                </span>
              </button>
            ))}
          </section>
        )}

        {/* ── Inspection panel (both modes) ── */}
        {sel && (
          <aside className="glass space-y-4 rounded-[24px] bg-card p-5" aria-label={`Inspecting ${sel.nickname ?? sel.name}`}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-lg italic leading-tight">{sel.name}</h3>
                <p className="text-xs text-muted-foreground">{sel.commonName}</p>
              </div>
              <button onClick={() => setSelected(null)} className="rounded-md p-1 text-muted-foreground hover:bg-muted" aria-label="Close inspection">
                <X className="h-4 w-4" />
              </button>
            </div>

            <dl className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Growth stage</dt>
                <dd>
                  {STAGES[sel.stage]} <span className="text-xs text-muted-foreground">({sel.stage + 1} of 5)</span>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Linked course</dt>
                <dd>{zone.courseCode}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-muted-foreground">Course mastery evidence</dt>
                <dd className="text-sm">
                  {zone.mastery.strong} of {zone.mastery.topics} topics proficient or secure · {zone.mastery.evidenced} with evidence
                </dd>
              </div>
            </dl>

            <div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{sel.points} growth points</span>
                <span>{sel.next ? `${sel.pointsToNext} to ${sel.next}` : "Specimen: fully grown"}</span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={sel.pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to next stage">
                <div className="h-full rounded-full bg-foreground" style={{ width: `${sel.pct}%` }} />
              </div>
            </div>

            <div>
              <h4 className="mb-1.5 text-sm font-semibold">Tend</h4>
              <div className="grid grid-cols-3 gap-1.5">
                {(Object.keys(CARE_LABEL) as CareResource[]).map((r) => {
                  const Icon = CARE_ICON[r];
                  const have = care[r];
                  return (
                    <button
                      key={r}
                      onClick={() => tend(sel, r)}
                      disabled={pending || have < 1}
                      title={have < 1 ? `None yet. ${CARE_LABEL[r].earnedBy}.` : `+${CARE_RULES.growth[r]} growth`}
                      className="flex min-h-[4.5rem] flex-col items-center justify-center gap-1 rounded-2xl bg-muted px-1 py-2 text-xs transition-colors hover:bg-secondary disabled:opacity-45"
                    >
                      <Icon className="h-4 w-4 text-forest" />
                      <span className="font-medium">{r === "water" ? "Water" : r === "light" ? "Give light" : "Feed"}</span>
                      <span className="tabular text-[10px] text-muted-foreground">{have} left</span>
                    </button>
                  );
                })}
              </div>
              {care.water + care.light + care.nutrients === 0 && (
                <p className="mt-2 text-xs text-muted-foreground">Nothing to tend with yet. Water comes from recall and reviews, light from new learning, nutrients from solving harder problems on your own.</p>
              )}
            </div>

            <div>
              <h4 className="mb-1 text-sm font-semibold">Recent growth</h4>
              {sel.events.length ? (
                <ul className="space-y-0.5 text-xs text-muted-foreground">
                  {sel.events.map((e) => (
                    <li key={e.id}>
                      +{e.points} · {e.reason}
                      {e.advancedTo ? ` → ${e.advancedTo}` : ""} <span className="opacity-70">({e.at})</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-muted-foreground">No growth yet. Every event here will list the study evidence behind it.</p>
              )}
            </div>

            <details className="text-sm">
              <summary className="cursor-pointer text-xs text-muted-foreground">Name, pot &amp; placement</summary>
              <div className="mt-2 space-y-2">
                <form
                  className="flex gap-1"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const v = String(new FormData(e.currentTarget).get("nick") ?? "");
                    start(async () => {
                      const r = await renamePlantAction(sel.id, v);
                      if (r.ok) toast.success("Name saved");
                      else toast.error(r.error);
                    });
                  }}
                >
                  <input name="nick" key={sel.id} defaultValue={sel.nickname ?? ""} placeholder="Nickname" maxLength={40} className="h-8 min-w-0 flex-1 rounded-lg border border-input px-2 text-sm" aria-label="Nickname" />
                  <button className="rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground" disabled={pending}>
                    Save
                  </button>
                </form>
                <div className="flex flex-wrap items-center gap-1.5" role="radiogroup" aria-label="Pot">
                  <span className="text-xs text-muted-foreground">Pot</span>
                  {Object.entries(POTS).map(([k, v]) => (
                    <button
                      key={k}
                      role="radio"
                      aria-checked={(layout.pots?.[sel.id] ?? "terracotta") === k}
                      aria-label={v.label}
                      title={v.label}
                      onClick={() => saveLayout({ ...layout, pots: { ...layout.pots, [sel.id]: k } })}
                      className={cn("h-7 w-7 rounded-full border-2", (layout.pots?.[sel.id] ?? "terracotta") === k ? "border-primary" : "border-transparent")}
                      style={{ background: v.color }}
                    />
                  ))}
                </div>
                {immersive && (
                  <button onClick={() => setMoving(moving === sel.id ? null : sel.id)} aria-pressed={moving === sel.id} className={cn("flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs", moving === sel.id ? "border-primary bg-secondary" : "border-border")}>
                    <Move className="h-3.5 w-3.5" /> {moving === sel.id ? "Now pick a place…" : "Move to another place"}
                  </button>
                )}
                {!sel.isActive && (
                  <button
                    onClick={() =>
                      start(async () => {
                        const r = await setActivePlantAction(sel.id);
                        if (r.ok) toast.success("This plant now receives this course's milestone growth");
                        else toast.error(r.error);
                      })
                    }
                    className="rounded-lg border border-border px-2.5 py-1.5 text-xs"
                  >
                    Make this the course&apos;s growing plant
                  </button>
                )}
                {sel.canSwap && (
                  <label className="flex items-center gap-1.5 text-xs">
                    Swap starter
                    <select
                      className="h-7 rounded-md border border-input px-1"
                      defaultValue={sel.slug}
                      onChange={(e) =>
                        start(async () => {
                          const r = await swapStarterAction(sel.id, e.target.value);
                          if (r.ok) toast.success("Starter swapped");
                          else toast.error(r.error);
                        })
                      }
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
          </aside>
        )}
      </div>
    </div>
  );
}
