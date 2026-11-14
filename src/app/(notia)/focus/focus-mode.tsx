"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { abandonSessionAction, completeSessionAction, startSessionAction } from "@/app/actions";
import { PlantArt } from "@/components/plant-art";
import { STAGES, type PlantArt as Art } from "@/domain/greenhouse";
import { BAND_LABEL, COVERAGE_LABEL, COVERAGE_ORDER, type CoverageState } from "@/domain/mastery";
import type { SessionSummary } from "@/server/study";
import { cn } from "@/lib/utils";
import { NotiaAccordion } from "@/notia/accordion";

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

const MORE = {
  heading: "Keep going",
  intro: "A focus session is where evidence comes from. These pages use it.",
  cta: { label: "Study Plan", href: "/plan" },
  items: [
    { href: "/progress", tag: "Progress", title: "Mastery comes from these attempts", text: "Correct answers on your own, spaced over time, are what move a topic to Secure.", where: "Learning Progress" },
    { href: "/archive", tag: "Review", title: "Missed ones come back kindly", text: "Anything you didn't get yet can go to the mistake journal for a spaced review.", where: "Mistake journal" },
    { href: "/greenhouse", tag: "Growth", title: "Your plant grows from evidence", text: "Not from time spent. It never wilts if you take a day off.", where: "Conservatory" },
  ],
};

const chip = (on: boolean) => cn("rounded-full border px-4 py-2 text-[14px]", on ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted");
const field = "h-10 w-full rounded-[10px] border border-input bg-background px-3 text-[14px] text-foreground";
const primaryBtn = "rounded-[10px] bg-primary px-4 py-2.5 text-[14px] text-primary-foreground disabled:opacity-60";
const ghostBtn = "rounded-[10px] border border-border px-4 py-2.5 text-[14px] hover:bg-muted disabled:opacity-60";

/**
 * One focus session, laid out in the template's FAQ accordion: the big heading is the clock, and each stage
 * of the session (set up, timer, attempts, wrap up, what changed) is a row that opens as you reach it.
 */
export function FocusMode(props: {
  task: { id: string; title: string; reason: string | null; durationMin: number; kind: string } | null;
  course: { id: string; code: string } | null;
  initialTopicId: string | null;
  topics: { id: string; title: string; code: string | null }[];
  questions: { id: string; topicId: string; prompt: string; difficulty: number }[];
  plant: { name: string; art: Art; stage: number; stageName: string } | null;
  fallbackTitle: string;
}) {
  const [phase, setPhase] = useState<Phase>("setup");
  const [mode, setMode] = useState<string>(props.task && [15, 25, 45].includes(props.task.durationMin) ? String(props.task.durationMin) : "25");
  const [custom, setCustom] = useState(props.task?.durationMin ?? 30);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0); // seconds actually focused
  const [paused, setPaused] = useState(false);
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
  const router = useRouter();
  const [plantBefore] = useState(props.plant);

  const planned = mode === "untimed" ? null : mode === "custom" ? custom : Number(mode);
  const remaining = planned != null ? planned * 60 - elapsed : null;
  const title = props.task?.title ?? props.fallbackTitle;
  const topicQuestions = useMemo(() => props.questions.filter((q) => q.topicId === topicId), [props.questions, topicId]);
  const topicName = (id: string | null) => {
    const x = props.topics.find((t) => t.id === id);
    return x ? `${x.code ? `${x.code} ` : ""}${x.title}` : "No specific topic";
  };

  useEffect(() => {
    if (phase !== "running" || paused) return;
    const id = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(id);
  }, [phase, paused]);

  useEffect(() => {
    if (remaining === 0 && phase === "running") toast("Time's up. Finish your thought, then wrap up when you're ready.");
  }, [remaining, phase]);

  const begin = () =>
    start(async () => {
      const r = await startSessionAction({ taskId: props.task?.id ?? null, topicId, courseId: props.course?.id ?? null, mode, plannedMinutes: planned });
      if (!r.ok) return void toast.error(r.error);
      setSessionId(r.data!.sessionId);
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
      setSummary(r.data!);
      setPhase("done");
    });

  const leave = () =>
    start(async () => {
      if (sessionId) await abandonSessionAction(sessionId);
      router.push("/");
    });

  const mmss = (s: number) => `${Math.floor(Math.abs(s) / 60)}:${String(Math.abs(s) % 60).padStart(2, "0")}`;
  const clock = remaining != null ? (remaining >= 0 ? mmss(remaining) : `+${mmss(remaining)}`) : mmss(elapsed);
  const clockLabel = paused ? "Paused" : remaining != null ? (remaining >= 0 ? "remaining" : "over time, no rush") : "focused so far";
  const minutes = Math.round(elapsed / 60);
  const logged = `${attempts.length} problem${attempts.length === 1 ? "" : "s"} logged`;

  const topicPicker = props.topics.length ? (
    <label className="block space-y-1.5">
      <span className="block text-[13px] text-muted-foreground">Topic you&apos;re working on</span>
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

  /* ─────────────── Rows for each stage ─────────────── */
  const setupRow = {
    q: `Set up · ${mode === "untimed" ? "untimed" : `${planned} min`} · ${topicName(topicId)}`,
    body: (
      <div className="notia-ui-dark space-y-5">
        <fieldset>
          <legend className="mb-2 text-[13px] text-muted-foreground">How long?</legend>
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
          <button type="button" onClick={begin} disabled={pending} className={primaryBtn}>
            {pending ? "Starting…" : "Begin"}
          </button>
          <button type="button" onClick={() => router.push("/")} className={ghostBtn}>
            Back
          </button>
        </div>
      </div>
    ),
  };

  const timerRow = {
    q: `Timer · ${clock} ${clockLabel.toLowerCase()}`,
    body: (
      <div className="notia-ui-dark space-y-4">
        <p className="font-mono text-[56px] font-light leading-none tracking-[-0.06em] sm:text-[80px]" aria-live="off">
          {clock}
        </p>
        <p className="text-[13px] text-muted-foreground">
          {clockLabel} · {minutes} focused minute{minutes === 1 ? "" : "s"} · {logged}
        </p>
        <div className="flex flex-wrap gap-2">
          {phase === "running" ? (
            <>
              <button type="button" onClick={() => setPaused((p) => !p)} className={ghostBtn}>
                {paused ? "Resume" : "Pause"}
              </button>
              <button type="button" onClick={() => { setPaused(true); setPhase("wrap"); }} className={primaryBtn}>
                I&apos;m done
              </button>
            </>
          ) : (
            <button type="button" onClick={() => { setPaused(false); setPhase("running"); }} className={ghostBtn} disabled={pending}>
              Keep going
            </button>
          )}
          <button type="button" onClick={leave} disabled={pending} className="px-2 text-[13px] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
            Leave without saving
          </button>
        </div>
      </div>
    ),
  };

  const attemptsRow = {
    q: `Log what you try · ${logged}`,
    body: (
      <div className="notia-ui-dark space-y-4">
        <p className="text-[13px] text-muted-foreground">Each problem you attempt is evidence. Mastery comes only from these, never from time spent.</p>
        {!topicId ? (
          topicPicker ?? <p className="text-[14px]">This course has no topics yet, so attempts can&apos;t be linked to one.</p>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
              <label className="space-y-1.5">
                <span className="block text-[13px] text-muted-foreground">Which problem? (optional)</span>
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
                <legend className="text-[13px] text-muted-foreground">Difficulty</legend>
                <div className="flex gap-1.5">
                  {([1, 2, 3] as const).map((d) => (
                    <button key={d} type="button" aria-pressed={difficulty === d} onClick={() => setDifficulty(d)} className={cn("h-10 rounded-[10px] border px-3 text-[14px]", difficulty === d ? "border-primary bg-primary text-primary-foreground" : "border-border")}>
                      {["", "Easy", "Medium", "Hard"][d]}
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {OUTCOMES.map((o, i) => (
                <button key={o.key} type="button" onClick={() => log(o)} className={cn("min-h-12 rounded-[12px] px-3 py-2 text-[14px]", i === 0 ? "bg-primary text-primary-foreground" : "border border-border bg-secondary hover:bg-muted")}>
                  {o.label}
                </button>
              ))}
            </div>
            {attempts.length > 0 && (
              <ol className="space-y-2 text-[14px]">
                {attempts.map((a, i) => (
                  <li key={a.key} className="rounded-[10px] bg-muted px-3 py-2">
                    <div className="flex items-center justify-between gap-2">
                      <span>
                        {i + 1}. {a.label} · {["", "easy", "medium", "hard"][a.difficulty]} · {a.correct ? (a.hintLevel === "none" ? "on my own" : a.hintLevel === "hint" ? "with a hint" : "after the solution") : "not yet"}
                      </span>
                      <button type="button" className="px-1 text-muted-foreground hover:text-foreground" onClick={() => setAttempts((xs) => xs.filter((x) => x.key !== a.key))} aria-label="Remove this attempt">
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
      </div>
    ),
  };

  const wrapRow = {
    q: "Wrap up · confidence, coverage and notes",
    body: (
      <div className="notia-ui-dark space-y-5">
        {topicId && (
          <>
            <fieldset>
              <legend className="mb-2 text-[13px] text-muted-foreground">How confident do you feel about this topic? Optional, and kept separate from mastery.</legend>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" aria-pressed={confidence === n} onClick={() => setConfidence(confidence === n ? null : n)} className={cn("h-10 w-10 rounded-full border text-[14px]", confidence === n ? "border-primary bg-primary text-primary-foreground" : "border-border")}>
                    {n}
                  </button>
                ))}
              </div>
            </fieldset>
            <label className="block space-y-1.5">
              <span className="block text-[13px] text-muted-foreground">Where is this topic in the syllabus for you? (optional)</span>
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
          <span className="block text-[13px] text-muted-foreground">Notes for future you (optional)</span>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className={cn(field, "h-auto py-2")} />
        </label>
        <p className="text-[13px] text-muted-foreground">
          {minutes} focused minute{minutes === 1 ? "" : "s"} · {logged}
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={finish} disabled={pending} className={primaryBtn}>
            {pending ? "Saving…" : "Save session"}
          </button>
          <button type="button" onClick={() => { setPaused(false); setPhase("running"); }} disabled={pending} className={ghostBtn}>
            Keep going
          </button>
        </div>
      </div>
    ),
  };

  const doneRows = summary
    ? [
        {
          q: summary.plant ? (summary.plant.advanced ? `Your ${summary.plant.name} reached ${summary.plant.stageAfter}` : `Your ${summary.plant.name} grew`) : "Plant growth · none this time",
          body: (
            <div className="notia-ui-dark space-y-3">
              {plantBefore && summary.plant ? (
                <>
                  <div className="flex items-end gap-3">
                    <PlantArt art={plantBefore.art} stage={plantBefore.stage} id="before" size={90} title="Before" />
                    <span className="pb-10 text-muted-foreground" aria-hidden>
                      →
                    </span>
                    <PlantArt art={plantBefore.art} stage={(STAGES as readonly string[]).indexOf(summary.plant.stageAfter)} id="after" size={120} title="After" />
                  </div>
                  <ul className="space-y-1 text-[14px]">
                    {summary.growth.map((g, i) => (
                      <li key={i}>
                        +{g.points} growth · {g.reason}
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="text-[14px] text-white/70">No milestone growth this time. Plants grow from evidence: problems solved on your own, mistakes corrected, topics tested. Nothing was lost.</p>
              )}
            </div>
          ),
        },
        {
          q: summary.masteryAfter ? `Evidence · ${BAND_LABEL[summary.masteryBefore.band]} → ${BAND_LABEL[summary.masteryAfter.band]}` : "Evidence · no topic this time",
          body: (
            <div className="notia-ui-dark space-y-2 text-[14px]">
              {summary.masteryAfter ? (
                <>
                  <p>
                    Demonstrated mastery: {BAND_LABEL[summary.masteryBefore.band]} → {BAND_LABEL[summary.masteryAfter.band]}
                    {summary.coverageAfter ? ` · Coverage: ${COVERAGE_LABEL[summary.coverageAfter]}` : ""}
                  </p>
                  {summary.masteryAfter.notes.length > 0 && <p className="text-white/65">{summary.masteryAfter.notes.join(" ")}</p>}
                  {summary.nextReviewOn && <p className="text-white/65">Next spaced review: {summary.nextReviewOn}</p>}
                  {summary.mistakesCorrected > 0 && <p className="text-white/65">Mistakes corrected with a new answer: {summary.mistakesCorrected}</p>}
                </>
              ) : (
                <p className="text-white/70">Attempts without a topic are saved, but only count toward mastery once they&apos;re linked to one.</p>
              )}
            </div>
          ),
        },
        {
          q: summary.achievements.length ? `Milestones reached · ${summary.achievements.join(", ")}` : "Milestones · none new this time",
          body: (
            <div className="notia-ui-dark text-[14px] text-white/70">
              <p>{summary.achievements.length ? "New milestones are listed in the Conservatory." : "Milestones register on their own when you reach them."}</p>
            </div>
          ),
        },
      ]
    : [];

  const rows = phase === "setup" ? [setupRow] : phase === "done" ? doneRows : phase === "wrap" ? [timerRow, attemptsRow, wrapRow] : [timerRow, attemptsRow];
  const initialOpen = phase === "setup" || phase === "done" ? 0 : phase === "wrap" ? 2 : 1;

  return (
    <NotiaAccordion
      key={phase}
      c={{
        eyebrow: `${props.course?.code ?? "FOCUS"} · ONE THING AT A TIME`,
        intro: phase === "setup" ? (props.task?.reason ?? "Choose how long and which topic, then begin. Nothing counts against you if you stop early.") : phase === "done" ? `Session saved: ${minutes} focused minute${minutes === 1 ? "" : "s"}, ${logged}.` : `${title} · ${clockLabel}`,
        title: phase === "setup" ? title : phase === "done" ? "Nicely done." : clock,
        cta: phase === "done" ? { label: "Back to Today", href: "/" } : { label: "Study Plan", href: "/plan" },
        initialOpen,
        rows,
        more: MORE,
      }}
    />
  );
}
