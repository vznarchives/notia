"use client";

import { useMemo, useState, useTransition } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { addPracticeExamAction, deletePracticeExamAction, updatePracticeExamAction } from "@/app/actions";
import { StatGrid } from "@/components/template";
import { cn } from "@/lib/utils";

interface Exam {
  id: string;
  courseId: string;
  course: string;
  name: string;
  takenOn: string;
  totalMarks: number;
  marks: number;
  pct: number | null;
  difficulty: number;
  durationMin: number | null;
  topicIds: string[];
  topics: string[];
  notes: string | null;
}

const field = "w-full rounded-[10px] border border-border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";
const DIFF = ["", "Easier", "Typical", "Harder"];

function ExamForm({ courses, topics, today, initial, onDone }: { courses: { id: string; code: string }[]; topics: { id: string; courseId: string; label: string }[]; today: string; initial?: Exam; onDone: () => void }) {
  const [pending, start] = useTransition();
  const [courseId, setCourseId] = useState(initial?.courseId ?? courses[0]?.id ?? "");
  const courseTopics = topics.filter((x) => x.courseId === courseId);
  return (
    <form
      className="grid gap-3 rounded-[20px] bg-card p-5 sm:grid-cols-3"
      action={(f) =>
        start(async () => {
          const r = initial ? await updatePracticeExamAction(initial.id, f) : await addPracticeExamAction(f);
          if (r.ok) {
            toast.success("Practice exam saved");
            onDone();
          } else toast.error(r.error);
        })
      }
    >
      <label className="space-y-1 text-sm sm:col-span-2">
        <span className="mono-label text-muted-foreground">Name</span>
        <input name="name" required defaultValue={initial?.name} placeholder="e.g. Fall 2024 midterm (past paper)" className={field} />
      </label>
      <label className="space-y-1 text-sm">
        <span className="mono-label text-muted-foreground">Course</span>
        <select name="courseId" value={courseId} onChange={(e) => setCourseId(e.target.value)} className={field}>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.code}
            </option>
          ))}
        </select>
      </label>
      <label className="space-y-1 text-sm">
        <span className="mono-label text-muted-foreground">Date taken</span>
        <input type="date" name="takenOn" required defaultValue={initial?.takenOn ?? today} max={today} className={field} />
      </label>
      <label className="space-y-1 text-sm">
        <span className="mono-label text-muted-foreground">Marks achieved</span>
        <input type="number" name="marks" required min={0} step="any" defaultValue={initial?.marks} className={field} />
      </label>
      <label className="space-y-1 text-sm">
        <span className="mono-label text-muted-foreground">Out of (total marks)</span>
        <input type="number" name="totalMarks" required min={0.01} step="any" defaultValue={initial?.totalMarks} className={field} />
      </label>
      <label className="space-y-1 text-sm">
        <span className="mono-label text-muted-foreground">Difficulty</span>
        <select name="difficulty" defaultValue={String(initial?.difficulty ?? 2)} className={field}>
          {[1, 2, 3].map((d) => (
            <option key={d} value={d}>
              {DIFF[d]}
            </option>
          ))}
        </select>
      </label>
      <label className="space-y-1 text-sm">
        <span className="mono-label text-muted-foreground">Duration (minutes)</span>
        <input type="number" name="durationMin" min={1} defaultValue={initial?.durationMin ?? ""} className={field} />
      </label>
      <label className="space-y-1 text-sm">
        <span className="mono-label text-muted-foreground">Notes</span>
        <input name="notes" defaultValue={initial?.notes ?? ""} className={field} />
      </label>
      <fieldset className="space-y-1 text-sm sm:col-span-3">
        <legend className="mono-label text-muted-foreground">Topics assessed</legend>
        {courseTopics.length ? (
          <div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto pt-1">
            {courseTopics.map((x) => (
              <label key={x.id} className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-[12px] has-[:checked]:border-primary has-[:checked]:bg-primary has-[:checked]:text-primary-foreground">
                <input type="checkbox" name="topicIds" value={x.id} defaultChecked={initial?.topicIds.includes(x.id)} className="sr-only" />
                {x.label}
              </label>
            ))}
          </div>
        ) : (
          <p className="text-[12px] text-muted-foreground">This course has no topics yet. Add them in My Courses.</p>
        )}
      </fieldset>
      <div className="flex gap-2 sm:col-span-3">
        <button disabled={pending} className="h-10 rounded-[10px] bg-primary px-4 text-sm text-primary-foreground disabled:opacity-60">
          {initial ? "Save changes" : "Log practice exam"}
        </button>
        <button type="button" onClick={onDone} className="h-10 rounded-[10px] px-4 text-sm text-muted-foreground hover:text-foreground">
          Cancel
        </button>
      </div>
    </form>
  );
}

/** Small trend line of percentages, oldest first. */
function Trend({ values }: { values: number[] }) {
  if (values.length < 2) return <p className="text-[12px] text-muted-foreground">Log two or more to see a trend.</p>;
  const w = 220,
    h = 56;
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * w},${h - (v / 100) * h}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-14 w-full" role="img" aria-label={`Scores over time: ${values.map((v) => `${v}%`).join(", ")}`}>
      <line x1="0" x2={w} y1={h / 2} y2={h / 2} className="stroke-foreground/10" strokeDasharray="3 3" />
      <polyline points={pts} fill="none" className="stroke-foreground" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

/** `only`: "form" = just the log form, open; "list" = just the filter and table (inside template accordion rows). */
export { Trend };

export function PracticeClient({ exams, courses, topics, today, only }: { exams: Exam[]; courses: { id: string; code: string }[]; topics: { id: string; courseId: string; label: string }[]; today: string; only?: "form" | "list" }) {
  const [adding, setAdding] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [editing, setEditing] = useState<string | null>(null);
  const [course, setCourse] = useState<string>("all");
  const [pending, start] = useTransition();
  const shown = exams.filter((e) => course === "all" || e.courseId === course);

  const perCourse = useMemo(
    () =>
      courses.map((c) => {
        const xs = exams.filter((e) => e.courseId === c.id && e.pct != null).sort((a, b) => a.takenOn.localeCompare(b.takenOn));
        const pcts = xs.map((e) => e.pct!) as number[];
        const last3 = pcts.slice(-3);
        return { ...c, n: xs.length, latest: pcts.at(-1) ?? null, avg3: last3.length ? Math.round((last3.reduce((s, v) => s + v, 0) / last3.length) * 10) / 10 : null, pcts };
      }),
    [courses, exams],
  );

  if (!courses.length) return <p className="rounded-[20px] border border-dashed border-foreground/15 p-6 text-sm text-muted-foreground">Add a course first, then you can log practice exams for it.</p>;
  if (only === "form") return <ExamForm key={formKey} courses={courses} topics={topics} today={today} onDone={() => setFormKey((k) => k + 1)} />;

  return (
    <div className="space-y-8">
      <div hidden={only === "list"} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {perCourse.map((c) => (
          <article key={c.id} className="overflow-hidden rounded-[20px] border border-border bg-card">
            <div className="flex items-center justify-between p-4">
              <span className="tag-pill">Practice only</span>
              <span className="font-mono text-[12px] text-muted-foreground">{c.n} logged</span>
            </div>
            <div className="space-y-2 px-5 pb-4">
              <p className="text-[26px] font-semibold tracking-[-0.04em]">{c.code}</p>
              <Trend values={c.pcts} />
            </div>
            <StatGrid
              items={[
                { value: c.latest == null ? "—" : `${c.latest}%`, label: "Latest practice score" },
                { value: c.avg3 == null ? "—" : `${c.avg3}%`, label: "Average of last 3" },
              ]}
            />
          </article>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2 text-sm" role="group" aria-label="Filter by course">
          {[{ id: "all", code: "All courses" }, ...courses].map((c) => (
            <button key={c.id} onClick={() => setCourse(c.id)} aria-pressed={course === c.id} className={cn("rounded-full border px-3.5 py-1.5", course === c.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:text-foreground")}>
              {c.code}
            </button>
          ))}
        </div>
        {!adding && only !== "list" && (
          <button onClick={() => setAdding(true)} className="inline-flex h-11 items-center gap-2.5 rounded-[12px] bg-primary py-1 pl-1 pr-4 text-sm text-primary-foreground">
            <span className="grid h-9 w-9 place-items-center rounded-[9px] bg-primary-foreground text-primary">
              <Plus className="h-4 w-4" />
            </span>
            Log a practice exam
          </button>
        )}
      </div>

      {adding && <ExamForm courses={courses} topics={topics} today={today} onDone={() => setAdding(false)} />}

      <div className="overflow-x-auto rounded-[20px] bg-card">
        <table className="w-full min-w-[640px] text-left text-sm">
          <caption className="sr-only">Practice exams</caption>
          <thead className="mono-label text-muted-foreground">
            <tr className="border-b border-border">
              <th className="px-5 py-3 font-normal">Exam</th>
              <th className="px-3 py-3 font-normal">Date</th>
              <th className="px-3 py-3 font-normal">Score</th>
              <th className="px-3 py-3 font-normal">Difficulty</th>
              <th className="px-3 py-3 font-normal">Time</th>
              <th className="px-5 py-3 font-normal">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {shown.map((e) =>
              editing === e.id ? (
                <tr key={e.id}>
                  <td colSpan={6} className="p-2">
                    <ExamForm courses={courses} topics={topics} today={today} initial={e} onDone={() => setEditing(null)} />
                  </td>
                </tr>
              ) : (
                <tr key={e.id} className="border-b border-border/60 align-top last:border-0">
                  <td className="px-5 py-3">
                    <span className="mono-label mr-2 text-muted-foreground">{e.course}</span>
                    {e.name}
                    {e.topics.length > 0 && <span className="mt-1 block text-[12px] text-muted-foreground">{e.topics.join(" · ")}</span>}
                    {e.notes && <span className="mt-1 block text-[12px] text-muted-foreground">{e.notes}</span>}
                  </td>
                  <td className="px-3 py-3 font-mono text-[13px]">{e.takenOn}</td>
                  <td className="px-3 py-3 font-mono text-[13px]">
                    {e.marks}/{e.totalMarks} <span className="text-muted-foreground">({e.pct}%)</span>
                  </td>
                  <td className="px-3 py-3">{DIFF[e.difficulty]}</td>
                  <td className="px-3 py-3 font-mono text-[13px]">{e.durationMin ? `${e.durationMin} min` : "—"}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-right text-[13px]">
                    <button onClick={() => setEditing(e.id)} className="text-muted-foreground hover:text-foreground">
                      Edit
                    </button>
                    <button
                      disabled={pending}
                      onClick={() => {
                        if (!window.confirm(`Delete "${e.name}"? This can't be undone.`)) return;
                        start(async () => {
                          const r = await deletePracticeExamAction(e.id);
                          if (r.ok) toast.success("Deleted");
                          else toast.error(r.error);
                        });
                      }}
                      className="ml-3 text-muted-foreground hover:text-foreground"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ),
            )}
            {!shown.length && (
              <tr>
                <td colSpan={6} className="px-5 py-6 text-muted-foreground">
                  No practice exams logged yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
