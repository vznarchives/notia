"use client";

import { Feather, Landmark } from "lucide-react";
import { usePrefs } from "@/components/prefs-provider";

/** First-use choice. Can be changed any time from the header or Settings. */
export function ModeChooser() {
  const { prefs, set } = usePrefs();
  if (prefs.modeChosen) return null;
  const pick = (mode: "immersive" | "calm") => set({ mode, modeChosen: true });
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="mode-q">
      <div className="w-full max-w-xl rounded-3xl border border-border bg-popover p-6 text-popover-foreground shadow-2xl">
        <h2 id="mode-q" className="text-2xl">
          How would you like to experience Notia?
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">Same courses, grades and plants either way. Switch whenever you like.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <button onClick={() => pick("immersive")} className="rounded-2xl border border-border p-4 text-left hover:border-primary hover:bg-muted">
            <Landmark className="h-6 w-6 text-primary" />
            <span className="mt-2 block text-lg font-semibold">Immersive Academia</span>
            <span className="mt-1 block text-sm text-muted-foreground">A Gothic study hall, library and glasshouse, with rain on the windows and frosted glass panels.</span>
          </button>
          <button onClick={() => pick("calm")} className="rounded-2xl border border-border p-4 text-left hover:border-primary hover:bg-muted">
            <Feather className="h-6 w-6 text-primary" />
            <span className="mt-2 block text-lg font-semibold">Calm &amp; Minimal</span>
            <span className="mt-1 block text-sm text-muted-foreground">Clean, quiet and spacious. No scenery, no motion, nothing competing for attention.</span>
          </button>
        </div>
      </div>
    </div>
  );
}
