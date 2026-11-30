"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Check, ChevronDown, Pin, Plus, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { addTaskAction, rescheduleTaskAction, updateTaskAction } from "@/app/actions";
import { addDays, formatDay } from "@/domain/dates";
import { cn } from "@/lib/utils";
import { DueDate } from "@/components/due-date";

import type { PlanTask } from "@/server/plan-view";
import { TopicButton } from "../topic-panel";

export type { PlanTask };

const KIND: Record<string, string> = { learn: "Learn", practice: "Practice", review: "Review", deadline: "Deadline", exam_prep: "Exam prep", custom: "Your task" };
const field = "h-10 rounded-[10px] border border-[var(--input)] bg-white px-3 text-[14px] text-[#1a1a1a]";
const small = "inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[var(--border)] bg-white px-3 text-[13px] text-[#1a1a1a] hover:bg-[rgb(246,246,246)] disabled:opacity-50";

/** Today's tasks as one ordered list. Each row: start, mark done, or open it to move, pin or edit. */
/** `group`: show tasks under their course (Dashboard); numbers still give the overall priority order. `hideAdd`: no inline add row. */
export function TodayList({ tasks, today, courses, group = false, hideAdd = false, prominentDates = false, enhancedControls = false }: { tasks: PlanTask[]; today: string; courses: { id: string; code: string }[]; group?: boolean; hideAdd?: boolean; prominentDates?: boolean; enhancedControls?:boolean }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const open = tasks.filter((t) => t.status === "planned");
  const closed = tasks.filter((t) => t.status !== "planned");
  const [showClosed, setShowClosed] = useState(false);

  const patch = (id: string, p: Parameters<typeof updateTaskAction>[1], msg: string, undo?: Parameters<typeof updateTaskAction>[1]) =>
    start(async () => {
      const r = await updateTaskAction(id, p);
      if (!r.ok) return void toast.error(r.error);
      toast.success(msg, undo ? { action: { label: "Undo", onClick: () => void updateTaskAction(id, undo) } } : undefined);
    });
  const move = (id: string, day: string) =>
    start(async () => {
      const r = await rescheduleTaskAction(id, day);
      if (!r.ok) return void toast.error(r.error);
      toast.success(`Moved to ${formatDay(day, { weekday: "long", month: "short", day: "numeric" })}. No penalty.`);
      setOpenId(null);
    });

  return (
    <div className={cn("nx-card overflow-hidden", prominentDates && "notia-focus-tasks")}>
      <ol aria-label="Today's tasks, in order">
        {rowsOf(open, group).map(({ t, i, header }) => {
          if (header)
            return (
              <li key={`h-${header}`} className="border-b border-[var(--border)] bg-[rgb(250,250,250)] px-5 py-2 md:px-6">
                <span className="nx-mono text-[rgba(26,26,26,0.6)]">{header}</span>
              </li>
            );
          const expanded = openId === t.id;
          return (
            <li key={t.id} className="border-b border-[var(--border)] last:border-b-0">
              <div className={prominentDates ? "notia-focus-task" : "flex flex-wrap items-start gap-x-4 gap-y-3 px-5 py-4 md:flex-nowrap md:px-6"}>
                {!prominentDates && <span className="nx-mono w-6 shrink-0 pt-1 text-[rgba(26,26,26,0.45)]">{String(i + 1).padStart(2, "0")}</span>}
                <div className="notia-focus-task-copy min-w-0 flex-1">
                  <p className="text-[17px] font-medium leading-snug tracking-[-0.02em]">
                    {t.label}
                    {t.pinned && <Pin className="ml-1.5 inline h-3.5 w-3.5 align-[-1px] text-[rgba(26,26,26,0.5)]" aria-label="Pinned" />}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-[rgba(26,26,26,0.6)]">
                    {t.course && !group && <span className="tag-pill">{t.course}</span>}
                    <span>{KIND[t.kind] ?? t.kind}</span>
                    {t.topic && t.topicId && (
                      <TopicButton topicId={t.topicId} label={`Topic details: ${t.topic}`} className="underline decoration-[rgba(26,26,26,0.3)] underline-offset-2 hover:text-[#1a1a1a] hover:decoration-[#1a1a1a] max-md:-my-2 max-md:py-2">
                        · {t.label.includes(t.topic) ? "Topic details" : t.topic}
                      </TopicButton>
                    )}
                    <span>· {t.durationMin} min</span>
                    {t.carried && <span>· carried over, no penalty</span>}
                  </p>
                  {t.reason && !(prominentDates && t.deadline) && <p className="mt-1.5 text-[14px] leading-relaxed text-[rgba(26,26,26,0.72)]">{t.reason.split(" · ")[0]}</p>}
                </div>
                {prominentDates && t.deadline && <DueDate deadline={t.deadline} today={today} />}
                <div className={prominentDates ? "notia-focus-task-actions" : "flex w-full shrink-0 items-center gap-2 pl-10 md:w-auto md:pl-0"}>
                  <Link href={`/focus?task=${t.id}`} className="inline-flex h-9 items-center rounded-[10px] bg-[#1a1a1a] px-3.5 text-[13px] text-white hover:opacity-90">
                    Start
                  </Link>
                  <button type="button" className={small} disabled={pending} onClick={() => patch(t.id, { status: "done" }, "Marked done", { status: "planned" })} aria-label={`Mark “${t.title}” done`}>
                    <Check className="h-4 w-4" /> Done
                  </button>
                  {enhancedControls && <button type="button" className={small} disabled={pending} onClick={()=>move(t.id,addDays(today,1))}>Tomorrow</button>}
                  {enhancedControls && t.topicId && <Link href={`/ai-study?topic=${t.topicId}`} className={small}>Assess topic</Link>}
                  <button type="button" className={small} aria-expanded={expanded} aria-controls={`task-${t.id}`} onClick={() => setOpenId(expanded ? null : t.id)} aria-label={`More for “${t.title}”`}>
                    <ChevronDown className={cn("h-4 w-4 transition-transform", expanded && "rotate-180")} />{enhancedControls && "Move / edit"}
                  </button>
                </div>
              </div>
              {expanded && <TaskDetails id={`task-${t.id}`} t={t} today={today} pending={pending} move={move} patch={patch} />}
            </li>
          );
        })}
        {!open.length && (
          <li className="px-6 py-8 text-[15px] text-[rgba(26,26,26,0.65)]">
            Nothing left for today. {closed.length ? "Everything is done or set aside." : "Rest is part of studying too."}
          </li>
        )}
      </ol>
      {!hideAdd && <AddTask today={today} courses={courses} />}
      {closed.length > 0 && (
        <div className="border-t border-[var(--border)]">
          <button type="button" onClick={() => setShowClosed((s) => !s)} aria-expanded={showClosed} className="flex w-full items-center justify-between px-6 py-3.5 text-[14px] text-[rgba(26,26,26,0.65)] hover:bg-[rgb(250,250,250)]">
            Done or set aside today · {closed.length}
            <ChevronDown className={cn("h-4 w-4 transition-transform", showClosed && "rotate-180")} />
          </button>
          {showClosed && (
            <ul className="pb-2">
              {closed.map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-3 px-6 py-2 text-[14px]">
                  <span className={cn("text-[rgba(26,26,26,0.6)]", t.status === "done" && "line-through decoration-1")}>
                    {t.title}
                    {t.course ? ` · ${t.course}` : ""} · {t.status === "done" ? "done" : "set aside"}
                  </span>
                  <button type="button" className={small} disabled={pending} onClick={() => patch(t.id, { status: "planned" }, "Back on today's list")}>
                    <Undo2 className="h-4 w-4" /> Undo
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

/** Rows in priority order; grouped mode puts each course's tasks together (in order of each course's first task). */
function rowsOf(open: PlanTask[], group: boolean): { t: PlanTask; i: number; header?: undefined }[] | ({ t: PlanTask; i: number; header?: undefined } | { t: PlanTask; i: number; header: string })[] {
  const numbered = open.map((t, i) => ({ t, i }));
  if (!group) return numbered;
  const order: string[] = [];
  for (const x of numbered) if (!order.includes(x.t.course ?? "Other")) order.push(x.t.course ?? "Other");
  return order.flatMap((c) => [{ ...numbered.find((x) => (x.t.course ?? "Other") === c)!, header: c }, ...numbered.filter((x) => (x.t.course ?? "Other") === c)]);
}

function TaskDetails({
  id,
  t,
  today,
  pending,
  move,
  patch,
}: {
  id: string;
  t: PlanTask;
  today: string;
  pending: boolean;
  move: (id: string, day: string) => void;
  patch: (id: string, p: Parameters<typeof updateTaskAction>[1], msg: string, undo?: Parameters<typeof updateTaskAction>[1]) => void;
}) {
  const [date, setDate] = useState(addDays(today, 1));
  const [title, setTitle] = useState(t.title);
  const [mins, setMins] = useState(t.durationMin);
  const changed = title.trim() !== t.title || mins !== t.durationMin;
  return (
    <div id={id} className="grid gap-5 bg-[rgb(248,248,248)] px-5 py-4 md:grid-cols-2 md:px-6 md:pl-16">
      <div className="space-y-2">
        <p className="nx-mono text-[rgba(26,26,26,0.5)]">Move it</p>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={small} disabled={pending} onClick={() => move(t.id, addDays(today, 1))}>
            Tomorrow
          </button>
          <button type="button" className={small} disabled={pending} onClick={() => move(t.id, addDays(today, 2))}>
            In 2 days
          </button>
          <label className="sr-only" htmlFor={`${id}-date`}>
            Pick a day
          </label>
          <input id={`${id}-date`} type="date" value={date} min={today} onChange={(e) => setDate(e.target.value)} className={cn(field, "h-9")} />
          <button type="button" className={small} disabled={pending || !date} onClick={() => move(t.id, date)}>
            Move
          </button>
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          <button type="button" className={small} disabled={pending} onClick={() => patch(t.id, { pinned: !t.pinned }, t.pinned ? "Unpinned" : "Pinned. Re-planning won't move it.")}>
            <Pin className="h-4 w-4" /> {t.pinned ? "Unpin" : "Pin to today"}
          </button>
          <button type="button" className={small} disabled={pending} onClick={() => patch(t.id, { status: "skipped" }, "Set aside for today", { status: "planned" })}>
            Not today
          </button>
        </div>
        {t.reason && t.reason.includes(" · ") && (
          <div className="pt-1 text-[13px] text-[rgba(26,26,26,0.6)]">
            <p>Why it&apos;s planned:</p>
            <ul className="list-disc pl-5">
              {t.reason.split(" · ").map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        )}
        {t.mastery && <p className="pt-1 text-[13px] text-[rgba(26,26,26,0.6)]">Demonstrated mastery on this topic: {t.mastery}.</p>}
      </div>
      <form
        className="space-y-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (changed) patch(t.id, { title: title.trim() || t.title, durationMin: mins }, "Task updated");
        }}
      >
        <p className="nx-mono text-[rgba(26,26,26,0.5)]">Edit it</p>
        <div className="flex flex-wrap gap-2">
          <label className="sr-only" htmlFor={`${id}-title`}>
            Task
          </label>
          <input id={`${id}-title`} value={title} onChange={(e) => setTitle(e.target.value)} className={cn(field, "min-w-0 flex-1")} />
          <label className="flex items-center gap-2 text-[13px] text-[rgba(26,26,26,0.6)]">
            <input type="number" min={5} max={240} value={mins} onChange={(e) => setMins(Number(e.target.value))} className={cn(field, "w-20")} aria-label="Minutes" />
            min
          </label>
          <button type="submit" disabled={pending || !changed} className={small}>
            Save
          </button>
        </div>
      </form>
    </div>
  );
}

function AddTask({ today, courses }: { today: string; courses: { id: string; code: string }[] }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [day, setDay] = useState(today);
  const [dur, setDur] = useState(25);
  const [courseId, setCourseId] = useState("");
  const [pending, start] = useTransition();
  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className="flex w-full items-center gap-2 border-t border-[var(--border)] px-6 py-3.5 text-[14px] text-[rgba(26,26,26,0.65)] hover:bg-[rgb(250,250,250)]">
        <Plus className="h-4 w-4" /> Add a task
      </button>
    );
  return (
    <form
      className="grid gap-2 border-t border-[var(--border)] bg-[rgb(248,248,248)] px-5 py-4 md:grid-cols-[1fr_auto_auto_auto_auto] md:items-center md:px-6"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await addTaskAction({ title, day, durationMin: dur, courseId: courseId || null });
          if (!r.ok) return void toast.error(r.error);
          toast.success(day === today ? "Added to today" : `Added for ${formatDay(day, { weekday: "long", month: "short", day: "numeric" })}`);
          setTitle("");
          setOpen(false);
        });
      }}
    >
      <label className="sr-only" htmlFor="add-title">
        Task
      </label>
      <input id="add-title" autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. WeBWorK 8, problems 1–4" required className={field} />
      <label className="sr-only" htmlFor="add-course">
        Course
      </label>
      <select id="add-course" value={courseId} onChange={(e) => setCourseId(e.target.value)} className={field}>
        <option value="">No course</option>
        {courses.map((c) => (
          <option key={c.id} value={c.id}>
            {c.code}
          </option>
        ))}
      </select>
      <label className="sr-only" htmlFor="add-day">
        Day
      </label>
      <input id="add-day" type="date" value={day} min={today} onChange={(e) => setDay(e.target.value)} className={field} />
      <label className="flex items-center gap-2 text-[13px] text-[rgba(26,26,26,0.6)]">
        <input type="number" min={5} max={240} value={dur} onChange={(e) => setDur(Number(e.target.value))} className={cn(field, "w-20")} aria-label="Minutes" />
        min
      </label>
      <div className="flex gap-2">
        <button type="submit" disabled={pending} className="h-10 rounded-[10px] bg-[#1a1a1a] px-4 text-[14px] text-white disabled:opacity-60">
          Add
        </button>
        <button type="button" onClick={() => setOpen(false)} className="h-10 rounded-[10px] px-3 text-[14px] text-[rgba(26,26,26,0.6)] hover:text-[#1a1a1a]">
          Cancel
        </button>
      </div>
    </form>
  );
}
