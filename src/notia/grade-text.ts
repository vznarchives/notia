/** Plain-language phrasing for grade numbers, shared by the Grades pages. Never promises a grade. */
export const pct = (x: number | null | undefined, d = 1) => (x == null || !Number.isFinite(x) ? "—" : `${x.toFixed(d)}%`);

type Needed = { kind: "secured" } | { kind: "needed"; pct: number; scheme?: string | null } | { kind: "out_of_reach"; best: number };

export const neededShort = (n: Needed) => (n.kind === "secured" ? "Secured" : n.kind === "needed" ? `${n.pct}% avg` : "Out of reach");

export const neededLong = (n: Needed, target: number) =>
  n.kind === "secured"
    ? `Your ${target}% target is already secured: even 0% on the rest keeps it.`
    : n.kind === "needed"
      ? `To reach ${target}%, you need an average of ${n.pct}% on everything remaining${n.scheme ? ` (under ${n.scheme})` : ""}.`
      : `${target}% is no longer reachable: the best possible is ${pct(n.best)}.`;

export const pathToAText = (p: Needed | null, aMin: number | null) =>
  p == null
    ? "No letter scale is set for this course, so the path to an A can't be worked out yet."
    : p.kind === "secured"
      ? `An A${aMin != null ? ` (≥ ${aMin}%)` : ""} is already secured.`
      : p.kind === "needed"
        ? `An A${aMin != null ? ` (≥ ${aMin}%)` : ""} is still possible if you average ${p.pct}% on what's left${p.pct > 95 ? ", which leaves very little room for error" : p.pct > 85 ? ", which is demanding" : ""}.`
        : `An A is no longer possible: the maximum is ${pct(p.best)}. Other goals are still very much worth it.`;
