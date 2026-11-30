"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { toast } from "sonner";
import { addMistakeAction, rateConfidenceAction, setCoverageAction, topicSummaryAction } from "@/app/actions";
import { BAND_LABEL, CONFIDENCE_LABEL, COVERAGE_LABEL, COVERAGE_ORDER, type CoverageState, type MasteryBand } from "@/domain/mastery";
import { coveragePercentage, masteryPercentage } from "@/domain/progress";
import { fmtDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { MistakeForm } from "./archive/journal";

type Summary = NonNullable<Extract<Awaited<ReturnType<typeof topicSummaryAction>>, { ok: true }>["data"]>;

/**
 * Opens a topic's side panel in place: its three records, and the actions that belong to it
 * (start a session, rate confidence, change coverage, record a mistake), without leaving the page.
 */
export function TopicButton({ topicId, children, className, label }: { topicId: string; children: React.ReactNode; className?: string; label?: string }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => { setOpen(false); trigger.current?.focus(); }, []);
  return (
    <>
      <button ref={trigger} type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-label={label} className={className}>
        {children}
      </button>
      {open &&
        createPortal(
          <TopicPanel
            topicId={topicId}
            onClose={close}
          />,
          document.body,
        )}
    </>
  );
}

function TopicPanel({ topicId, onClose }: { topicId: string; onClose: () => void }) {
  const [s, setS] = useState<Summary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [pending, start] = useTransition();
  const closeBtn = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLElement>(null);

  useEffect(() => {
    let live = true;
    void topicSummaryAction(topicId).then((r) => {
      if (!live) return;
      if (r.ok) setS(r.data ?? null);
      else setError(r.error);
    }).catch(() => {
      if (live) setError("Could not load this topic. Refresh the page and try again.");
    });
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab") return;
      const focusable = Array.from(dialog.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), select:not([disabled]), input:not([disabled]), textarea:not([disabled]), summary, [tabindex="0"]') ?? []).filter(el => el.getClientRects().length);
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      live = false;
      window.removeEventListener("keydown", onKey);
    };
  }, [topicId, onClose]);

  const setCoverage = (state: CoverageState) =>
    start(async () => {
      const prev = s?.coverage;
      setS((x) => x && { ...x, coverage: state });
      const r = await setCoverageAction(topicId, state);
      if (r.ok) toast.success(`Coverage: ${COVERAGE_LABEL[state]}`);
      else {
        setS((x) => x && prev ? { ...x, coverage: prev } : x);
        toast.error(r.error);
      }
    });
  const rate = (n: number) =>
    start(async () => {
      const prev = s?.confidence ?? null;
      setS((x) => x && { ...x, confidence: n });
      const r = await rateConfidenceAction(topicId, n);
      if (r.ok) toast.success(`Confidence ${n}: ${CONFIDENCE_LABEL[n]}`);
      else {
        setS((x) => x && { ...x, confidence: prev });
        toast.error(r.error);
      }
    });

  const band = (s?.band ?? "not_enough_evidence") as MasteryBand;
  return (
    <div className="nx-panel-root notia-topic-panel fixed inset-0 z-40 flex items-end justify-end sm:items-stretch">
      <button type="button" aria-label="Close topic panel" onClick={onClose} className="absolute inset-0 cursor-default bg-[rgba(26,26,26,0.18)]" tabIndex={-1} />
      <aside
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="topic-panel-h"
        className="relative flex max-h-[88dvh] w-full flex-col overflow-hidden rounded-t-[20px] bg-white text-[#1a1a1a] shadow-[0_-8px_40px_rgba(0,0,0,0.12)] sm:max-h-none sm:w-[560px] sm:rounded-none sm:rounded-l-[20px]"
      >
        <header className="flex items-start justify-between gap-3 border-b border-[rgba(26,26,26,0.1)] px-5 py-4">
          <div className="min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-wide text-[rgba(26,26,26,0.5)]">{s?.course?.code ?? "Topic"}</p>
            <h2 id="topic-panel-h" className="text-[19px] font-medium leading-snug tracking-[-0.02em]">
              {s?.label ?? (error ? "Topic" : "Opening…")}
            </h2>
          </div>
          <button ref={closeBtn} type="button" onClick={onClose} aria-label="Close" className="rounded-[10px] p-1.5 text-[rgba(26,26,26,0.6)] hover:bg-[rgb(244,244,244)]">
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {!s && !error && <p role="status">Loading topic details…</p>}
          {error && <p className="text-[14px] text-[#b42318]">{error}</p>}
          {s && (
            <>
              <div className="flex flex-wrap gap-2">
                <Link href={`/focus?topic=${s.id}`} className="inline-flex h-10 items-center rounded-[10px] bg-[#1a1a1a] px-4 text-[14px] text-white hover:opacity-90">
                  Start practice
                </Link>
                <Link href={`/ai-study?topic=${s.id}`} className="notia-secondary-action inline-flex items-center px-4 text-[14px]">Assess this topic</Link>
                <button type="button" onClick={() => setRecording((v) => !v)} aria-expanded={recording} className="inline-flex h-10 items-center rounded-[10px] border border-[rgba(26,26,26,0.16)] px-4 text-[14px] hover:bg-[rgb(246,246,246)]">
                  Add mistake
                </button>
              </div>

              {recording && (
                <div className="rounded-[14px] bg-[rgb(248,248,248)] p-3">
                  <MistakeForm
                    topics={[{ id: s.id, label: s.label }]}
                    initial={{ topicId: s.id }}
                    submitLabel="Save to journal"
                    onDone={() => {
                      setRecording(false);
                      setS((x) => x && { ...x, openMistakes: x.openMistakes + 1 });
                    }}
                    action={(f) => addMistakeAction(f)}
                  />
                </div>
              )}

              <section className="notia-topic-stats" aria-label="Topic overview">
                <TopicStat label="Mastery" value={masteryPercentage({ band, score: s.score }) === null ? "Not assessed" : `${masteryPercentage({ band, score: s.score })}%`} detail={band === "not_enough_evidence" ? "More answers needed" : BAND_LABEL[band]} progress={masteryPercentage({ band, score: s.score })} />
                <TopicStat label="Coverage" value={`${coveragePercentage(s.coverage)}%`} detail={COVERAGE_LABEL[s.coverage]} progress={coveragePercentage(s.coverage)} />
                <TopicStat label="Answers logged" value={String(s.attempts)} detail={s.lastEvidence ? `Last: ${fmtDate(s.lastEvidence)}` : "No answers yet"} />
                <TopicStat label="Confidence" value={s.confidence ? `${s.confidence} / 5` : "Not rated"} detail={s.confidence ? CONFIDENCE_LABEL[s.confidence] : "Your own rating"} />
                <TopicStat label="Next review" value={s.nextReview ? fmtDate(s.nextReview) : "Not scheduled"} detail="Spaced practice" />
                <TopicStat label="Open mistakes" value={String(s.openMistakes)} detail={s.openMistakes ? "Answers to revisit" : "No open mistakes"} />
              </section>
              <details className="notia-topic-controls">
                <summary>Update coverage &amp; confidence</summary>
                <div className="space-y-4 pt-4">
                <label className="block space-y-1.5">
                  <span className="block text-[13px] text-[rgba(26,26,26,0.6)]">Coverage stage</span>
                  <select value={s.coverage} disabled={pending} onChange={(e) => setCoverage(e.target.value as CoverageState)} className="h-10 w-full rounded-[10px] border border-[rgba(26,26,26,0.18)] bg-white px-3 text-[14px]">
                    {COVERAGE_ORDER.map((c) => (
                      <option key={c} value={c}>
                        {COVERAGE_LABEL[c]}
                      </option>
                    ))}
                  </select>
                </label>
                <fieldset>
                  <legend className="mb-1.5 text-[13px] text-[rgba(26,26,26,0.6)]">How confident do you feel?</legend>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        disabled={pending}
                        aria-pressed={s.confidence === n}
                        onClick={() => rate(n)}
                        title={CONFIDENCE_LABEL[n]}
                        className={cn("h-10 w-10 rounded-full border text-[14px]", s.confidence === n ? "border-[#1a1a1a] bg-[#1a1a1a] text-white" : "border-[rgba(26,26,26,0.16)] hover:bg-[rgb(246,246,246)]")}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                  <p className="mt-1 text-[12px] text-[rgba(26,26,26,0.55)]">{s.confidence ? CONFIDENCE_LABEL[s.confidence] : "Not rated yet"}</p>
                </fieldset>
                </div>
              </details>
              <details className="notia-topic-controls"><summary>Syllabus &amp; practice material</summary><div className="notia-topic-materials">
                {s.week && <p>Teaching week {s.week}</p>}
                {s.scopeStatus !== "confirmed" && <p>Extra study material · Confirm exam scope with your instructor.</p>}
                {s.objectives.length > 0 && <section><h3>Learning objectives</h3><ul>{s.objectives.map(o => <li key={o.id}>{o.title}</li>)}</ul></section>}
                {s.questions.length > 0 && <section><h3>Recommended problems</h3><ul>{s.questions.map(q => <li key={q.id}>{q.prompt}</li>)}</ul></section>}
                {s.sourceRef && <p className="break-words">Source: {s.sourceRef}</p>}
              </div></details>
              <p className="notia-topic-explainer">Coverage tracks your syllabus stage. Mastery comes from your logged answers.</p>

              {s.course && (
                <Link href={`/courses/${s.course.id}`} className="inline-block text-[14px] text-[rgba(26,26,26,0.7)] underline-offset-2 hover:text-[#1a1a1a] hover:underline">
                  Open in the {s.course.code} syllabus
                </Link>
              )}

            </>
          )}
        </div>
      </aside>
    </div>
  );
}

function TopicStat({ label, value, detail, progress }: { label: string; value: string; detail: string; progress?: number | null }) {
  return <div className="notia-stat-card"><p>{label}</p><strong>{value}</strong><span>{detail}</span>{progress != null && <progress aria-label={label} value={progress} max={100} />}</div>;
}
