"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateProfileAction } from "@/app/actions";
import { usePrefs } from "@/components/prefs-provider";
import { ModeSwitch } from "@/components/mode-switch";
import { DEFAULT_PREFS, type UiPrefs } from "@/domain/prefs";
import { cn } from "@/lib/utils";

function Toggle({ label, hint, checked, onChange, disabled }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <label className={cn("flex items-start justify-between gap-4 py-2.5", disabled && "opacity-50")}>
      <span>
        <span className="block text-sm font-medium">{label}</span>
        {hint && <span className="block text-xs text-muted-foreground">{hint}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn("relative mt-0.5 h-6 w-11 shrink-0 rounded-full border border-border transition-colors", checked ? "bg-primary" : "bg-muted")}
      >
        <span className={cn("absolute top-0.5 h-4.5 w-4.5 rounded-full bg-background shadow transition-[left]", checked ? "left-[1.4rem]" : "left-0.5")} style={{ height: 18, width: 18 }} />
      </button>
    </label>
  );
}

function Segmented<T extends string>({ label, hint, value, options, onChange }: { label: string; hint?: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-2.5">
      <span>
        <span className="block text-sm font-medium">{label}</span>
        {hint && <span className="block text-xs text-muted-foreground">{hint}</span>}
      </span>
      <div role="radiogroup" aria-label={label} className="flex rounded-full border border-border bg-muted/60 p-0.5">
        {options.map((o) => (
          <button key={o.value} type="button" role="radio" aria-checked={value === o.value} onClick={() => onChange(o.value)} className={cn("rounded-full px-3 py-1 text-xs", value === o.value ? "bg-primary text-primary-foreground" : "text-muted-foreground")}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function Slider({ label, hint, value, min, max, unit, onChange, disabled }: { label: string; hint?: string; value: number; min: number; max: number; unit: string; onChange: (v: number) => void; disabled?: boolean }) {
  return (
    <label className={cn("block py-2.5", disabled && "opacity-50")}>
      <span className="flex justify-between text-sm font-medium">
        {label}
        <span className="tabular text-muted-foreground">
          {value}
          {unit}
        </span>
      </span>
      {hint && <span className="block text-xs text-muted-foreground">{hint}</span>}
      <input type="range" min={min} max={max} value={value} disabled={disabled} onChange={(e) => onChange(Number(e.target.value))} className="mt-2 w-full accent-[var(--primary)]" />
    </label>
  );
}

export function SettingsForm({ initial }: { initial: { displayName: string; dailyStudyMinutes: number } }) {
  const { prefs, set, theme, setTheme } = usePrefs();
  const [profile, setProfile] = useState(initial);
  const [pending, start] = useTransition();
  const immersive = prefs.mode === "immersive";
  const p = <K extends keyof UiPrefs>(k: K) => (v: UiPrefs[K]) => set({ [k]: v } as Partial<UiPrefs>);
  const card = "rounded-[24px] bg-card p-6";

  return (
    <div className="space-y-6">
      <section className={card}>
        <h2 className="text-lg">Experience</h2>
        <p className="mb-3 text-sm text-muted-foreground">Both modes show the same courses, grades and plants. Changes apply instantly and are saved to your account.</p>
        <ModeSwitch className="max-w-xs" />
        <div className="mt-3 divide-y divide-border">
          <Toggle
            label="Focus Override"
            hint="Temporarily quiets all non-essential effects and sound in either mode. Shortcut: Alt+F."
            checked={prefs.focusOverride}
            onChange={p("focusOverride")}
          />
          {!immersive && (
            <Segmented
              label="Calm theme"
              value={theme}
              options={[
                { value: "system", label: "System" },
                { value: "light", label: "Light" },
                { value: "dark", label: "Dark" },
              ]}
              onChange={setTheme}
            />
          )}
        </div>
      </section>

      <section className={card}>
        <h2 className="text-lg">Motion</h2>
        <div className="divide-y divide-border">
          <Toggle label="Reduce motion" hint="Turns off all animation. Your system's reduced-motion setting is always respected too." checked={prefs.reducedMotion} onChange={p("reducedMotion")} />
          <Toggle label="Environmental animations" hint="Rain on the windows, dust in the light, candle flicker (Immersive)." checked={prefs.envAnimations} onChange={p("envAnimations")} disabled={!immersive || prefs.reducedMotion} />
          <Toggle label="Background movement" hint="A very slow drift of the room behind the interface (Immersive)." checked={prefs.backgroundMovement} onChange={p("backgroundMovement")} disabled={!immersive || prefs.reducedMotion} />
          <Toggle label="Page transitions" hint="Rooms fade in when you move between them. Never delays content." checked={prefs.pageTransitions} onChange={p("pageTransitions")} disabled={prefs.reducedMotion} />
          <Toggle label="Plant growth animations" hint="Leaves sway and unfurl. Growth is saved either way." checked={prefs.plantAnimations} onChange={p("plantAnimations")} disabled={prefs.reducedMotion} />
          <Segmented
            label="Celebrations"
            hint="How much fanfare when a plant grows or an achievement unlocks. Achievements always register."
            value={prefs.celebration}
            options={[
              { value: "full", label: "Full" },
              { value: "subtle", label: "Subtle" },
              { value: "off", label: "Off" },
            ]}
            onChange={p("celebration")}
          />
        </div>
      </section>

      <section className={card}>
        <h2 className="text-lg">Look</h2>
        <div className="divide-y divide-border">
          <Segmented
            label="Calm background"
            hint="A soft landscape behind the Calm workspace. Focus Override hides it."
            value={prefs.calmBackground}
            options={[
              { value: "hills", label: "Misty hills" },
              { value: "none", label: "None" },
            ]}
            onChange={p("calmBackground")}
          />
          <Slider label="Backdrop blur" hint="How frosted the glass panels are (Immersive)." value={prefs.blur} min={0} max={24} unit="px" onChange={p("blur")} disabled={!immersive} />
          <Slider label="Background brightness" hint="Dim or brighten the room behind the panels (Immersive)." value={prefs.brightness} min={40} max={110} unit="%" onChange={p("brightness")} disabled={!immersive} />
          <Toggle label="Decorative textures" hint="Paper grain and ornaments (Immersive)." checked={prefs.textures} onChange={p("textures")} disabled={!immersive} />
          <Segmented
            label="UI density"
            value={prefs.density}
            options={[
              { value: "comfortable", label: "Comfortable" },
              { value: "compact", label: "Compact" },
            ]}
            onChange={p("density")}
          />
          <Toggle label="High contrast" hint="Stronger text, borders and panel backgrounds." checked={prefs.highContrast} onChange={p("highContrast")} />
        </div>
      </section>

      <section className={card}>
        <h2 className="text-lg">Sound &amp; notifications</h2>
        <div className="divide-y divide-border">
          <Toggle label="Ambient sound" hint="Adds a “Play rain” button to the tools menu (Immersive). It never starts by itself." checked={prefs.ambientSound} onChange={p("ambientSound")} disabled={!immersive} />
          <Toggle label="Sound effects" hint="A soft chime when a plant grows or the timer ends." checked={prefs.soundEffects} onChange={p("soundEffects")} />
          <Segmented
            label="Notifications"
            hint="Quiet shows only problems and important results, not routine confirmations."
            value={prefs.notifications}
            options={[
              { value: "all", label: "All" },
              { value: "quiet", label: "Quiet" },
            ]}
            onChange={p("notifications")}
          />
        </div>
        <Button variant="ghost" size="sm" className="mt-3" onClick={() => set({ ...DEFAULT_PREFS, mode: prefs.mode, modeChosen: true })}>
          Reset sensory settings to defaults
        </Button>
      </section>

      <form
        className={cn(card, "space-y-4")}
        onSubmit={(e) => {
          e.preventDefault();
          start(async () => {
            const r = await updateProfileAction(profile);
            if (r.ok) toast.success("Saved");
            else toast.error(r.error);
          });
        }}
      >
        <h2 className="text-lg">You</h2>
        <div className="space-y-1.5">
          <Label htmlFor="name">Name</Label>
          <Input id="name" value={profile.displayName} onChange={(e) => setProfile({ ...profile, displayName: e.target.value })} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="mins">Realistic study time per day (minutes)</Label>
          <Input id="mins" type="number" min={15} max={600} value={profile.dailyStudyMinutes} onChange={(e) => setProfile({ ...profile, dailyStudyMinutes: Number(e.target.value) })} className="w-32" />
          <p className="text-xs text-muted-foreground">The planner fits missions into this, and exam roadmaps use it to judge whether a schedule is realistic.</p>
        </div>
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save"}
        </Button>
      </form>
    </div>
  );
}
