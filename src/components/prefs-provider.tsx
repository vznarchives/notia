"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { DEFAULT_PREFS, PREFS_COOKIE, prefsToAttrs, prefsToVars, type UiPrefs } from "@/domain/prefs";
import { savePrefsAction } from "@/app/actions";

type Theme = "system" | "light" | "dark";
interface Ctx {
  prefs: UiPrefs;
  theme: Theme;
  set: (patch: Partial<UiPrefs>) => void;
  setTheme: (t: Theme) => void;
  /** true when effects should be quiet (Focus Override or calm) */
  immersive: boolean;
}
const PrefsContext = createContext<Ctx>({ prefs: DEFAULT_PREFS, theme: "system", set: () => {}, setTheme: () => {}, immersive: true });
export const usePrefs = () => useContext(PrefsContext);

/** Applies prefs to <html> without re-mounting anything: timers, forms and calculator state survive. */
export function applyPrefsToDocument(p: UiPrefs, theme: Theme) {
  const el = document.documentElement;
  for (const [k, v] of Object.entries(prefsToAttrs(p, theme))) el.setAttribute(k, v);
  for (const [k, v] of Object.entries(prefsToVars(p))) el.style.setProperty(k, v);
  const dark = p.mode === "immersive" || theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  el.classList.toggle("dark", dark);
  document.cookie = `${PREFS_COOKIE}=${encodeURIComponent(JSON.stringify(p))}; path=/; max-age=31536000; samesite=lax`;
  document.cookie = `notia_theme=${theme}; path=/; max-age=31536000; samesite=lax`;
}

export function PrefsProvider({ initial, initialTheme, children }: { initial: UiPrefs; initialTheme: Theme; children: React.ReactNode }) {
  const [prefs, setPrefs] = useState(initial);
  const [theme, setThemeState] = useState<Theme>(initialTheme);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef({ prefs: initial, theme: initialTheme });

  // The database is the source of truth across devices; sync the DOM/cookie to it on mount.
  useEffect(() => {
    applyPrefsToDocument(initial, initialTheme);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persist = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => void savePrefsAction(latest.current.prefs, latest.current.theme), 500);
  }, []);

  const set = useCallback(
    (patch: Partial<UiPrefs>) => {
      setPrefs((cur) => {
        const next = { ...cur, ...patch };
        latest.current.prefs = next;
        applyPrefsToDocument(next, latest.current.theme);
        return next;
      });
      persist();
    },
    [persist],
  );
  const setTheme = useCallback(
    (t: Theme) => {
      latest.current.theme = t;
      setThemeState(t);
      applyPrefsToDocument(latest.current.prefs, t);
      persist();
    },
    [persist],
  );

  // Keyboard shortcut: Alt+M switches Immersive ⇄ Calm; Alt+F toggles Focus Override.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!e.altKey || e.metaKey || e.ctrlKey) return;
      if (e.code === "KeyM") {
        e.preventDefault();
        set({ mode: latest.current.prefs.mode === "immersive" ? "calm" : "immersive", modeChosen: true });
      } else if (e.code === "KeyF") {
        e.preventDefault();
        set({ focusOverride: !latest.current.prefs.focusOverride });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [set]);

  const value = useMemo(() => ({ prefs, theme, set, setTheme, immersive: prefs.mode === "immersive" }), [prefs, theme, set, setTheme]);
  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}
