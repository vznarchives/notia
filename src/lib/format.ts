/** Current time in ms. Kept out of component bodies so render stays lint-pure. */
export const nowMs = () => Date.now();

export const pct = (x: number | null | undefined, digits = 1) => (x == null || !Number.isFinite(x) ? "—" : `${x.toFixed(digits)}%`);

export const fmtDate = (d: Date | string | null | undefined, tz = "America/Montreal") => {
  if (!d) return "Date TBA";
  const date = typeof d === "string" ? new Date(d.length === 10 ? `${d}T12:00:00Z` : d) : d;
  return date.toLocaleDateString("en-CA", { weekday: "short", month: "short", day: "numeric", timeZone: typeof d === "string" && d.length === 10 ? "UTC" : tz });
};

export const fmtDateTime = (d: Date | null | undefined, tz = "America/Montreal") =>
  d ? d.toLocaleString("en-CA", { weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", timeZone: tz }) : "Date TBA";

export const COURSE_COLORS: Record<string, { dot: string; soft: string; text: string; pot: string }> = {
  sage: { dot: "bg-sage", soft: "bg-sage-soft", text: "text-forest", pot: "#9c7b62" },
  mauve: { dot: "bg-mauve", soft: "bg-mauve-soft", text: "text-[color:var(--mauve)]", pot: "#a8776c" },
  gold: { dot: "bg-gold", soft: "bg-gold-soft", text: "text-[color:var(--gold)]", pot: "#b9714f" },
  forest: { dot: "bg-forest", soft: "bg-sage-soft", text: "text-forest", pot: "#8a7a66" },
};
export const courseColor = (c: string | null | undefined) => COURSE_COLORS[c ?? "sage"] ?? COURSE_COLORS.sage;

export function greeting(name: string, now = new Date(), tz = "America/Montreal") {
  const h = Number(now.toLocaleString("en-CA", { hour: "numeric", hour12: false, timeZone: tz }));
  const part = h < 5 ? "Good night" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
  return `${part}, ${name}`;
}
