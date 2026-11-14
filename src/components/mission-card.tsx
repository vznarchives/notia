"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { CalendarClock, Check, Pin, Play, Undo2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PlantArt } from "@/components/plant-art";
import { rescheduleTaskAction, updateTaskAction } from "@/app/actions";
import { addDays } from "@/domain/dates";
import type { PlantArt as Art } from "@/domain/greenhouse";
import { cn } from "@/lib/utils";

export interface Mission {
  id: string;
  title: string;
  reason: string | null;
  kind: string;
  durationMin: number;
  status: string;
  pinned: boolean;
  rescheduledCount: number;
  plannedFor: string;
  course: { code: string; color: string } | null;
  mastery: { band: string; score: number | null } | null;
  xpEstimate: number;
  plant: { id: string; name: string; art: Art; stage: number; stageName: string } | null;
}

/** `hideTitle`: inside a template accordion row, which already shows the task title. */
export function MissionCard({ m, today, index, compact = false, feature = false, hideTitle = false }: { m: Mission; today: string; index?: number; compact?: boolean; feature?: boolean; hideTitle?: boolean }) {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(addDays(today, 1));
  const [pending, start] = useTransition();
  const done = m.status === "done";
  const skipped = m.status === "skipped";

  const move = (day: string) =>
    start(async () => {
      const r = await rescheduleTaskAction(m.id, day);
      if (r.ok) {
        toast.success(day === today ? "Kept for today" : "Moved — no problem.");
        setOpen(false);
      } else toast.error(r.error);
    });
  const patch = (p: Parameters<typeof updateTaskAction>[1], msg: string) =>
    start(async () => {
      const r = await updateTaskAction(m.id, p);
      if (r.ok) toast.success(msg);
      else toast.error(r.error);
    });

  const ghost = feature ? "text-white/70 hover:bg-white/10 hover:text-white" : "text-muted-foreground hover:bg-muted hover:text-foreground";
  return (
    <article
      className={cn(
        "flex h-full flex-col rounded-[24px] p-5 sm:p-6",
        feature ? "bg-[#1a1a1a] text-white dark:bg-[#ededed] dark:text-[#111]" : "bg-card text-card-foreground",
        (done || skipped) && "opacity-60",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {index != null && <span className={cn("mono-label", feature ? "text-white/50 dark:text-black/50" : "text-muted-foreground")}>{String(index + 1).padStart(2, "0")}</span>}
          {m.course && <span className={cn("tag-pill", feature && "border-white/25 dark:border-black/25")}>{m.course.code}</span>}
          <span className={cn("tag-pill", feature && "border-white/25 dark:border-black/25")}>{m.kind.replace("_", " ")}</span>
          {m.pinned && <Pin className="h-3 w-3" aria-label="Pinned by you" />}
        </div>
        {m.plant && !compact && (
          <div className="-mr-2 -mt-3 hidden shrink-0 sm:block" aria-hidden>
            <PlantArt art={m.plant.art} stage={m.plant.stage} id={`m-${m.id}`} size={56} />
          </div>
        )}
      </div>

      <h3 hidden={hideTitle} className={cn("mt-4 text-xl font-medium leading-snug tracking-[-0.03em]", done && "line-through decoration-1")}>{m.title}</h3>
      {m.reason && <p className={cn("mt-2 text-sm font-light leading-relaxed", feature ? "text-white/70 dark:text-black/65" : "text-muted-foreground")}>{m.reason}</p>}
      {m.rescheduledCount > 0 && !done && <p className={cn("mt-1 text-xs", feature ? "text-white/50" : "text-muted-foreground")}>Carried over gently, no penalty.</p>}

      {!compact && (
        <dl className={cn("mt-5 grid grid-cols-3 gap-2 border-t pt-4", feature ? "border-white/15 dark:border-black/15" : "border-border")}>
          <div>
            <dt className={cn("text-[11px] font-light", feature ? "text-white/55 dark:text-black/55" : "text-muted-foreground")}>Time</dt>
            <dd className="font-[family-name:var(--font-mono)] text-sm">{m.durationMin} min</dd>
          </div>
          <div>
            <dt className={cn("text-[11px] font-light", feature ? "text-white/55 dark:text-black/55" : "text-muted-foreground")}>Mastery</dt>
            <dd className="font-[family-name:var(--font-mono)] text-sm">{m.mastery ? (m.mastery.score != null && m.mastery.band !== "not_enough_evidence" ? `${Math.round(m.mastery.score * 100)}%` : "No evidence") : "—"}</dd>
          </div>
          <div title="Estimate. Actual XP depends on the work you log.">
            <dt className={cn("text-[11px] font-light", feature ? "text-white/55 dark:text-black/55" : "text-muted-foreground")}>XP (est.)</dt>
            <dd className="font-[family-name:var(--font-mono)] text-sm">≈{m.xpEstimate}</dd>
          </div>
        </dl>
      )}
      {m.plant && !compact && <p className={cn("mt-3 text-xs font-light", feature ? "text-white/55 dark:text-black/55" : "text-muted-foreground")}>Grows your <i>{m.plant.name}</i></p>}

      <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-5">
        {!done && !skipped ? (
          <>
            <Link
              href={`/focus?task=${m.id}`}
              className={cn(
                "inline-flex h-11 items-center gap-2.5 rounded-2xl py-1.5 pl-1.5 pr-4 text-sm",
                feature ? "bg-white text-[#1a1a1a] dark:bg-[#1a1a1a] dark:text-white" : "bg-primary text-primary-foreground",
              )}
            >
              <span className={cn("grid h-8 w-9 place-items-center rounded-xl", feature ? "bg-[#1a1a1a] text-white dark:bg-white dark:text-black" : "bg-primary-foreground text-primary")}>
                <Play className="h-3.5 w-3.5" />
              </span>
              Start
            </Link>
            <button onClick={() => setOpen((o) => !o)} aria-expanded={open} disabled={pending} className={cn("inline-flex h-11 items-center gap-1.5 rounded-2xl px-3 text-sm", ghost)}>
              <CalendarClock className="h-4 w-4" /> Reschedule
            </button>
            <button onClick={() => patch({ status: "done" }, "Marked done")} disabled={pending} title="Mark done without a focus session" className={cn("inline-flex h-11 items-center gap-1.5 rounded-2xl px-3 text-sm", ghost)}>
              <Check className="h-4 w-4" /> Done
            </button>
            <button onClick={() => patch({ pinned: !m.pinned }, m.pinned ? "Unpinned" : "Pinned. The planner won't move it.")} disabled={pending} className={cn("inline-flex h-11 items-center gap-1.5 rounded-2xl px-3 text-sm", ghost)} aria-label={m.pinned ? "Unpin" : "Pin"}>
              <Pin className="h-4 w-4" />
            </button>
          </>
        ) : (
          <button onClick={() => patch({ status: "planned" }, "Back on the list")} disabled={pending} className={cn("inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-sm", ghost)}>
            <Undo2 className="h-4 w-4" /> Undo
          </button>
        )}
      </div>

      {open && (
        <div className={cn("mt-3 flex flex-wrap items-end gap-2 rounded-2xl p-3", feature ? "bg-white/10" : "bg-muted")}>
          <p className={cn("w-full text-xs", feature ? "text-white/70" : "text-muted-foreground")}>Moving a task is always fine. Nothing is lost.</p>
          <Button size="sm" variant="secondary" onClick={() => move(addDays(today, 1))} disabled={pending}>
            Tomorrow
          </Button>
          <Button size="sm" variant="secondary" onClick={() => move(addDays(today, 2))} disabled={pending}>
            In 2 days
          </Button>
          <label className="flex items-center gap-2 text-sm">
            <span className="sr-only">Pick a date</span>
            <input type="date" value={date} min={today} onChange={(e) => setDate(e.target.value)} className="h-7 rounded-md border border-input bg-background px-2 text-sm text-foreground" />
          </label>
          <Button size="sm" onClick={() => move(date)} disabled={pending || !date}>
            Move
          </Button>
          <Button size="sm" variant="ghost" onClick={() => patch({ status: "skipped" }, "Let go for now")} disabled={pending}>
            <X className="h-4 w-4" /> Not today
          </Button>
        </div>
      )}
    </article>
  );
}
