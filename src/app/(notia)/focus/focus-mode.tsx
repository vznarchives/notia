"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { abandonSessionAction, completeSessionAction, startSessionAction } from "@/app/actions";
import { PlantArt } from "@/components/plant-art";
import { STAGES, type PlantArt as Art } from "@/domain/greenhouse";
import { BAND_LABEL, COVERAGE_LABEL, COVERAGE_ORDER, type CoverageState } from "@/domain/mastery";
import type { SessionSummary } from "@/server/study";
import { cn } from "@/lib/utils";

type Hint = "none" | "hint" | "solution";
type Phase = "setup" | "running" | "wrap" | "done";
interface LoggedAttempt {
  key: number;
  questionId: string | null;
  label: string;
  correct: boolean;
  hintLevel: Hint;
  difficulty: 1 | 2 | 3;
  mistake?: { category: string; description: string } | null;
}

/** What survives leaving the page: enough to pick the session up exactly where it was. */
interface Saved {
  v: 1;
  key: string;
  url: string;
  title: string;
  sessionId: string;
  phase: "running" | "wrap";
  mode: string;
  custom: number;
  topicId: string | null;
  attempts: LoggedAttempt[];
  confidence: number | null;
  coverage: CoverageState | "";
  notes: string;
  /** focused seconds banked before the current running stretch */
  banked: number;
  /** epoch ms when the current running stretch began; null while paused */
  since: number | null;
}
export const FOCUS_STORE = "notia.focus.v1";
const read = (): Saved | null => {
  try {
    const s = JSON.parse(localStorage.getItem(FOCUS_STORE) ?? "null");
    return s?.v === 1 ? (s as Saved) : null;
  } catch {
    return null;
  }
};
const clear = () => {
  try {
    localStorage.removeItem(FOCUS_STORE);
  } catch {
    /* storage unavailable */
  }
};

const PRESETS = [
  { mode: "15", label: "15 min" },
  { mode: "25", label: "25 min" },
  { mode: "45", label: "45 min" },
  { mode: "custom", label: "Custom" },
  { mode: "untimed", label: "Untimed" },
] as const;

const OUTCOMES: { key: string; label: string; correct: boolean; hint: Hint }[] = [
  { key: "own", label: "Got it on my own", correct: true, hint: "none" },
  { key: "hint", label: "Needed a hint", correct: true, hint: "hint" },
  { key: "sol", label: "Used the solution", correct: true, hint: "solution" },
  { key: "miss", label: "Didn't get it yet", correct: false, hint: "none" },
];

const chip = (on: boolean) => cn("rounded-full border px-4 py-2 text-[14px]", on ? "border-[#1a1a1a] bg-[#1a1a1a] text-white" : "border-[rgba(26,26,26,0.16)] bg-white text-[#1a1a1a] hover:bg-[rgb(246,246,246)]");
const field = "h-10 w-full rounded-[10px] border border-[rgba(26,26,26,0.18)] bg-white px-3 text-[14px] text-[#1a1a1a]";
const primary = "inline-flex h-11 items-center rounded-[12px] bg-[#1a1a1a] px-5 text-[15px] text-white hover:opacity-90 disabled:opacity-60";
const ghost = "inline-flex h-11 items-center rounded-[12px] border border-[rgba(26,26,26,0.16)] bg-white px-4 text-[15px] text-[#1a1a1a] hover:bg-[rgb(246,246,246)] disabled:opacity-60";
const card = "nx-card p-5 md:p-6";

/**
 * One focus session, in a single calm column: set up → clock and attempts → wrap up → what changed.
 * The clock runs from wall-clock time and the session is kept in this browser, so leaving the page and
 * coming back picks it up where it was.
 */
export function FocusMode(props: {
  task: { id: string; title: string; reason: string | null; durationMin: number; kind: string } | null;
  course: { id: string; code: string } | null;
  initialTopicId: string | null;
  topics: { id: string; title: string; code: string | null }[];
  questions: { id: string; topicId: string; prompt: string; difficulty: number }[];
  plant: { name: string; art: Art; stage: number; stageName: string } | null;
  fallbackTitle: string;
  url: string;
}) {
  const sessionKey = props.task ? `task:${props.task.id}` : `topic:${props.initialTopicId}`;
  const [phase, setPhase] = useState<Phase>("setup");
  const [mode, setMode] = useState<string>(props.task && [15, 25, 45].includes(props.task.durationMin) ? String(props.task.durationMin) : "25");
  const [custom, setCustom] = useState(props.task?.durationMin ?? 30);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [banked, setBanked] = useState(0);
  const [since, setSince] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [topicId, setTopicId] = useState<string | null>(props.initialTopicId);
  const [attempts, setAttempts] = useState<LoggedAttempt[]>([]);
  const [questionId, setQuestionId] = useState("");
  const [difficulty, setDifficulty] = useState<1 | 2 | 3>(2);
  const [confidence, setConfidence] = useState<number | null>(null);
  const [coverage, setCoverage] = useState<CoverageState | "">("");
  const [notes, setNotes] = useState("");
  const [summary, setSummary] = useState<SessionSummary | null>(null);
  const [pending, start] = useTransition();
  const keyRef = useRef(0);
  const restored = useRef(false);
  const router = useRouter();
  const [plantBefore] = useState(props.plant);

  // Pick up a session that was left running on this page.
  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    const s = read();
    if (!s || s.key !== sessionKey) return;
    /* eslint-disable react-hooks/set-state-in-effect -- one-time restore from browser storage after mount */
    setSessionId(s.sessionId);
    setPhase(s.phase);
    setMode(s.mode);
    setCustom(s.custom);
    setTopicId(s.topicId);
    setAttempts(s.attempts);
    keyRef.current = s.attempts.reduce((m, a) => Math.max(m, a.key + 1), 0);
    setConfidence(s.confidence);
    setCoverage(s.coverage);
    setNotes(s.notes);
    setBanked(s.banked);
    setSince(s.since);
    /* eslint-enable react-hooks/set-state-in-effect */
    toast("Picked up your focus session where you left it.");
  }, [sessionKey]);

  // Keep the session saved while it is in progress.
  useEffect(() => {
    if (!sessionId || (phase !== "running" && phase !== "wrap")) return;
    const s: Saved = { v: 1, key: sessionKey, url: props.url, title: props.task?.title ?? props.fallbackTitle, sessionId, phase, mode, custom, topicId, attempts, confidence, coverage, notes, banked, since };
    try {
      localStorage.setItem(FOCUS_STORE, JSON.stringify(s));
    } catch {
      /* storage unavailable: the session still works on this page */
    }
  }, [sessionKey, props.url, props.task?.title, props.fallbackTitle, sessionId, phase, mode, custom, topicId, attempts, confidence, coverage, notes, banked, since]);

  useEffect(() => {
    if (since == null) return;
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, [since]);

  const elapsed = Math.max(0, Math.floor(banked + (since != null ? (now - since) / 1000 : 0)));
  const paused = phase === "running" && since == null;
  const planned = mode === "untimed" ? null : mode === "custom" ? custom : Number(mode);
  const remaining = planned != null ? planned * 60 - elapsed : null;
  const topicQuestions = useMemo(() => props.questions.filter((q) => q.topicId === topicId), [props.questions, topicId]);
  const topicName = (id: string | null) => {
    const x = props.topics.find((t) => t.id === id);
    return x ? `${x.code ? `${x.code} ` : ""}${x.title}` : "No specific topic";
  };

  const timeUp = remaining != null && remaining <= 0 && phase === "running" && !paused;
  const told = useRef(false);
  useEffect(() => {
    if (timeUp && !told.current) {
      told.current = true;
      toast("Time's up. Finish your thought, then wrap up when you're ready.");
    }
  }, [timeUp]);

  const pause = () => {
    if (since == null) return;
    setBanked((b) => b + (Date.now() - since) / 1000);
    setSince(null);
  };
  const resume = () => {
    setNow(Date.now());
    setSince(Date.now());
  };

  const begin = () =>
    start(async () => {
      const r = await startSessionAction({ taskId: props.task?.id ?? null, topicId, courseId: props.course?.id ?? null, mode, plannedMinutes: planned });
      if (!r.ok) return void toast.error(r.error);
      setSessionId(r.data!.sessionId);
      setBanked(0);
      resume();
      setPhase("running");
    });

  const log = (o: (typeof OUTCOMES)[number]) => {
    const q = topicQuestions.find((x) => x.id === questionId);
    setAttempts((a) => [...a, { key: keyRef.current++, questionId: q?.id ?? null, label: q?.prompt ?? "Problem", correct: o.correct, hintLevel: o.hint, difficulty, mistake: null }]);
    setQuestionId("");
  };

  const finish = () =>
    start(async () => {
      if (!sessionId) return;
      const r = await completeSessionAction({
        sessionId,
        focusedMinutes: Math.max(0, Math.round(elapsed / 60)),
        topicId,
        attempts: attempts.map(({ questionId, correct, difficulty, hintLevel, mistake }) => ({ questionId, correct, difficulty, hintLevel, mistake })),
        confidence,
        coverage: coverage || null,
        notes: notes || null,
        markTaskDone: true,
      });
      if (!r.ok) return void toast.error(r.error);
      clear();
      setSummary(r.data!);
      setPhase("done");
    });

  const leave = () =>
    start(async () => {
      if (sessionId) await abandonSessionAction(sessionId);
      clear();
      router.push("/");
    });

  const mmss = (s: number) => `${Math.floor(Math.abs(s) / 60)}:${String(Math.abs(s) % 60).padStart(2, "0")}`;
  const clock = remaining != null ? (remaining >= 0 ? mmss(remaining) : `+${mmss(remaining)}`) : mmss(elapsed);
  const clockLabel = paused ? "Paused" : phase === "wrap" ? "Stopped for wrap-up" : remaining != null ? (remaining >= 0 ? "remaining" : "over time, no rush") : "focused so far";
  const minutes = Math.round(elapsed / 60);
  const logged = `${attempts.length} problem${attempts.length === 1 ? "" : "s"} logged`;

  const topicPicker = props.topics.length ? (
    <label className="block space-y-1.5">
      <span className="block text-[13px] text-[rgba(26,26,26,0.6)]">Topic you&apos;re working on</span>
      <select value={topicId ?? ""} onChange={(e) => setTopicId(e.target.value || null)} className={cn(field, "max-w-md")}>
        <option value="">No specific topic</option>
        {props.topics.map((t) => (
          <option key={t.id} value={t.id}>
            {t.code ? `${t.code} ` : ""}
            {t.title}
          </option>
        ))}
      </select>
    </label>
  ) : null;

  /* ─────────────── Done ─────────────── */
  if (phase === "done" && summary) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <section className={card}>
          <h2 className="text-[24px] font-medium tracking-[-0.03em]">Nicely done.</h2>
          <p className="mt-1 text-[15px] text-[rgba(26,26,26,0.65)]">
            Session saved: {minutes} focused minute{minutes === 1 ? "" : "s"}, {logged}.
          </p>
        </section>
        <section className={card} aria-labelledby="grew-h">
          <h3 id="grew-h" className="text-[17px] font-medium">
            {summary.plant ? (summary.plant.advanced ? `Your ${summary.plant.name} reached ${summary.plant.stageAfter}` : `Your ${summary.plant.name} grew`) : "Plant growth"}
          </h3>
          {plantBefore && summary.plant ? (
            <>
              <div className="mt-2 flex items-end gap-3">
                <PlantArt art={plantBefore.art} stage={plantBefore.stage} id="before" size={90} title="Before" />
                <span className="pb-10 text-[rgba(26,26,26,0.5)]" aria-hidden>
                  →
                </span>
                <PlantArt art={plantBefore.art} stage={(STAGES as readonly string[]).indexOf(summary.plant.stageAfter)} id="after" size={120} title="After" />
              </div>
              <ul className="mt-2 space-y-1 text-[14px]">
                {summary.growth.map((g, i) => (
                  <li key={i}>
                    +{g.points} growth · {g.reason}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="mt-1 text-[14px] text-[rgba(26,26,26,0.7)]">No milestone growth this time. Plants grow from evidence: problems solved on your own, mistakes corrected, topics tested. Nothing was lost.</p>
          )}
        </section>
        <section className={card} aria-labelledby="ev-h">
          <h3 id="ev-h" className="text-[17px] font-medium">
            Evidence
          </h3>
          {summary.masteryAfter ? (
            <div className="mt-1 space-y-1 text-[14px]">
              <p>
                Demonstrated mastery: {BAND_LABEL[summary.masteryBefore.band]} → {BAND_LABEL[summary.masteryAfter.band]}
                {summary.coverageAfter ? ` · Coverage: ${COVERAGE_LABEL[summary.coverageAfter]}` : ""}
              </p>
              {summary.masteryAfter.notes.length > 0 && <p className="text-[rgba(26,26,26,0.65)]">{summary.masteryAfter.notes.join(" ")}</p>}
              {summary.nextReviewOn && <p className="text-[rgba(26,26,26,0.65)]">Next spaced review: {summary.nextReviewOn}</p>}
              {summary.mistakesCorrected > 0 && <p className="text-[rgba(26,26,26,0.65)]">Mistakes corrected with a new answer: {summary.mistakesCorrected}</p>}
            </div>
          ) : (
            <p className="mt-1 text-[14px] text-[rgba(26,26,26,0.7)]">Attempts without a topic are saved, but only count toward mastery once they&apos;re linked to one.</p>
          )}
          {summary.achievements.length > 0 && <p className="mt-2 text-[14px]">New milestone: {summary.achievements.join(", ")}</p>}
        </section>
        <div className="flex flex-wrap gap-2">
          <Link href="/" className={primary}>
            Back to the Dashboard
          </Link>
          <Link href="/plan" className={ghost}>
            Study Plan
          </Link>
        </div>
      </div>
    );
  }

  /* ─────────────── Set up ─────────────── */
  if (phase === "setup") {
    return (
      <div className="mx-auto max-w-3xl">
        <section className={cn(card, "space-y-5")} aria-label="Set up">
          <fieldset>
            <legend className="mb-2 text-[13px] text-[rgba(26,26,26,0.6)]">How long?</legend>
            <div className="flex flex-wrap items-center gap-2">
              {PRESETS.map((p) => (
                <button key={p.mode} type="button" onClick={() => setMode(p.mode)} aria-pressed={mode === p.mode} className={chip(mode === p.mode)}>
                  {p.label}
                </button>
              ))}
              {mode === "custom" && (
                <label className="flex items-center gap-2 text-[14px]">
                  <input type="number" min={5} max={180} value={custom} onChange={(e) => setCustom(Number(e.target.value))} className={cn(field, "w-20")} aria-label="Custom minutes" />
                  minutes
                </label>
              )}
            </div>
          </fieldset>
          {topicPicker}
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={begin} disabled={pending} className={primary}>
              {pending ? "Starting…" : "Begin"}
            </button>
            <button type="button" onClick={() => router.back()} className={ghost}>
              Back
            </button>
          </div>
          <p className="text-[13px] text-[rgba(26,26,26,0.55)]">Nothing counts against you if you stop early. You can leave this page and come back; the session waits for you.</p>
        </section>
      </div>
    );
  }

  /* ─────────────── Running / wrap ─────────────── */
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <section className={cn(card, "text-center")} aria-label="Timer">
        <p className="nx-display text-[72px] tabular-nums sm:text-[104px]" aria-live="off">
          {clock}
        </p>
        <p className="text-[14px] text-[rgba(26,26,26,0.6)]">
          {clockLabel} · {minutes} focused minute{minutes === 1 ? "" : "s"} · {logged}
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {phase === "running" ? (
            <>
              <button type="button" onClick={paused ? resume : pause} className={ghost}>
                {paused ? "Resume" : "Pause"}
              </button>
              <button
                type="button"
                onClick={() => {
                  pause();
                  setPhase("wrap");
                }}
                className={primary}
              >
                I&apos;m done
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                resume();
                setPhase("running");
              }}
              className={ghost}
              disabled={pending}
            >
              Keep going
            </button>
          )}
        </div>
        <button type="button" onClick={leave} disabled={pending} className="mt-3 text-[13px] text-[rgba(26,26,26,0.55)] underline-offset-4 hover:text-[#1a1a1a] hover:underline">
          Leave without saving
        </button>
      </section>

      <section className={cn(card, "space-y-4")} aria-labelledby="log-h">
        <div>
          <h2 id="log-h" className="text-[18px] font-medium tracking-[-0.02em]">
            Log what you try
          </h2>
          <p className="text-[13px] text-[rgba(26,26,26,0.6)]">Each problem you attempt is evidence. Mastery comes only from these, never from time spent.</p>
        </div>
        {!topicId ? (
          (topicPicker ?? <p className="text-[14px]">This course has no topics yet, so attempts can&apos;t be linked to one.</p>)
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
              <label className="space-y-1.5">
                <span className="block text-[13px] text-[rgba(26,26,26,0.6)]">Which problem? (optional)</span>
                <select
                  value={questionId}
                  onChange={(e) => {
                    setQuestionId(e.target.value);
                    const q = topicQuestions.find((x) => x.id === e.target.value);
                    if (q) setDifficulty(q.difficulty as 1 | 2 | 3);
                  }}
                  className={field}
                >
                  <option value="">A problem not in the list</option>
                  {topicQuestions.map((q) => (
                    <option key={q.id} value={q.id}>
                      {q.prompt}
                    </option>
                  ))}
                </select>
              </label>
              <fieldset className="space-y-1.5">
                <legend className="text-[13px] text-[rgba(26,26,26,0.6)]">Difficulty</legend>
                <div className="flex gap-1.5">
                  {([1, 2, 3] as const).map((d) => (
                    <button key={d} type="button" aria-pressed={difficulty === d} onClick={() => setDifficulty(d)} className={cn("h-10 rounded-[10px] border px-3 text-[14px]", difficulty === d ? "border-[#1a1a1a] bg-[#1a1a1a] text-white" : "border-[rgba(26,26,26,0.16)] bg-white")}>
                      {["", "Easy", "Medium", "Hard"][d]}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {OUTCOMES.map((o, i) => (
                <button key={o.key} type="button" onClick={() => log(o)} className={cn("min-h-12 rounded-[12px] px-3 py-2 text-[14px]", i === 0 ? "bg-[#1a1a1a] text-white" : "border border-[rgba(26,26,26,0.14)] bg-[rgb(246,246,246)] text-[#1a1a1a] hover:bg-[rgb(240,240,240)]")}>
                  {o.label}
                </button>
              ))}
            </div>
            {attempts.length > 0 && (
              <ol className="space-y-2 text-[14px]">
                {attempts.map((a, i) => (
                  <li key={a.key} className="rounded-[10px] bg-[rgb(246,246,246)] px-3 py-2">
                    <div className="flex items-center justify-between gap-2">
                      <span>
                        {i + 1}. {a.label} · {["", "easy", "medium", "hard"][a.difficulty]} · {a.correct ? (a.hintLevel === "none" ? "on my own" : a.hintLevel === "hint" ? "with a hint" : "after the solution") : "not yet"}
                      </span>
                      <button type="button" className="px-1 text-[rgba(26,26,26,0.5)] hover:text-[#1a1a1a]" onClick={() => setAttempts((xs) => xs.filter((x) => x.key !== a.key))} aria-label="Remove this attempt">
                        ×
                      </button>
                    </div>
                    {!a.correct && (
                      <input
                        className={cn(field, "mt-2 h-9")}
                        placeholder="What tripped you up? (optional, saved to your mistake journal)"
                        value={a.mistake?.description ?? ""}
                        onChange={(e) => setAttempts((xs) => xs.map((x) => (x.key === a.key ? { ...x, mistake: { category: "other", description: e.target.value } } : x)))}
                      />
                    )}
                  </li>
                ))}
              </ol>
            )}
          </>
        )}
      </section>

      {phase === "wrap" && (
        <section className={cn(card, "space-y-5")} aria-labelledby="wrap-h">
          <h2 id="wrap-h" className="text-[18px] font-medium tracking-[-0.02em]">
            Wrap up
          </h2>
          {topicId && (
            <>
              <fieldset>
                <legend className="mb-2 text-[13px] text-[rgba(26,26,26,0.6)]">How confident do you feel about {topicName(topicId)}? Optional, and kept separate from mastery.</legend>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" aria-pressed={confidence === n} onClick={() => setConfidence(confidence === n ? null : n)} className={cn("h-10 w-10 rounded-full border text-[14px]", confidence === n ? "border-[#1a1a1a] bg-[#1a1a1a] text-white" : "border-[rgba(26,26,26,0.16)] bg-white")}>
                      {n}
                    </button>
                  ))}
                </div>
              </fieldset>
              <label className="block space-y-1.5">
                <span className="block text-[13px] text-[rgba(26,26,26,0.6)]">Where is this topic in the syllabus for you? (optional)</span>
                <select value={coverage} onChange={(e) => setCoverage(e.target.value as CoverageState | "")} className={cn(field, "max-w-sm")}>
                  <option value="">Let Notia update it from your evidence</option>
                  {COVERAGE_ORDER.map((c) => (
                    <option key={c} value={c}>
                      {COVERAGE_LABEL[c]}
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}
          <label className="block space-y-1.5">
            <span className="block text-[13px] text-[rgba(26,26,26,0.6)]">Notes for future you (optional)</span>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className={cn(field, "h-auto py-2")} />
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={finish} disabled={pending} className={primary}>
              {pending ? "Saving…" : "Save session"}
            </button>
            <button
              type="button"
              onClick={() => {
                resume();
                setPhase("running");
              }}
              disabled={pending}
              className={ghost}
            >
              Keep going
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

/** On the Focus start page: offers to go back to a session left in progress in this browser. */
export function ResumeBanner() {
  const [s, setS] = useState<Saved | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- read browser storage after mount
  useEffect(() => setS(read()), []);
  if (!s) return null;
  return (
    <div className="nx-card mb-4 flex flex-wrap items-center justify-between gap-3 px-5 py-4 md:px-6">
      <p className="text-[15px]">
        You have a focus session in progress: <span className="font-medium">{s.title}</span>.
      </p>
      <div className="flex gap-2">
        <Link href={s.url} className="inline-flex h-10 items-center rounded-[10px] bg-[#1a1a1a] px-4 text-[14px] text-white hover:opacity-90">
          Resume it
        </Link>
        <button
          type="button"
          onClick={() => {
            void abandonSessionAction(s.sessionId);
            clear();
            setS(null);
          }}
          className="inline-flex h-10 items-center rounded-[10px] border border-[rgba(26,26,26,0.16)] bg-white px-4 text-[14px] hover:bg-[rgb(246,246,246)]"
        >
          Discard it
        </button>
      </div>
    </div>
  );
}
