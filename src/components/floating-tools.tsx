"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { Bot, Calculator, CloudRain, NotebookPen, Pause, Play, Plus, RotateCcw, Timer, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { deleteNoteAction, loadNotesAction, saveNoteAction } from "@/app/actions";
import { usePrefs } from "@/components/prefs-provider";
import { CalcError, evaluate, formatNumber, type AngleMode, CONSTANTS } from "@/domain/calc";
import { chime, startRain, stopRain } from "@/lib/sound";
import { cn } from "@/lib/utils";

type Tool = "calc" | "notes" | "timer" | "ai";

/**
 * Global floating action menu (bottom-right). Lives in the app layout, so its
 * state — calculator expression, running timer, note drafts — survives page
 * navigation and Immersive/Calm switches.
 */
/** Floating quick tools. `docked` leaves room for the phone navigation dock on the older app pages. */
export function FloatingTools({ docked = true }: { docked?: boolean }) {
  const { prefs } = usePrefs();
  const [open, setOpen] = useState(false);
  const [tool, setTool] = useState<Tool | null>(null);
  const [raining, setRaining] = useState(false);

  /* ── Focus timer (kept here so it keeps running while panels are closed) ── */
  const [timerLen, setTimerLen] = useState(25 * 60);
  const [remaining, setRemaining] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const endAt = useRef<number | null>(null);
  const soundOn = prefs.soundEffects && !prefs.focusOverride;
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const left = Math.max(0, Math.round(((endAt.current ?? 0) - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) {
        setRunning(false);
        toast.info("Timer finished. Take a breath.");
        if (soundOn) chime("done");
      }
    }, 500);
    return () => clearInterval(id);
  }, [running, soundOn]);
  const timerStart = () => {
    endAt.current = Date.now() + remaining * 1000;
    setRunning(true);
  };
  const timerReset = (len = timerLen) => {
    setRunning(false);
    setTimerLen(len);
    setRemaining(len);
  };

  // Ambient rain only ever starts from a click, and stops under Focus Override / when disallowed.
  const rainOn = raining && prefs.mode === "immersive" && prefs.ambientSound && !prefs.focusOverride;
  useEffect(() => {
    if (rainOn) startRain();
    else stopRain();
  }, [rainOn]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setTool(null);
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const items: { key: Tool; label: string; icon: typeof Bot }[] = [
    { key: "calc", label: "Scientific calculator", icon: Calculator },
    { key: "notes", label: "Quick notes", icon: NotebookPen },
    { key: "timer", label: "Focus timer", icon: Timer },
    { key: "ai", label: "AI study assistant", icon: Bot },
  ];

  return (
    <div className={cn("pointer-events-none fixed right-4 z-50 flex flex-col items-end gap-2.5 md:right-6", docked ? "bottom-[5.25rem] md:bottom-6" : "bottom-5 md:bottom-6")}>
      {tool && (
        <section
          role="dialog"
          aria-label={items.find((i) => i.key === tool)?.label}
          className="lg-glass lg-panel pointer-events-auto flex max-h-[min(34rem,calc(100dvh-8rem))] w-[min(22.5rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-[20px] text-card-foreground"
        >
          <header className="flex items-center justify-between border-b border-border px-4 py-2.5">
            <h2 className="text-sm font-semibold">{items.find((i) => i.key === tool)?.label}</h2>
            <button onClick={() => setTool(null)} className="rounded-md p-1 text-muted-foreground hover:bg-muted" aria-label="Minimise (your work is kept)">
              <X className="h-4 w-4" />
            </button>
          </header>
          {/* Panels stay mounted so their state is preserved while minimised. */}
          <div className={cn("overflow-y-auto", tool !== "calc" && "hidden")}>
            <CalculatorPanel active={tool === "calc"} />
          </div>
          <div className={cn("overflow-y-auto", tool !== "notes" && "hidden")}>
            <NotesPanel active={tool === "notes"} />
          </div>
          {tool === "timer" && (
            <div className="space-y-4 p-4 text-center">
              <p className="tabular font-[family-name:var(--font-sans)] text-5xl" aria-live="off">
                {mmss(remaining)}
              </p>
              <div className="flex flex-wrap justify-center gap-1.5">
                {[5, 15, 25, 45].map((m) => (
                  <button key={m} onClick={() => timerReset(m * 60)} aria-pressed={timerLen === m * 60} className={cn("rounded-full border px-3 py-1.5 text-sm", timerLen === m * 60 ? "border-primary bg-secondary" : "border-border hover:bg-muted")}>
                    {m} min
                  </button>
                ))}
              </div>
              <div className="flex justify-center gap-2">
                <button onClick={() => (running ? setRunning(false) : timerStart())} disabled={remaining === 0} className="flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground disabled:opacity-50">
                  {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />} {running ? "Pause" : "Start"}
                </button>
                <button onClick={() => timerReset()} className="flex h-11 items-center gap-2 rounded-full border border-border px-4 text-sm">
                  <RotateCcw className="h-4 w-4" /> Reset
                </button>
              </div>
              <p className="text-xs text-muted-foreground">
                A simple timer that keeps running as you move around. To log problems and grow a plant, start a mission from{" "}
                <Link href="/" className="underline" onClick={() => setTool(null)}>
                  Today
                </Link>
                .
              </p>
            </div>
          )}
          {tool === "ai" && (
            <div className="space-y-3 p-4 text-sm">
              <p>The AI study assistant isn&apos;t connected yet.</p>
              <p className="text-muted-foreground">
                It will explain concepts, give hints without spoiling answers and write practice questions, all clearly labelled as AI-generated. It needs an
                API key on the server (Phase 2). Nothing here pretends to be the assistant in the meantime.
              </p>
            </div>
          )}
        </section>
      )}

      {/* Liquid-glass speed dial: always mounted so items can ease in; hidden from assistive tech while closed */}
      <div className="pointer-events-none flex flex-col items-end gap-2.5" aria-hidden={!(open && !tool)}>
        {prefs.mode === "immersive" && prefs.ambientSound && !prefs.focusOverride && (
          <button
            onClick={() => setRaining(!rainOn)}
            aria-pressed={rainOn}
            tabIndex={open && !tool ? 0 : -1}
            data-open={open && !tool}
            className="lg-fab-item lg-glass pointer-events-auto flex h-11 items-center gap-2 rounded-full px-4 text-[13px]"
          >
            <CloudRain className="h-4 w-4" /> {rainOn ? "Stop rain" : "Play rain"}
          </button>
        )}
        {items.map((it, i) => (
          <button
            key={it.key}
            onClick={() => setTool(it.key)}
            tabIndex={open && !tool ? 0 : -1}
            data-open={open && !tool}
            style={{ transitionDelay: open && !tool ? `${(items.length - 1 - i) * 35}ms` : "0ms" }}
            className="lg-fab-item group pointer-events-auto flex items-center gap-2.5"
          >
            <span className="lg-glass rounded-full px-3 py-1.5 text-[12.5px] font-medium tracking-[-0.01em]">
              {it.label}
              {it.key === "timer" && running && <span className="tabular ml-1.5 opacity-60">{mmss(remaining)}</span>}
            </span>
            <span className="lg-glass grid h-11 w-11 place-items-center rounded-full transition-transform group-hover:scale-105">
              <it.icon className="h-[18px] w-[18px]" strokeWidth={1.7} />
            </span>
          </button>
        ))}
      </div>

      <button
        onClick={() => {
          if (tool) setTool(null);
          else setOpen((o) => !o);
        }}
        aria-expanded={open || !!tool}
        aria-label={open || tool ? "Close tools" : "Open tools: calculator, notes, timer, assistant"}
        className="lg-glass pointer-events-auto relative grid h-12 w-12 place-items-center rounded-full"
      >
        <Plus className="lg-fab-icon h-5 w-5" strokeWidth={1.8} style={{ transform: open || tool ? "rotate(45deg)" : "none" }} />
        {running && !tool && (
          <span className="tabular absolute -top-2 right-0 rounded-full bg-[rgb(31,31,31)] px-1.5 py-0.5 text-[10px] font-semibold text-white">{mmss(remaining)}</span>
        )}
      </button>
    </div>
  );
}

/* ─────────────────────────── Calculator ─────────────────────────── */

const KEYS: { label: string; ins?: string; act?: "eq" | "clear" | "back" | "mc" | "mr" | "m+" | "m-"; wide?: boolean; kind?: "fn" | "op" | "num" | "eq" }[] = [
  { label: "sin", ins: "sin(", kind: "fn" }, { label: "cos", ins: "cos(", kind: "fn" }, { label: "tan", ins: "tan(", kind: "fn" }, { label: "ln", ins: "ln(", kind: "fn" }, { label: "log", ins: "log(", kind: "fn" },
  { label: "sin⁻¹", ins: "asin(", kind: "fn" }, { label: "cos⁻¹", ins: "acos(", kind: "fn" }, { label: "tan⁻¹", ins: "atan(", kind: "fn" }, { label: "eˣ", ins: "exp(", kind: "fn" }, { label: "√", ins: "sqrt(", kind: "fn" },
  { label: "xʸ", ins: "^", kind: "fn" }, { label: "x²", ins: "^2", kind: "fn" }, { label: "π", ins: "pi", kind: "fn" }, { label: "e", ins: "e", kind: "fn" }, { label: "×10ⁿ", ins: "e", kind: "fn" },
  { label: "g", ins: "g", kind: "fn" }, { label: "c", ins: "c", kind: "fn" }, { label: "G", ins: "gc", kind: "fn" }, { label: "Nₐ", ins: "na", kind: "fn" }, { label: "qₑ", ins: "qe", kind: "fn" },
  { label: "MC", act: "mc", kind: "fn" }, { label: "MR", act: "mr", kind: "fn" }, { label: "M+", act: "m+", kind: "fn" }, { label: "M−", act: "m-", kind: "fn" }, { label: "n!", ins: "!", kind: "fn" },
  { label: "7", ins: "7" }, { label: "8", ins: "8" }, { label: "9", ins: "9" }, { label: "⌫", act: "back", kind: "op" }, { label: "C", act: "clear", kind: "op" },
  { label: "4", ins: "4" }, { label: "5", ins: "5" }, { label: "6", ins: "6" }, { label: "×", ins: "×", kind: "op" }, { label: "÷", ins: "÷", kind: "op" },
  { label: "1", ins: "1" }, { label: "2", ins: "2" }, { label: "3", ins: "3" }, { label: "+", ins: "+", kind: "op" }, { label: "−", ins: "−", kind: "op" },
  { label: "0", ins: "0" }, { label: ".", ins: "." }, { label: "(", ins: "(", kind: "op" }, { label: ")", ins: ")", kind: "op" }, { label: "Ans", ins: "Ans", kind: "op" },
];

function CalculatorPanel({ active }: { active: boolean }) {
  const [expr, setExpr] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [angle, setAngle] = useState<AngleMode>("DEG");
  const [sci, setSci] = useState(false);
  const [ans, setAns] = useState<number | undefined>();
  const [memory, setMemory] = useState(0);
  const [history, setHistory] = useState<{ expr: string; value: number }[]>([]);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (active) input.current?.focus();
  }, [active]);

  const compute = useCallback(
    (src = expr) => {
      try {
        const v = evaluate(src, { angle, ans });
        setResult(formatNumber(v, sci));
        setError(null);
        setAns(v);
        setHistory((h) => [{ expr: src, value: v }, ...h].slice(0, 12));
        return v;
      } catch (e) {
        setResult(null);
        setError(e instanceof CalcError ? e.message : "That couldn't be calculated");
        return null;
      }
    },
    [expr, angle, ans, sci],
  );

  const press = (k: (typeof KEYS)[number]) => {
    setError(null);
    if (k.ins != null) setExpr((e) => e + k.ins);
    else if (k.act === "clear") {
      setExpr("");
      setResult(null);
    } else if (k.act === "back") setExpr((e) => e.slice(0, -1));
    else if (k.act === "mc") setMemory(0);
    else if (k.act === "mr") setExpr((e) => e + formatNumber(memory).replace("×10^", "e"));
    else if (k.act === "m+" || k.act === "m-") {
      const v = expr.trim() ? compute() : (ans ?? null);
      if (v != null) setMemory((m) => (k.act === "m+" ? m + v : m - v));
    }
    input.current?.focus();
  };

  return (
    <div className="space-y-3 p-3">
      <div className="rounded-2xl border border-border bg-background/60 p-3">
        <input
          ref={input}
          value={expr}
          onChange={(e) => {
            setExpr(e.target.value);
            setError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              compute();
            }
          }}
          placeholder="e.g. 2 sin(30) + √16"
          aria-label="Expression"
          inputMode="text"
          autoComplete="off"
          spellCheck={false}
          className="tabular w-full bg-transparent text-lg outline-none placeholder:text-muted-foreground/60"
        />
        <div className="mt-1 min-h-7 text-right" aria-live="polite">
          {error ? <span className="text-sm text-destructive">{error}</span> : result != null ? <span className="tabular text-2xl font-semibold">= {result}</span> : <span className="text-sm text-muted-foreground">Enter to calculate</span>}
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 text-xs">
        <div className="flex gap-1" role="group" aria-label="Angle unit">
          {(["DEG", "RAD"] as const).map((a) => (
            <button key={a} onClick={() => setAngle(a)} aria-pressed={angle === a} className={cn("rounded-full border px-2.5 py-1", angle === a ? "border-primary bg-secondary font-semibold" : "border-border")}>
              {a}
            </button>
          ))}
          <button onClick={() => setSci((s) => !s)} aria-pressed={sci} className={cn("rounded-full border px-2.5 py-1", sci ? "border-primary bg-secondary font-semibold" : "border-border")} title="Show answers in scientific notation">
            SCI
          </button>
        </div>
        <span className="tabular text-muted-foreground">{memory !== 0 ? `M = ${formatNumber(memory)}` : "Memory empty"}</span>
      </div>
      <div className="grid grid-cols-5 gap-1.5">
        {KEYS.map((k, i) => (
          <button
            key={i}
            onClick={() => press(k)}
            title={k.ins && CONSTANTS[k.ins] ? `${CONSTANTS[k.ins].label}: ${CONSTANTS[k.ins].value}` : undefined}
            className={cn(
              "h-11 rounded-xl border border-border text-sm font-medium active:translate-y-px",
              k.kind === "fn" ? "bg-muted text-foreground/90 text-[13px]" : k.kind === "op" ? "bg-secondary text-secondary-foreground" : "bg-background/70 text-base",
            )}
          >
            {k.label}
          </button>
        ))}
        <button onClick={() => compute()} className="col-span-5 h-12 rounded-xl bg-primary text-base font-semibold text-primary-foreground active:translate-y-px">
          =
        </button>
      </div>
      {history.length > 0 && (
        <details className="text-sm">
          <summary className="cursor-pointer text-xs text-muted-foreground">Answer history ({history.length})</summary>
          <ul className="mt-1 space-y-1">
            {history.map((h, i) => (
              <li key={i}>
                <button onClick={() => setExpr(h.expr)} className="tabular flex w-full justify-between gap-3 rounded-lg px-2 py-1 text-left hover:bg-muted" title="Reuse this expression">
                  <span className="truncate text-muted-foreground">{h.expr}</span>
                  <span>{formatNumber(h.value, sci)}</span>
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

/* ─────────────────────────── Quick notes ─────────────────────────── */

function NotesPanel({ active }: { active: boolean }) {
  const [notes, setNotes] = useState<{ id: string | null; body: string }[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [, start] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!active || notes) return;
    start(async () => {
      const r = await loadNotesAction();
      setNotes(r.ok && r.data?.length ? r.data.map((n) => ({ id: n.id, body: n.body })) : [{ id: null, body: "" }]);
    });
  }, [active, notes]);

  const save = (i: number, body: string, id: string | null) => {
    setStatus("saving");
    start(async () => {
      const r = await saveNoteAction(id, body);
      if (r.ok) {
        setNotes((ns) => ns && ns.map((n, j) => (j === i ? { ...n, id: r.data!.id } : n)));
        setStatus("saved");
      } else setStatus("error");
    });
  };
  const edit = (body: string) => {
    if (!notes) return;
    const id = notes[idx].id;
    setNotes(notes.map((n, j) => (j === idx ? { ...n, body } : n)));
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => save(idx, body, id), 700);
  };

  if (!notes) return <p className="p-4 text-sm text-muted-foreground">Opening your notes…</p>;
  const cur = notes[idx] ?? notes[0];
  return (
    <div className="space-y-2 p-3">
      <div className="flex items-center gap-1 overflow-x-auto">
        {notes.map((n, i) => (
          <button key={n.id ?? `new-${i}`} onClick={() => setIdx(i)} aria-pressed={i === idx} className={cn("max-w-28 shrink-0 truncate rounded-full border px-2.5 py-1 text-xs", i === idx ? "border-primary bg-secondary" : "border-border text-muted-foreground")}>
            {n.body.trim().split("\n")[0].slice(0, 18) || "New note"}
          </button>
        ))}
        <button
          onClick={() => {
            setNotes([...notes, { id: null, body: "" }]);
            setIdx(notes.length);
          }}
          className="shrink-0 rounded-full border border-dashed border-border p-1 text-muted-foreground"
          aria-label="New note"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
      <textarea
        value={cur.body}
        onChange={(e) => edit(e.target.value)}
        rows={9}
        placeholder="Jot something down. Saved automatically."
        aria-label="Note"
        className="w-full resize-none rounded-2xl border border-border bg-background/60 p-3 text-sm outline-none focus:border-ring"
      />
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span aria-live="polite">{status === "saving" ? "Saving…" : status === "saved" ? "Saved" : status === "error" ? "Couldn't save. Your text is still here." : "Saved automatically"}</span>
        <button
          onClick={() => {
            if (!confirm("Delete this note?")) return;
            const id = cur.id;
            const rest = notes.filter((_, j) => j !== idx);
            setNotes(rest.length ? rest : [{ id: null, body: "" }]);
            setIdx(0);
            if (id) start(async () => void (await deleteNoteAction(id)));
          }}
          className="flex items-center gap-1 hover:text-foreground"
        >
          <Trash2 className="h-3.5 w-3.5" /> Delete
        </button>
      </div>
    </div>
  );
}
