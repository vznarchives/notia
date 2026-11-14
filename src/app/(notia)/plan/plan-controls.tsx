"use client";

import { useState, useTransition } from "react";
import { Plus, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addTaskAction, regeneratePlanAction } from "@/app/actions";

/** `only="add"`: just the add form, already open (inside a template accordion row). */
export function PlanControls({ today, courses, only }: { today: string; courses: { id: string; code: string }[]; only?: "add" }) {
  const [pending, start] = useTransition();
  const [openState, setOpen] = useState(false);
  const open = only === "add" || openState;
  const [title, setTitle] = useState("");
  const [day, setDay] = useState(today);
  const [dur, setDur] = useState(25);
  const [courseId, setCourseId] = useState("");

  return (
    <div className="w-full space-y-3 sm:w-auto">
      <div hidden={only === "add"} className="flex flex-wrap gap-2 sm:justify-end">
        <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="inline-flex h-12 items-center gap-3 rounded-2xl bg-primary py-1.5 pl-1.5 pr-5 text-[15px] text-primary-foreground">
          <span className="grid h-9 w-11 place-items-center rounded-xl bg-primary-foreground text-primary">
            <Plus className="h-4 w-4" />
          </span>
          Add a task
        </button>
        <Button
          variant="ghost"
          className="h-12 rounded-2xl px-4"
          disabled={pending}
          onClick={() =>
            start(async () => {
              const r = await regeneratePlanAction();
              if (r.ok) toast.success("Re-planned today (pinned and your own tasks kept)");
              else toast.error(r.error);
            })
          }
        >
          <RefreshCw className="h-4 w-4" /> Re-plan today
        </Button>
      </div>
      {open && (
        <form
          className={only === "add" ? "grid gap-3 sm:grid-cols-[2fr_1fr_1fr_1fr_auto] sm:items-end" : "grid gap-3 rounded-[24px] bg-card p-5 sm:w-[min(44rem,90vw)] sm:grid-cols-[2fr_1fr_1fr_1fr_auto] sm:items-end"}
          onSubmit={(e) => {
            e.preventDefault();
            start(async () => {
              const r = await addTaskAction({ title, day, durationMin: dur, courseId: courseId || null });
              if (r.ok) {
                toast.success("Added");
                setTitle("");
                setOpen(false);
              } else toast.error(r.error);
            });
          }}
        >
          <div className="space-y-1">
            <Label htmlFor="task-title">Task</Label>
            <Input id="task-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. WeBWorK 8, problems 1–4" required />
          </div>
          <div className="space-y-1">
            <Label htmlFor="task-course">Course</Label>
            <select id="task-course" value={courseId} onChange={(e) => setCourseId(e.target.value)} className="h-8 w-full rounded-lg border border-input bg-background px-2 text-sm">
              <option value="">None</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <Label htmlFor="task-day">Day</Label>
            <Input id="task-day" type="date" value={day} min={today} onChange={(e) => setDay(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="task-dur">Minutes</Label>
            <Input id="task-dur" type="number" min={5} max={240} value={dur} onChange={(e) => setDur(Number(e.target.value))} />
          </div>
          <Button type="submit" disabled={pending}>
            Add
          </Button>
        </form>
      )}
    </div>
  );
}
