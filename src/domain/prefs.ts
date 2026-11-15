/**
 * Display mode + sensory preferences. Presentation only: nothing here touches
 * academic records or the greenhouse — both modes read the same data.
 */
export type DisplayMode = "immersive" | "calm";

export interface UiPrefs {
  mode: DisplayMode;
  /** false until Nadia has picked a mode at first use */
  modeChosen: boolean;
  envAnimations: boolean; // rain, dust, candle flicker
  pageTransitions: boolean; // room cross-fades
  plantAnimations: boolean; // sway + unfurl
  backgroundMovement: boolean; // slow backdrop drift
  ambientSound: boolean; // allowed; never auto-plays
  soundEffects: boolean;
  blur: number; // backdrop blur px, 0–24
  brightness: number; // backdrop brightness %, 40–110
  textures: boolean; // paper grain + ornaments
  notifications: "all" | "quiet"; // quiet = only problems and important results
  celebration: "full" | "subtle" | "off";
  density: "comfortable" | "compact";
  /** photo behind the Calm canvas */
  calmBackground: "hills" | "none";
  reducedMotion: boolean;
  highContrast: boolean;
  /** temporarily suppress all non-essential visuals and audio, in either mode */
  focusOverride: boolean;
  /** Minimal Dashboard: only today's first task, today's plan and the next exam */
  dashMinimal: boolean;
  /** dashboard sections Nadia has collapsed (section keys) */
  dashCollapsed: string[];
  /** background of the study bento: liquid glass or a solid colour */
  dashBento: "glass" | "light" | "dark";
}

export const DEFAULT_PREFS: UiPrefs = {
  mode: "calm",
  modeChosen: false,
  envAnimations: true,
  pageTransitions: true,
  plantAnimations: true,
  backgroundMovement: true,
  ambientSound: false,
  soundEffects: false,
  blur: 14,
  brightness: 80,
  textures: true,
  notifications: "all",
  celebration: "full",
  density: "comfortable",
  calmBackground: "none",
  reducedMotion: false,
  highContrast: false,
  focusOverride: false,
  dashMinimal: false,
  dashCollapsed: [],
  dashBento: "light",
};

const clamp = (n: unknown, lo: number, hi: number, d: number) => (typeof n === "number" && Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n))) : d);
const bool = (v: unknown, d: boolean) => (typeof v === "boolean" ? v : d);
const oneOf = <T extends string>(v: unknown, xs: readonly T[], d: T): T => (xs.includes(v as T) ? (v as T) : d);

/** Accepts anything (DB json, cookie) and returns a complete, valid prefs object. */
export function normalizePrefs(raw: unknown): UiPrefs {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const d = DEFAULT_PREFS;
  return {
    // Immersive mode retired with the old app shell: every page is built on the template, so stored values read as Calm.
    mode: "calm",
    modeChosen: bool(r.modeChosen, d.modeChosen),
    envAnimations: bool(r.envAnimations, d.envAnimations),
    pageTransitions: bool(r.pageTransitions, d.pageTransitions),
    plantAnimations: bool(r.plantAnimations, d.plantAnimations),
    backgroundMovement: bool(r.backgroundMovement, d.backgroundMovement),
    ambientSound: bool(r.ambientSound, d.ambientSound),
    soundEffects: bool(r.soundEffects, d.soundEffects),
    blur: clamp(r.blur, 0, 24, d.blur),
    brightness: clamp(r.brightness, 40, 110, d.brightness),
    textures: bool(r.textures, d.textures),
    notifications: oneOf(r.notifications, ["all", "quiet"] as const, d.notifications),
    celebration: oneOf(r.celebration, ["full", "subtle", "off"] as const, d.celebration),
    density: oneOf(r.density, ["comfortable", "compact"] as const, d.density),
    calmBackground: oneOf(r.calmBackground, ["hills", "none"] as const, d.calmBackground),
    reducedMotion: bool(r.reducedMotion, d.reducedMotion),
    highContrast: bool(r.highContrast, d.highContrast),
    focusOverride: bool(r.focusOverride, d.focusOverride),
    dashMinimal: bool(r.dashMinimal, d.dashMinimal),
    dashBento: oneOf(r.dashBento, ["glass", "light", "dark"] as const, d.dashBento),
    dashCollapsed: Array.isArray(r.dashCollapsed) ? r.dashCollapsed.filter((x): x is string => typeof x === "string" && x.length < 40).slice(0, 20) : d.dashCollapsed,
  };
}

/**
 * The attributes written on <html>. All styling keys off these, so a mode or
 * setting change is a pure presentation change with no re-mount of the app.
 * Focus Override wins over individual effect settings.
 */
export function prefsToAttrs(p: UiPrefs, theme: "system" | "light" | "dark" = "system") {
  const quiet = p.focusOverride;
  const immersive = p.mode === "immersive";
  return {
    "data-mode": p.mode,
    "data-theme-pref": "light", // light-only (see applyPrefsToDocument)
    "data-fx": String(immersive && p.envAnimations && !quiet && !p.reducedMotion),
    "data-move": String(immersive && p.backgroundMovement && !quiet && !p.reducedMotion),
    "data-transitions": String(p.pageTransitions && !quiet && !p.reducedMotion),
    "data-plant-anim": String(p.plantAnimations && !quiet && !p.reducedMotion),
    "data-textures": String(immersive && p.textures && !quiet),
    "data-density": p.density,
    "data-calm-bg": !immersive && !quiet ? p.calmBackground : "none",
    "data-contrast": p.highContrast ? "high" : "normal",
    "data-focus-override": String(p.focusOverride),
    "data-reduced-motion": String(p.reducedMotion || quiet),
    "data-notify": quiet ? "quiet" : p.notifications,
    "data-celebrate": quiet ? "off" : p.celebration,
  } as Record<string, string>;
}

export function prefsToVars(p: UiPrefs) {
  return {
    "--glass-blur": `${p.focusOverride ? 0 : p.blur}px`,
    "--bg-brightness": String((p.focusOverride ? Math.min(p.brightness, 55) : p.brightness) / 100),
  } as Record<string, string>;
}

export const PREFS_COOKIE = "notia_prefs";

export const ROOMS = {
  hall: { name: "The Great Study Hall", calm: "Dashboard", blurb: "What to do next, deadlines and progress" },
  desk: { name: "The Academic Desk", calm: "Study Plan", blurb: "Daily and weekly study tasks" },
  library: { name: "The Library", calm: "My Courses", blurb: "Courses, syllabus and knowledge" },
  observatory: { name: "The Observatory", calm: "Grades", blurb: "Grades, targets and the path to an A" },
  conservatory: { name: "The Conservatory", calm: "Conservatory", blurb: "Botanical learning rewards" },
  archive: { name: "The Research Archive", calm: "Mistake journal", blurb: "What past mistakes can teach" },
  chamber: { name: "The Examination Chamber", calm: "Focus", blurb: "One task, full attention" },
  record: { name: "The Scholar's Record", calm: "Learning Progress", blurb: "Coverage, confidence and mastery" },
  study: { name: "The Warden's Office", calm: "Settings", blurb: "Make Notia comfortable" },
} as const;
export type RoomKey = keyof typeof ROOMS;

export function roomForPath(path: string): RoomKey {
  if (path.startsWith("/plan")) return "desk";
  if (path.startsWith("/courses")) return "library";
  if (path.startsWith("/grades")) return "observatory";
  if (path.startsWith("/greenhouse")) return "conservatory";
  if (path.startsWith("/archive")) return "archive";
  if (path.startsWith("/focus")) return "chamber";
  if (path.startsWith("/progress")) return "record";
  if (path.startsWith("/settings")) return "study";
  return "hall";
}
