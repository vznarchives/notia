"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { toast } from "sonner";
import { addMistakeAction, rateConfidenceAction, setCoverageAction, topicSummaryAction } from "@/app/actions";
import { BAND_LABEL, CONFIDENCE_LABEL, COVERAGE_LABEL, COVERAGE_ORDER, type CoverageState, type MasteryBand } from "@/domain/mastery";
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
  return (
    <>
      <button ref={trigger} type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-label={label} className={className}>
        {children}
      </button>
      {open &&
        createPortal(
          <TopicPanel
            topicId={topicId}
            onClose={() => {
              setOpen(false);
              trigger.current?.focus();
            }}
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

  useEffect(() => {
    let live = true;
    void topicSummaryAction(topicId).then((r) => {
      if (!live) return;
      if (r.ok) setS(r.data ?? null);
      else setError(r.error);
    });
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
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
    <div className="nx-panel-root fixed inset-0 z-40 flex items-end justify-end sm:items-stretch">
      <button type="button" aria-label="Close topic panel" onClick={onClose} className="absolute inset-0 cursor-default bg-[rgba(26,26,26,0.18)]" tabIndex={-1} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="topic-panel-h"
        className="relative flex max-h-[88dvh] w-full flex-col overflow-hidden rounded-t-[20px] bg-white text-[#1a1a1a] shadow-[0_-8px_40px_rgba(0,0,0,0.12)] sm:max-h-none sm:w-[440px] sm:rounded-none sm:rounded-l-[20px]"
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
          {error && <p className="text-[14px] text-[#b42318]">{error}</p>}
          {s && (
            <>
              <div className="flex flex-wrap gap-2">
                <Link href={`/focus?topic=${s.id}`} className="inline-flex h-10 items-center rounded-[10px] bg-[#1a1a1a] px-4 text-[14px] text-white hover:opacity-90">
                  Start a focus session
                </Link>
                <button type="button" onClick={() => setRecording((v) => !v)} aria-expanded={recording} className="inline-flex h-10 items-center rounded-[10px] border border-[rgba(26,26,26,0.16)] px-4 text-[14px] hover:bg-[rgb(246,246,246)]">
                  Record a mistake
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

              <section aria-labelledby="tp-records" className="space-y-4">
                <h3 id="tp-records" className="sr-only">
                  Three separate records
                </h3>
                <label className="block space-y-1.5">
                  <span className="block text-[13px] text-[rgba(26,26,26,0.6)]">Coverage: where this topic is in the syllabus for you</span>
                  <select value={s.coverage} disabled={pending} onChange={(e) => setCoverage(e.target.value as CoverageState)} className="h-10 w-full rounded-[10px] border border-[rgba(26,26,26,0.18)] bg-white px-3 text-[14px]">
                    {COVERAGE_ORDER.map((c) => (
                      <option key={c} value={c}>
                        {COVERAGE_LABEL[c]}
                      </option>
                    ))}
                  </select>
                </label>
                <fieldset>
                  <legend className="mb-1.5 text-[13px] text-[rgba(26,26,26,0.6)]">Confidence: how you feel (kept separate from mastery)</legend>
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
                <div className="rounded-[14px] bg-[rgb(248,248,248)] p-3">
                  <p className="text-[13px] text-[rgba(26,26,26,0.6)]">Demonstrated mastery: what the evidence shows</p>
                  <p className="mt-0.5 text-[17px] font-medium">
                    {BAND_LABEL[band]}
                    {s.score != null && band !== "not_enough_evidence" && <span className="ml-2 text-[13px] font-normal text-[rgba(26,26,26,0.6)]">{Math.round(s.score * 100)}%</span>}
                  </p>
                  <p className="text-[12px] text-[rgba(26,26,26,0.55)]">
                    {s.attempts} logged attempt{s.attempts === 1 ? "" : "s"}
                    {s.lastEvidence ? ` · last ${new Date(s.lastEvidence).toLocaleDateString("en-CA", { month: "short", day: "numeric" })}` : ""}
                    {band === "not_enough_evidence" ? " · needs at least 3 attempts to judge" : ""}
                  </p>
                </div>
              </section>

              <dl className="grid grid-cols-2 gap-3 text-[14px]">
                <div>
                  <dt className="text-[12px] text-[rgba(26,26,26,0.55)]">Next review</dt>
                  <dd>{s.nextReview ?? "Not scheduled"}</dd>
                </div>
                <div>
                  <dt className="text-[12px] text-[rgba(26,26,26,0.55)]">Open mistakes</dt>
                  <dd>
                    {s.openMistakes ? (
                      <Link href="/archive" className="underline underline-offset-2">
                        {s.openMistakes}
                      </Link>
                    ) : (
                      "None"
                    )}
                  </dd>
                </div>
              </dl>

              {s.course && (
                <Link href={`/courses/${s.course.id}`} className="inline-block text-[14px] text-[rgba(26,26,26,0.7)] underline-offset-2 hover:text-[#1a1a1a] hover:underline">
                  Open in the {s.course.code} syllabus
                </Link>
              )}
              <p className="text-[12px] text-[rgba(26,26,26,0.5)]">The calculator and timer stay in the bottom-right corner while this is open.</p>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
