"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { Check, HelpCircle, Lightbulb, Pause, Play, Sparkles, Square, X } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MasteryBadge, CoverageBadge } from "@/components/badges";
import { PlantArt } from "@/components/plant-art";
import { abandonSessionAction, completeSessionAction, startSessionAction } from "@/app/actions";
import type { PlantArt as Art } from "@/domain/greenhouse";
import { COVERAGE_LABEL, COVERAGE_ORDER, type CoverageState } from "@/domain/mastery";
import { STAGES } from "@/domain/greenhouse";
import type { SessionSummary } from "@/server/study";
import { cn } from "@/lib/utils";

type Hint = "none" | "hint" | "solution";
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
  { mode: "15", label: "15 min", minutes: 15 },
  { mode: "25", label: "25 min", minutes: 25 },
  { mode: "45", label: "45 min", minutes: 45 },
] as const;

const OUTCOMES: { key: string; label: string; correct: boolean; hint: Hint; icon: typeof Check; cls: string }[] = [
  { key: "own", label: "Got it on my own", correct: true, hint: "none", icon: Check, cls: "bg-primary text-primary-foreground hover:opacity-90" },
  { key: "hint", label: "Needed a hint", correct: true, hint: "hint", icon: Lightbulb, cls: "bg-secondary text-secondary-foreground hover:bg-secondary/80" },
  { key: "sol", label: "Used the solution", correct: true, hint: "solution", icon: HelpCircle, cls: "bg-gold-soft text-foreground hover:bg-gold-soft/80" },
  { key: "miss", label: "Didn't get it yet", correct: false, hint: "none", icon: X, cls: "bg-accent text-accent-foreground hover:bg-accent/80" },
];

export function FocusMode(props: {
  task: { id: string; title: string; reason: string | null; durationMin: number; kind: string } | null;
  course: { id: string; code: string } | null;
  initialTopicId: string | null;
  topics: { id: string; title: string; code: string | null }[];
  questions: { id: string; topicId: string; prompt: string; difficulty: number }[];
  plant: { name: string; art: Art; stage: number; stageName: string } | null;
  fallbackTitle: string;
}) {
  const [phase, setPhase] = useState<"setup" | "running" | "wrap" | "done">("setup");
  const [mode, setMode] = useState<string>(props.task && [15, 25, 45].includes(props.task.durationMin) ? String(props.task.durationMin) : "25");
  const [custom, setCustom] = useState(props.task?.durationMin ?? 30);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0); // seconds actually focused
  const [paused, setPaused] = useState(false);
  const [topicId, setTopicId] = useState<string | null>(props.initialTopicId);
  const [attempts, setAttempts] = useState<LoggedAttempt[]>([]);
  const [questionId, setQuestionId] = useState<string>("");
  const [difficulty, setDifficulty] = useState<1 | 2 | 3>(2);
  const [confidence, setConfidence] = useState<number | null>(null);
  const [coverage, setCoverage] = useState<CoverageState | "">("");
  const [notes, setNotes] = useState("");
  const [summary, setSummary] = useState<SessionSummary | null>(null);
  const [pending, start] = useTransition();
  const keyRef = useRef(0);
  const router = useRouter();
  // Snapshot of the plant as it was before this session (props refresh after saving).
  const [plantBefore] = useState(props.plant);

  const planned = mode === "untimed" ? null : mode === "custom" ? custom : Number(mode);
  const remaining = planned != null ? planned * 60 - elapsed : null;
  const title = props.task?.title ?? props.fallbackTitle;
  const topicQuestions = useMemo(() => props.questions.filter((q) => q.topicId === topicId), [props.questions, topicId]);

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
    setAttempts((a) => [
      ...a,
      { key: keyRef.current++, questionId: q?.id ?? null, label: q?.prompt ?? "Problem", correct: o.correct, hintLevel: o.hint, difficulty, mistake: null },
    ]);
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

  /* ─────────────── Summary ─────────────── */
  if (phase === "done" && summary) {
    return (
      <div className="space-y-6 py-4">
        <header className="text-center">
          <p className="text-sm text-muted-foreground">Session saved</p>
          <h1 className="text-3xl">Nicely done.</h1>
        </header>
        <div className="grid gap-4 sm:grid-cols-2">
          <section className="rounded-[24px] bg-card p-6">
            <h2 className="mb-2 flex items-center gap-2 text-lg">
              <Sparkles className="h-4 w-4" /> +{summary.xpTotal} XP
            </h2>
            {summary.xp.length ? (
              <ul className="space-y-1 text-sm">
                {summary.xp.map((x, i) => (
                  <li key={i} className="flex justify-between gap-3">
                    <span className="text-muted-foreground">{x.reason}</span>
                    <span className="tabular">+{x.amount}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">No XP this time. Your attempts are still saved as evidence.</p>
            )}
            {summary.tokens.length > 0 && (
              <p className="mt-3 text-sm text-muted-foreground">
                Botanical tokens: {summary.tokens.map((t) => `+${t.amount} (${t.reason})`).join(" · ")}
              </p>
            )}
          </section>
          <section className="rounded-[24px] bg-card p-6 text-center">
            {plantBefore && summary.plant ? (
              <>
                <div className="flex items-end justify-center gap-2 text-forest">
                  <PlantArt art={plantBefore.art} stage={plantBefore.stage} id="before" size={80} title="Before" />
                  <span className="pb-10 text-muted-foreground">→</span>
                  <PlantArt
                    art={plantBefore.art}
                    stage={(STAGES as readonly string[]).indexOf(summary.plant.stageAfter)}
                    id="after"
                    size={110}
                    title="After"
                  />
                </div>
                <p className="font-semibold">{summary.plant.advanced ? `Your ${summary.plant.name} reached ${summary.plant.stageAfter}!` : `Your ${summary.plant.name} grew.`}</p>
                <ul className="mt-1 text-sm text-muted-foreground">
                  {summary.growth.map((g, i) => (
                    <li key={i}>
                      +{g.points} · {g.reason}
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">No milestone growth this time. Plants grow from study evidence, and from the care you give them.</p>
            )}
            {summary.care.length > 0 && (
              <div className="mt-3 rounded-xl bg-muted px-3 py-2 text-left text-sm">
                <p className="font-medium">Earned for the Conservatory</p>
                <ul className="text-muted-foreground">
                  {summary.care.map((c, i) => (
                    <li key={i}>
                      +{c.amount} {c.resource} · {c.reason}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </div>
        {summary.masteryAfter && (
          <section className="rounded-[24px] bg-card p-6">
            <h2 className="mb-2 text-lg">Evidence for this topic</h2>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted-foreground">Mastery</span>
              <MasteryBadge band={summary.masteryBefore.band} score={summary.masteryBefore.score} />
              <span>→</span>
              <MasteryBadge band={summary.masteryAfter.band} score={summary.masteryAfter.score} />
              {summary.coverageAfter && (
                <>
                  <span className="ml-3 text-muted-foreground">Coverage</span>
                  <CoverageBadge state={summary.coverageAfter} />
                </>
              )}
            </div>
            {summary.masteryAfter.notes.length > 0 && <p className="mt-2 text-sm text-muted-foreground">{summary.masteryAfter.notes.join(" ")}</p>}
            {summary.nextReviewOn && <p className="mt-1 text-sm text-muted-foreground">Next spaced review: {summary.nextReviewOn}</p>}
          </section>
        )}
        {summary.achievements.length > 0 && <p className="text-center text-sm">Achievement: {summary.achievements.join(", ")}</p>}
        <div className="flex justify-center gap-2">
          <Link href="/" className={buttonVariants({ size: "lg", className: "h-10 px-5" })}>
            Back to Today
          </Link>
          <Link href="/greenhouse" className={buttonVariants({ variant: "outline", size: "lg", className: "h-10 px-5" })}>
            {summary.care.length > 0 ? "Tend your plants" : "See the conservatory"}
          </Link>
        </div>
      </div>
    );
  }

  /* ─────────────── Setup / running / wrap ─────────────── */
  return (
    <div className="space-y-6 py-2">
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span className="mono-label">{`// ${props.course?.code ?? "Focus"} · one thing at a time`}</span>
        <button onClick={leave} className="underline-offset-4 hover:underline" disabled={pending}>
          {phase === "setup" ? "Back" : "Leave without saving"}
        </button>
      </div>

      <header className="space-y-2 text-center">
        <h1 className="text-[clamp(1.8rem,4vw,2.8rem)] font-medium tracking-[-0.045em]">{title}</h1>
        {props.task?.reason && <p className="text-sm text-muted-foreground">{props.task.reason}</p>}
      </header>

      {phase === "setup" && (
        <section className="space-y-5 rounded-[24px] bg-card p-6">
          <fieldset>
            <legend className="mb-2 text-sm font-medium">How long?</legend>
            <div className="flex flex-wrap gap-2">
              {[...PRESETS, { mode: "custom", label: "Custom", minutes: 0 }, { mode: "untimed", label: "Untimed", minutes: 0 }].map((p) => (
                <button
                  key={p.mode}
                  type="button"
                  onClick={() => setMode(p.mode)}
                  aria-pressed={mode === p.mode}
                  className={cn("rounded-full border px-4 py-2 text-sm", mode === p.mode ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted")}
                >
                  {p.label}
                </button>
              ))}
              {mode === "custom" && (
                <label className="flex items-center gap-2 text-sm">
                  <input type="number" min={5} max={180} value={custom} onChange={(e) => setCustom(Number(e.target.value))} className="h-9 w-20 rounded-lg border border-input bg-background px-2" />
                  minutes
                </label>
              )}
            </div>
          </fieldset>
          <TopicPicker topics={props.topics} topicId={topicId} setTopicId={setTopicId} />
          <Button size="lg" className="h-11 w-full text-base" onClick={begin} disabled={pending}>
            <Play className="h-4 w-4" /> Begin
          </Button>
        </section>
      )}

      {(phase === "running" || phase === "wrap") && (
        <section className="rounded-[28px] bg-card p-8 text-center">
          <p className="font-[family-name:var(--font-mono)] text-6xl font-light tracking-[-0.06em] sm:text-8xl" aria-live="off">
            {remaining != null ? (remaining >= 0 ? mmss(remaining) : `+${mmss(remaining)}`) : mmss(elapsed)}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {paused ? "Paused" : remaining != null ? (remaining >= 0 ? "remaining" : "over — no rush") : "focused so far"}
          </p>
          {phase === "running" && (
            <div className="mt-4 flex justify-center gap-2">
              <Button variant="outline" onClick={() => setPaused((p) => !p)}>
                {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />} {paused ? "Resume" : "Pause"}
              </Button>
              <Button onClick={() => { setPaused(true); setPhase("wrap"); }}>
                <Square className="h-4 w-4" /> I&apos;m done
              </Button>
            </div>
          )}
        </section>
      )}

      {(phase === "running" || phase === "wrap") && (
        <section className="space-y-4 rounded-[24px] bg-card p-6">
          <div>
            <h2 className="text-lg">Log what you try</h2>
            <p className="text-sm text-muted-foreground">Each problem you attempt is evidence. Mastery comes only from these, never from time spent.</p>
          </div>
          {!topicId ? (
            <TopicPicker topics={props.topics} topicId={topicId} setTopicId={setTopicId} />
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
                <label className="space-y-1 text-sm">
                  <span className="text-muted-foreground">Which problem? (optional)</span>
                  <select value={questionId} onChange={(e) => {
                    setQuestionId(e.target.value);
                    const q = topicQuestions.find((x) => x.id === e.target.value);
                    if (q) setDifficulty(q.difficulty as 1 | 2 | 3);
                  }} className="h-9 w-full rounded-lg border border-input bg-background px-2">
                    <option value="">A problem not in the list</option>
                    {topicQuestions.map((q) => (
                      <option key={q.id} value={q.id}>
                        {q.prompt}
                      </option>
                    ))}
                  </select>
                </label>
                <fieldset className="space-y-1 text-sm">
                  <legend className="text-muted-foreground">Difficulty</legend>
                  <div className="flex gap-1">
                    {([1, 2, 3] as const).map((d) => (
                      <button key={d} type="button" aria-pressed={difficulty === d} onClick={() => setDifficulty(d)} className={cn("h-9 rounded-lg border px-3", difficulty === d ? "border-forest bg-secondary" : "border-border")}>
                        {["", "Easy", "Medium", "Hard"][d]}
                      </button>
                    ))}
                  </div>
                </fieldset>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {OUTCOMES.map((o) => (
                  <button key={o.key} type="button" onClick={() => log(o)} className={cn("flex min-h-12 items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium", o.cls)}>
                    <o.icon className="h-4 w-4" /> {o.label}
                  </button>
                ))}
              </div>
              {attempts.length > 0 && (
                <ol className="space-y-2 text-sm">
                  {attempts.map((a, i) => (
                    <li key={a.key} className="rounded-lg bg-muted px-3 py-2">
                      <div className="flex items-center justify-between gap-2">
                        <span>
                          {i + 1}. {a.label} · {["", "easy", "medium", "hard"][a.difficulty]} ·{" "}
                          {a.correct ? (a.hintLevel === "none" ? "on my own" : a.hintLevel === "hint" ? "with a hint" : "after the solution") : "not yet"}
                        </span>
                        <button className="text-muted-foreground hover:text-foreground" onClick={() => setAttempts((xs) => xs.filter((x) => x.key !== a.key))} aria-label="Remove this attempt">
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                      {!a.correct && (
                        <input
                          className="mt-2 h-8 w-full rounded-md border border-input bg-background px-2 text-sm"
                          placeholder="What tripped you up? (optional, saved to your mistake notes)"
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
      )}

      {phase === "wrap" && (
        <section className="space-y-4 rounded-[24px] bg-card p-6">
          <h2 className="text-lg">Wrap up</h2>
          {topicId && (
            <>
              <fieldset>
                <legend className="mb-2 text-sm">How confident do you feel about this topic? (optional, kept separate from mastery)</legend>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" aria-pressed={confidence === n} onClick={() => setConfidence(confidence === n ? null : n)} className={cn("h-10 w-10 rounded-full border text-sm", confidence === n ? "border-mauve bg-mauve-soft" : "border-border")}>
                      {n}
                    </button>
                  ))}
                </div>
              </fieldset>
              <label className="block space-y-1 text-sm">
                <span>Where is this topic in the syllabus for you? (optional)</span>
                <select value={coverage} onChange={(e) => setCoverage(e.target.value as CoverageState | "")} className="h-9 w-full rounded-lg border border-input bg-background px-2 sm:w-72">
                  <option value="">Let NOTIA update it from your evidence</option>
                  {COVERAGE_ORDER.map((c) => (
                    <option key={c} value={c}>
                      {COVERAGE_LABEL[c]}
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}
          <label className="block space-y-1 text-sm">
            <span>Notes for future you (optional)</span>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} />
          </label>
          <p className="text-sm text-muted-foreground">
            {Math.round(elapsed / 60)} focused minute{Math.round(elapsed / 60) === 1 ? "" : "s"} · {attempts.length} problem{attempts.length === 1 ? "" : "s"} logged
          </p>
          <div className="flex flex-wrap gap-2">
            <Button size="lg" className="h-10 px-5" onClick={finish} disabled={pending}>
              {pending ? "Saving…" : "Save session"}
            </Button>
            <Button variant="outline" size="lg" className="h-10" onClick={() => { setPaused(false); setPhase("running"); }} disabled={pending}>
              Keep going
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}

function TopicPicker({ topics, topicId, setTopicId }: { topics: { id: string; title: string; code: string | null }[]; topicId: string | null; setTopicId: (v: string | null) => void }) {
  if (!topics.length) return null;
  return (
    <label className="block space-y-1 text-sm">
      <span className="font-medium">Topic you&apos;re working on</span>
      <select value={topicId ?? ""} onChange={(e) => setTopicId(e.target.value || null)} className="h-9 w-full rounded-lg border border-input bg-background px-2">
        <option value="">No specific topic</option>
        {topics.map((t) => (
          <option key={t.id} value={t.id}>
            {t.code ? `${t.code} ` : ""}
            {t.title}
          </option>
        ))}
      </select>
    </label>
  );
}
