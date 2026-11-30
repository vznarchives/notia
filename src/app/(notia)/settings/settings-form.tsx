"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { signOutAction, updateProfileAction } from "@/app/actions";
import { usePrefs } from "@/components/prefs-provider";
import { DEFAULT_PREFS, type UiPrefs } from "@/domain/prefs";
import { cn } from "@/lib/utils";

/**
 * Settings controls, each section rendered inside one of the template's accordion rows (dark row tokens).
 * Changes to comfort settings apply instantly and are saved to the account by PrefsProvider.
 */

function Toggle({ label, hint, checked, onChange, disabled }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <div className={cn("flex items-start justify-between gap-4 py-3", disabled && "opacity-50")}>
      <span>
        <span className="block text-[15px]">{label}</span>
        {hint && <span className="block text-[13px] text-muted-foreground">{hint}</span>}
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
        <span className={cn("absolute top-0.5 rounded-full shadow transition-[left]", checked ? "left-[1.4rem] bg-primary-foreground" : "left-0.5 bg-foreground/60")} style={{ height: 18, width: 18 }} />
      </button>
    </div>
  );
}

function Segmented<T extends string>({ label, hint, value, options, onChange }: { label: string; hint?: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-3">
      <span>
        <span className="block text-[15px]">{label}</span>
        {hint && <span className="block text-[13px] text-muted-foreground">{hint}</span>}
      </span>
      <div role="radiogroup" aria-label={label} className="flex rounded-full border border-border bg-muted p-0.5">
        {options.map((o) => (
          <button key={o.value} type="button" role="radio" aria-checked={value === o.value} onClick={() => onChange(o.value)} className={cn("rounded-full px-3 py-1 text-[13px]", value === o.value ? "bg-primary text-primary-foreground" : "text-muted-foreground")}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function usePref() {
  const { prefs, set } = usePrefs();
  const p = <K extends keyof UiPrefs>(k: K) => (v: UiPrefs[K]) => set({ [k]: v } as Partial<UiPrefs>);
  return { prefs, set, p };
}

export function MotionSettings() {
  const { prefs, p } = usePref();
  return (
    <div className="divide-y divide-border">
      <Toggle label="Reduce motion" hint="Turns off all animation, including scroll effects. Your system's reduced-motion setting is always respected too." checked={prefs.reducedMotion} onChange={p("reducedMotion")} />
      <Toggle label="Focus Override" hint="Temporarily quiets every non-essential effect and sound. Shortcut: Alt+F." checked={prefs.focusOverride} onChange={p("focusOverride")} />
      <Toggle label="Plant growth animations" hint="Leaves sway and unfurl in the Conservatory. Growth is saved either way." checked={prefs.plantAnimations} onChange={p("plantAnimations")} disabled={prefs.reducedMotion} />
    </div>
  );
}

export function SoundSettings() {
  const { prefs, p } = usePref();
  return (
    <div className="divide-y divide-border">
      <Segmented
        label="Celebrations"
        hint="How much fanfare when a plant grows or a milestone is reached. Milestones always register."
        value={prefs.celebration}
        options={[
          { value: "full", label: "Full" },
          { value: "subtle", label: "Subtle" },
          { value: "off", label: "Off" },
        ]}
        onChange={p("celebration")}
      />
      <Toggle label="Sound effects" hint="A soft chime when a plant grows or the focus timer ends." checked={prefs.soundEffects} onChange={p("soundEffects")} />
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
  );
}

export function DashboardSettings() {
  const { prefs, p, set } = usePref();
  return (
    <div className="divide-y divide-border">
      <Segmented label="Dashboard card appearance" hint="Choose the background for your study-stat cards." value={prefs.dashBento} options={[{value:"light",label:"Light"},{value:"glass",label:"Glass"},{value:"dark",label:"Dark"}]} onChange={value=>set({dashBento:value})} />
      <Toggle label="Minimal Dashboard" hint="Show only today's first task, today's plan and the next exam. Other sections stay one click away." checked={prefs.dashMinimal} onChange={p("dashMinimal")} />
    </div>
  );
}

export function SignOutButton() {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => start(async () => void (await signOutAction()))}
      className="rounded-[10px] border border-border px-3.5 py-2 text-[14px] hover:bg-muted disabled:opacity-60"
    >
      {pending ? "Signing out…" : "Sign out"}
    </button>
  );
}

export function ReadabilitySettings() {
  const { prefs, set, p } = usePref();
  return (
    <div>
      <div className="divide-y divide-border">
        <Toggle label="High contrast" hint="Stronger secondary text and borders on forms and tools." checked={prefs.highContrast} onChange={p("highContrast")} />
      </div>
      <button type="button" onClick={() => set({ ...DEFAULT_PREFS, mode: prefs.mode, modeChosen: prefs.modeChosen })} className="mt-3 rounded-[10px] border border-border px-3.5 py-2 text-[13px] text-muted-foreground hover:text-foreground">
        Reset comfort settings to defaults
      </button>
    </div>
  );
}

export function ProfileForm({ initial }: { initial: { displayName: string; dailyStudyMinutes: number } }) {
  const [profile, setProfile] = useState(initial);
  const [pending, start] = useTransition();
  const field = "h-10 rounded-[10px] border border-input bg-background px-3 text-[15px] text-foreground";
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await updateProfileAction(profile);
          if (r.ok) toast.success("Saved");
          else toast.error(r.error);
        });
      }}
    >
      <label className="block space-y-1.5">
        <span className="block text-[13px] text-muted-foreground">Name</span>
        <input name="displayName" value={profile.displayName} onChange={(e) => setProfile({ ...profile, displayName: e.target.value })} className={cn(field, "w-full max-w-sm")} />
      </label>
      <label className="block space-y-1.5">
        <span className="block text-[13px] text-muted-foreground">Realistic study time per day (minutes)</span>
        <input name="dailyStudyMinutes" type="number" min={15} max={600} value={profile.dailyStudyMinutes} onChange={(e) => setProfile({ ...profile, dailyStudyMinutes: Number(e.target.value) })} className={cn(field, "w-32")} />
        <span className="block text-[13px] text-muted-foreground">The Study Plan never fills more than this, and exam roadmaps use it to judge whether a schedule is realistic.</span>
      </label>
      <button type="submit" disabled={pending} className="rounded-[10px] bg-primary px-4 py-2 text-[14px] text-primary-foreground disabled:opacity-60">
        {pending ? "Saving…" : "Save"}
      </button>
    </form>
  );
}
