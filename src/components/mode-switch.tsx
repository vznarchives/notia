"use client";

import { Feather, Landmark, MoonStar } from "lucide-react";
import { usePrefs } from "@/components/prefs-provider";
import { cn } from "@/lib/utils";

/** Immersive | Calm. Instant: only presentation attributes change, nothing re-mounts. */
export function ModeSwitch({ compact = false, className }: { compact?: boolean; className?: string }) {
  const { prefs, set } = usePrefs();
  const opt = (mode: "immersive" | "calm", label: string, Icon: typeof Feather) => (
    <button
      type="button"
      role="radio"
      aria-checked={prefs.mode === mode}
      onClick={() => set({ mode, modeChosen: true })}
      title={`${label} mode (Alt+M to switch)`}
      className={cn(
        "flex flex-1 items-center justify-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors",
        prefs.mode === mode ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      {!compact && label}
      {compact && <span className="sr-only">{label}</span>}
    </button>
  );
  return (
    <div role="radiogroup" aria-label="Display mode" className={cn("flex rounded-full border border-border bg-muted/60 p-0.5", className)}>
      {opt("immersive", "Immersive", Landmark)}
      {opt("calm", "Calm", Feather)}
    </div>
  );
}

export function FocusOverrideButton({ className }: { className?: string }) {
  const { prefs, set } = usePrefs();
  return (
    <button
      type="button"
      aria-pressed={prefs.focusOverride}
      onClick={() => set({ focusOverride: !prefs.focusOverride })}
      title="Focus Override: quiet all non-essential effects and sound (Alt+F)"
      className={cn(
        "flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs",
        className,
        // state wins over any surface class passed in
        prefs.focusOverride ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:text-foreground",
      )}
    >
      <MoonStar className="h-3.5 w-3.5" />
      <span className="hidden sm:inline">{prefs.focusOverride ? "Focus on" : "Focus"}</span>
      <span className="sr-only sm:hidden">Focus Override</span>
    </button>
  );
}
