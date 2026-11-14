/**
 * Grade mathematics. Pure functions, no I/O.
 *
 * Vocabulary (each is shown separately in the UI):
 *  - gradedToDate   average of what has actually been graded, weighted by component weight
 *  - secured        weighted % already locked in, i.e. the final grade if every remaining item scored 0
 *  - remainingWeight  course weight that is still open
 *  - maxPossible    final grade if every remaining item scored 100%
 *  - projected      FORECAST: remaining items assumed to continue at the current average
 *  - neededForTarget  uniform % needed on all remaining items to reach a target
 *
 * Best-of schemes (e.g. "higher of option (a) and (b)") are handled at the course level:
 * the final grade is the max over eligible schemes.
 */

export type ResultStatus = "graded" | "no_score_recorded" | "excused" | "missed_zero";

export interface GradeItem {
  id: string;
  title: string;
  categoryKey: string;
  dueAt?: Date | null;
  result?: { score: number | null; maxPoints: number; status: ResultStatus } | null;
}

export interface Component {
  categoryKey: string;
  name: string;
  weight: number;
  /** Number of items that will exist in total (null = number of items currently defined). */
  expectedCount: number | null;
  dropLowest: number;
  isBonus: boolean;
  /** e.g. 50 = must score ≥ 50% on this component to pass the course */
  minRequiredPct: number | null;
  /** exams are projected from other exam results, not from coursework */
  projectionGroup?: "exam" | "coursework";
}

export interface Scheme {
  id: string;
  name: string;
  components: Component[];
  eligibility?: { categoryKey: string; minPct: number } | null;
}

export interface ComponentAnalysis {
  categoryKey: string;
  name: string;
  weight: number;
  isBonus: boolean;
  /** % for each item with a known score (graded or missed_zero) */
  knownPcts: number[];
  gradedCount: number;
  slots: number; // items that will count toward the component (after excusals)
  kept: number; // items counted after dropping the lowest
  remainingSlots: number; // items with no known score yet
  unrecordedPastDue: number; // items marked no_score_recorded
  toDatePct: number | null;
  securedPct: number; // component % if all remaining = 0
  maxPct: number; // component % if all remaining = 100
  remainingFraction: number; // share of this component's weight still open (0..1)
  minRequiredPct: number | null;
  projectionGroup: "exam" | "coursework";
}

const round1 = (x: number) => Math.round(x * 10) / 10;
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

export function itemPct(item: GradeItem): number | null {
  const r = item.result;
  if (!r) return null;
  if (r.status === "missed_zero") return 0;
  if (r.status !== "graded" || r.score == null) return null;
  if (!(r.maxPoints > 0)) return null;
  return (r.score / r.maxPoints) * 100;
}

/** Component % when every remaining slot scores `x` (or per-slot fn). */
function componentPctWith(known: number[], remainingSlots: number, kept: number, x: number): number {
  if (kept <= 0) return 0;
  const values = [...known, ...Array.from({ length: remainingSlots }, () => x)];
  values.sort((a, b) => b - a);
  const top = values.slice(0, kept);
  // If fewer values than kept (should not happen), missing ones count as 0.
  return top.reduce((a, b) => a + b, 0) / kept;
}

export function analyzeComponent(component: Component, items: GradeItem[]): ComponentAnalysis {
  const mine = items.filter((i) => i.categoryKey === component.categoryKey);
  const excused = mine.filter((i) => i.result?.status === "excused").length;
  const knownPcts: number[] = [];
  let unrecorded = 0;
  for (const it of mine) {
    const p = itemPct(it);
    if (p != null) knownPcts.push(p);
    else if (it.result?.status === "no_score_recorded") unrecorded++;
  }
  const defined = Math.max(component.expectedCount ?? mine.length, mine.length);
  const slots = Math.max(defined - excused, 0);
  const kept = slots === 0 ? 0 : Math.max(slots - component.dropLowest, 1);
  const g = knownPcts.length;
  const remainingSlots = Math.max(slots - g, 0);

  let toDatePct: number | null = null;
  if (g > 0) {
    const sorted = [...knownPcts].sort((a, b) => b - a);
    // Drops only apply once more items are graded than will count.
    toDatePct = avg(g > kept ? sorted.slice(0, kept) : sorted);
  }

  return {
    categoryKey: component.categoryKey,
    name: component.name,
    weight: component.weight,
    isBonus: component.isBonus,
    knownPcts,
    gradedCount: g,
    slots,
    kept,
    remainingSlots,
    unrecordedPastDue: unrecorded,
    toDatePct,
    securedPct: componentPctWith(knownPcts, remainingSlots, kept, 0),
    maxPct: componentPctWith(knownPcts, remainingSlots, kept, 100),
    remainingFraction: kept === 0 ? 0 : Math.max(kept - Math.min(g, kept), 0) / kept,
    minRequiredPct: component.minRequiredPct,
    projectionGroup: component.projectionGroup ?? "coursework",
  };
}

export type Eligibility = "eligible" | "ineligible" | "pending";

export interface SchemeAnalysis {
  schemeId: string;
  name: string;
  eligibility: Eligibility;
  eligibilityNote: string | null;
  components: ComponentAnalysis[];
  totalWeight: number;
  weightWarning: string | null;
  gradedToDate: number | null;
  secured: number;
  remainingWeight: number;
  maxPossible: number;
  projected: number | null;
  projectionBasis: string | null;
  /** final grade if every remaining item scores x% */
  finalAt: (x: number) => number;
}

export interface AnalyzeOptions {
  /** Cap the final grade (bonus can't push past this). Default 100. */
  cap?: number;
}

export function analyzeScheme(scheme: Scheme, items: GradeItem[], opts: AnalyzeOptions = {}): SchemeAnalysis {
  const cap = opts.cap ?? 100;
  const comps = scheme.components.map((c) => analyzeComponent(c, items));
  const core = comps.filter((c) => !c.isBonus);
  const totalWeight = round1(core.reduce((a, c) => a + c.weight, 0));
  const weightWarning =
    Math.abs(totalWeight - 100) > 0.05 ? `Weights add up to ${totalWeight}%, not 100%.` : null;

  // graded-to-date: only components with at least one known score, non-bonus.
  const withData = core.filter((c) => c.toDatePct != null && c.weight > 0);
  const wSum = withData.reduce((a, c) => a + c.weight, 0);
  const gradedToDate = wSum > 0 ? withData.reduce((a, c) => a + c.weight * (c.toDatePct as number), 0) / wSum : null;

  const finalWith = (pctFor: (c: ComponentAnalysis) => number) =>
    Math.min(
      cap,
      comps.reduce((acc, c) => {
        const x = pctFor(c);
        return acc + (c.weight * componentPctWith(c.knownPcts, c.remainingSlots, c.kept, x)) / 100;
      }, 0),
    );
  const finalAt = (x: number) => finalWith(() => x);

  const secured = finalAt(0);
  const maxPossible = finalAt(100);
  const remainingWeight = core.reduce((a, c) => a + c.weight * c.remainingFraction, 0);

  let projected: number | null = null;
  let projectionBasis: string | null = null;
  if (gradedToDate != null) {
    // Exams are projected from other exam results (including ones weighted 0 in
    // this scheme), because coursework with retries says little about exam
    // performance. Fall back to the overall average only if no exam is graded.
    const groupAvg = (group: "exam" | "coursework") => {
      const xs = comps.filter((c) => !c.isBonus && c.projectionGroup === group && c.toDatePct != null);
      return xs.length ? xs.reduce((a, c) => a + (c.toDatePct as number), 0) / xs.length : null;
    };
    const examAvg = groupAvg("exam");
    projected = finalWith((c) => c.toDatePct ?? (c.projectionGroup === "exam" ? (examAvg ?? gradedToDate) : gradedToDate));
    projectionBasis =
      remainingWeight > 0
        ? `Each category's remaining items are assumed to match your average in that category. Exams with no score yet are assumed to match ${examAvg != null ? `your exam results so far (${round1(examAvg)}%)` : "your overall average (no exam graded yet)"}.`
        : "Nothing remaining — this is the final computed grade.";
  }

  // Eligibility
  let eligibility: Eligibility = "eligible";
  let eligibilityNote: string | null = null;
  if (scheme.eligibility) {
    const e = scheme.eligibility;
    const c = comps.find((x) => x.categoryKey === e.categoryKey);
    const pct = c?.toDatePct ?? null;
    if (pct == null) {
      eligibility = "pending";
      eligibilityNote = `Needs ≥ ${e.minPct}% on ${c?.name ?? e.categoryKey}; not graded yet.`;
    } else if (pct >= e.minPct) {
      eligibilityNote = `Eligible: ${round1(pct)}% ≥ ${e.minPct}% on ${c?.name ?? e.categoryKey}.`;
    } else {
      eligibility = c && c.remainingSlots > 0 ? "pending" : "ineligible";
      eligibilityNote = `Requires ≥ ${e.minPct}% on ${c?.name ?? e.categoryKey} (currently ${round1(pct)}%).`;
    }
  }

  return {
    schemeId: scheme.id,
    name: scheme.name,
    eligibility,
    eligibilityNote,
    components: comps,
    totalWeight,
    weightWarning,
    gradedToDate,
    secured,
    remainingWeight,
    maxPossible,
    projected,
    projectionBasis,
    finalAt,
  };
}

/** Smallest uniform % on remaining items so that f(x) ≥ target. */
export function solveNeeded(f: (x: number) => number, target: number, ceiling = 100):
  | { kind: "secured" }
  | { kind: "needed"; pct: number }
  | { kind: "out_of_reach"; best: number } {
  if (f(0) >= target - 1e-9) return { kind: "secured" };
  if (f(ceiling) < target - 1e-9) return { kind: "out_of_reach", best: f(ceiling) };
  let lo = 0;
  let hi = ceiling;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (f(mid) >= target - 1e-9) hi = mid;
    else lo = mid;
  }
  return { kind: "needed", pct: Math.ceil(hi * 10 - 1e-6) / 10 };
}

export interface RequirementStatus {
  categoryKey: string;
  name: string;
  minPct: number;
  state: "met" | "failed" | "pending";
  currentPct: number | null;
  /** % needed on remaining items of this component to meet the minimum */
  needed: ReturnType<typeof solveNeeded> | null;
}

export interface CourseGradeAnalysis {
  schemes: SchemeAnalysis[];
  /** the scheme currently giving the best outlook (used for headline numbers) */
  headline: SchemeAnalysis | null;
  gradedToDate: number | null;
  secured: number;
  remainingWeight: number;
  maxPossible: number;
  projected: number | null;
  requirements: RequirementStatus[];
  unrecordedPastDue: number;
  neededFor: (target: number) => ReturnType<typeof solveNeeded> & { scheme?: string };
}

export function analyzeCourse(schemes: Scheme[], items: GradeItem[], opts: AnalyzeOptions = {}): CourseGradeAnalysis {
  const analyses = schemes.map((s) => analyzeScheme(s, items, opts));
  const usable = analyses.filter((a) => a.eligibility !== "ineligible");
  const confirmed = analyses.filter((a) => a.eligibility === "eligible");

  const best = (xs: SchemeAnalysis[], key: (a: SchemeAnalysis) => number | null) =>
    xs.reduce<SchemeAnalysis | null>((b, a) => {
      const v = key(a);
      if (v == null) return b;
      if (!b || v > (key(b) ?? -Infinity)) return a;
      return b;
    }, null);

  const headline = best(usable, (a) => a.projected) ?? best(usable, (a) => a.maxPossible);
  const secured = Math.max(0, ...confirmed.map((a) => a.secured));
  const maxPossible = Math.max(0, ...usable.map((a) => a.maxPossible));
  const projectedVals = usable.map((a) => a.projected).filter((v): v is number => v != null);
  const projected = projectedVals.length ? Math.max(...projectedVals) : null;

  // Minimum requirements (deduplicated by category across schemes).
  const reqMap = new Map<string, RequirementStatus>();
  for (const s of analyses) {
    for (const c of s.components) {
      if (c.minRequiredPct == null || reqMap.has(c.categoryKey)) continue;
      const min = c.minRequiredPct;
      let state: RequirementStatus["state"] = "pending";
      if (c.remainingSlots === 0 && c.toDatePct != null) state = c.toDatePct >= min ? "met" : "failed";
      const needed =
        c.remainingSlots > 0
          ? solveNeeded((x) => componentPctWith(c.knownPcts, c.remainingSlots, c.kept, x), min)
          : null;
      reqMap.set(c.categoryKey, { categoryKey: c.categoryKey, name: c.name, minPct: min, state, currentPct: c.toDatePct, needed });
    }
  }

  const neededFor = (target: number) => {
    let bestRes: (ReturnType<typeof solveNeeded> & { scheme?: string }) | null = null;
    for (const a of usable) {
      const r = solveNeeded(a.finalAt, target);
      const rank = (x: ReturnType<typeof solveNeeded>) =>
        x.kind === "secured" ? -1 : x.kind === "needed" ? x.pct : 1000 - x.best;
      if (!bestRes || rank(r) < rank(bestRes)) bestRes = { ...r, scheme: a.name };
    }
    return bestRes ?? { kind: "out_of_reach" as const, best: 0 };
  };

  return {
    schemes: analyses,
    headline,
    // The primary scheme (listed first) counts every graded component, so it's the honest "graded so far".
    gradedToDate: analyses[0]?.gradedToDate ?? null,
    secured,
    remainingWeight: headline?.remainingWeight ?? 0,
    maxPossible,
    projected,
    requirements: [...reqMap.values()],
    unrecordedPastDue: analyses[0]?.components.reduce((a, c) => a + c.unrecordedPastDue, 0) ?? 0,
    neededFor,
  };
}

export function letterFor(pct: number | null, scale: { letter: string; min: number }[] | null | undefined): string | null {
  if (pct == null || !scale?.length) return null;
  const sorted = [...scale].sort((a, b) => b.min - a.min);
  // No rounding up: rounding policy is not stated in the outlines, so be conservative.
  const p = pct + 1e-9;
  for (const s of sorted) if (p >= s.min) return s.letter;
  return sorted[sorted.length - 1]?.letter ?? null;
}

export function minForLetter(letter: string, scale: { letter: string; min: number }[] | null | undefined): number | null {
  return scale?.find((s) => s.letter === letter)?.min ?? null;
}
