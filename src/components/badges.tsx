import { cn } from "@/lib/utils";
import { BAND_LABEL, CONFIDENCE_LABEL, COVERAGE_LABEL, type CoverageState, type MasteryBand } from "@/domain/mastery";

const pill = "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium leading-5 whitespace-nowrap";

export const STATUS_META: Record<string, { label: string; cls: string; hint: string }> = {
  confirmed: { label: "Confirmed", cls: "bg-sage-soft text-forest", hint: "From your course files, or confirmed by you" },
  suggested_prerequisite: { label: "Suggested prerequisite", cls: "bg-gold-soft text-[color:var(--gold)]", hint: "A suggested link — review it" },
  ai_proposed: { label: "AI-proposed", cls: "bg-mauve-soft text-[color:var(--mauve)]", hint: "Proposed by NOTIA, not in your files — review it" },
  unverified: { label: "Unverified", cls: "bg-muted text-muted-foreground border border-dashed border-border", hint: "Not confirmed by an official source yet" },
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const m = STATUS_META[status] ?? STATUS_META.unverified;
  return (
    <span className={cn(pill, m.cls, className)} title={m.hint}>
      {m.label}
    </span>
  );
}

const BAND_CLS: Record<MasteryBand, string> = {
  not_enough_evidence: "bg-muted text-muted-foreground border border-dashed border-border",
  emerging: "bg-mauve-soft text-[color:var(--mauve)]",
  developing: "bg-gold-soft text-[color:var(--gold)]",
  proficient: "bg-sage-soft text-forest",
  secure: "bg-forest text-primary-foreground",
};

export function MasteryBadge({ band, score, className }: { band: string; score?: number | null; className?: string }) {
  const b = (band in BAND_LABEL ? band : "not_enough_evidence") as MasteryBand;
  return (
    <span className={cn(pill, BAND_CLS[b], className)} title="Mastery is estimated only from logged attempts">
      {BAND_LABEL[b]}
      {score != null && b !== "not_enough_evidence" ? <span className="tabular opacity-80">· {Math.round(score * 100)}%</span> : null}
    </span>
  );
}

export function CoverageBadge({ state, className }: { state: string; className?: string }) {
  const s = (state in COVERAGE_LABEL ? state : "not_started") as CoverageState;
  const idx = ["not_started", "introduced", "learning", "practised", "independently_tested", "completed"].indexOf(s);
  return (
    <span className={cn(pill, "bg-secondary text-secondary-foreground", className)} title="Syllabus coverage — what you've worked through">
      <span aria-hidden className="flex gap-[2px]">
        {Array.from({ length: 5 }, (_, i) => (
          <span key={i} className={cn("h-1.5 w-1.5 rounded-full", i < idx ? "bg-forest" : "bg-border")} />
        ))}
      </span>
      {COVERAGE_LABEL[s]}
    </span>
  );
}

export function ConfidenceDots({ rating, className }: { rating: number | null | undefined; className?: string }) {
  if (!rating) return <span className={cn("text-[11px] text-muted-foreground", className)}>Confidence not rated</span>;
  return (
    <span className={cn("inline-flex items-center gap-1 text-[11px] text-muted-foreground", className)} title={`Your self-rated confidence: ${CONFIDENCE_LABEL[rating] ?? rating} (separate from mastery)`}>
      Confidence
      <span className="flex gap-[2px]" aria-label={`${rating} of 5, ${CONFIDENCE_LABEL[rating] ?? ""}`}>
        {Array.from({ length: 5 }, (_, i) => (
          <span key={i} className={cn("h-2 w-2 rounded-full", i < rating ? "bg-[color:var(--mauve)]" : "bg-border")} />
        ))}
      </span>
    </span>
  );
}

export function ForecastTag({ className }: { className?: string }) {
  return <span className={cn(pill, "bg-gold-soft text-[color:var(--gold)] uppercase tracking-wide text-[10px]", className)}>Forecast</span>;
}
