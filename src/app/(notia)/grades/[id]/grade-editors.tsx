"use client";

import { useState, useTransition } from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/badges";
import {
  addAssessmentAction,
  addComponentAction,
  addSchemeAction,
  clearResultAction,
  confirmResultAction,
  deleteAssessmentAction,
  deleteComponentAction,
  deleteSchemeAction,
  saveResultAction,
  setTargetAction,
  updateAssessmentAction,
  updateComponentAction,
} from "@/app/actions";
import { pct } from "@/lib/format";
import { cn } from "@/lib/utils";

type R = { ok: boolean; error?: string };
function useAct() {
  const [pending, start] = useTransition();
  const act = (fn: () => Promise<R>, msg?: string) =>
    start(async () => {
      const r = await fn();
      if (!r.ok) toast.error(r.error ?? "Something went wrong");
      else if (msg) toast.success(msg);
    });
  return { pending, act };
}

export function TargetControl({ courseId, target, scale }: { courseId: string; target: number; scale: { letter: string; min: number }[] }) {
  const { pending, act } = useAct();
  const [v, setV] = useState(String(target));
  return (
    <div className="flex flex-wrap items-center gap-2">
      <form
        className="flex items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          act(() => setTargetAction(courseId, Number(v)), "Target saved");
        }}
      >
        <label className="text-sm" htmlFor="target">
          Target %
        </label>
        <Input id="target" type="number" min={1} max={100} step="0.1" value={v} onChange={(e) => setV(e.target.value)} className="w-24" />
        <Button size="sm" type="submit" disabled={pending}>
          Set
        </Button>
      </form>
      <div className="flex flex-wrap gap-1">
        {scale
          .filter((s) => ["A+", "A", "A-", "B+", "B"].includes(s.letter))
          .map((s) => (
            <button
              key={s.letter}
              className={cn("rounded-full border px-2.5 py-1 text-xs", Number(v) === s.min ? "border-forest bg-secondary" : "border-border hover:bg-muted")}
              onClick={() => {
                setV(String(s.min));
                act(() => setTargetAction(courseId, s.min), `Target: ${s.letter} (${s.min}%)`);
              }}
              disabled={pending}
            >
              {s.letter} {s.min}
            </button>
          ))}
      </div>
    </div>
  );
}

interface Comp {
  id: string;
  categoryKey: string;
  name: string;
  weight: number;
  expectedCount: number | null;
  dropLowest: number;
  isBonus: boolean;
  minRequiredPct: number | null;
  sourceRef: string | null;
  toDatePct: number | null;
  graded: number;
  slots: number;
}

export function SchemeEditor({
  courseId,
  scheme,
  components,
  target,
}: {
  courseId: string;
  scheme: {
    id: string;
    name: string;
    eligibility: string;
    eligibilityNote: string | null;
    weightWarning: string | null;
    secured: number;
    projected: number | null;
    needed: { kind: string; pct?: number; best?: number };
    sourceRef: string | null;
  };
  components: Comp[];
  target: number;
}) {
  const { pending, act } = useAct();
  const [adding, setAdding] = useState(false);
  return (
    <article className={cn("space-y-3 rounded-[24px] bg-card p-5", scheme.eligibility === "ineligible" && "opacity-70")}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold">{scheme.name}</h3>
          {scheme.sourceRef && (
            <p className="source-ref text-[11px] text-muted-foreground" title={scheme.sourceRef} tabIndex={0}>
              Source: {scheme.sourceRef}
            </p>
          )}
        </div>
        <span className={cn("rounded-full px-2 py-0.5 text-[11px]", scheme.eligibility === "eligible" ? "bg-sage-soft text-forest" : scheme.eligibility === "pending" ? "bg-gold-soft" : "bg-muted text-muted-foreground")}>
          {scheme.eligibility === "eligible" ? "Applies" : scheme.eligibility === "pending" ? "Eligibility pending" : "Not eligible"}
        </span>
      </div>
      {scheme.eligibilityNote && <p className="text-xs text-muted-foreground">{scheme.eligibilityNote}</p>}
      {scheme.weightWarning && <p className="rounded-md bg-gold-soft px-2 py-1 text-xs">{scheme.weightWarning}</p>}
      <p className="text-xs text-muted-foreground">
        Secured {pct(scheme.secured)} · projected {scheme.projected == null ? "—" : pct(scheme.projected)} (forecast) · for {target}%:{" "}
        {scheme.needed.kind === "secured" ? "secured" : scheme.needed.kind === "needed" ? `${scheme.needed.pct}% avg on the rest` : "out of reach"}
      </p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-sm">
          <thead className="text-left text-xs text-muted-foreground">
            <tr>
              <th className="py-1 font-normal">Component</th>
              <th className="py-1 font-normal">Weight %</th>
              <th className="py-1 font-normal">Items</th>
              <th className="py-1 font-normal">Drop lowest</th>
              <th className="py-1 font-normal">Min % to pass</th>
              <th className="py-1 font-normal">Bonus</th>
              <th className="py-1 font-normal">So far</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {components.map((c) => (
              <ComponentRow key={c.id} c={c} act={act} pending={pending} />
            ))}
          </tbody>
        </table>
      </div>
      {adding ? (
        <form
          className="grid grid-cols-2 gap-2 rounded-lg border border-dashed p-2 sm:grid-cols-4"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            act(() => addComponentAction(scheme.id, f), "Component added");
            setAdding(false);
          }}
        >
          <Input name="name" placeholder="Name (e.g. Labs)" required className="col-span-2" />
          <Input name="categoryKey" placeholder="Category key (shared across schemes)" className="col-span-2" />
          <Input name="weight" type="number" step="0.1" min={0} max={100} placeholder="Weight %" required />
          <Input name="expectedCount" type="number" min={0} placeholder="# items" />
          <Input name="dropLowest" type="number" min={0} placeholder="Drop lowest" />
          <Input name="minRequiredPct" type="number" min={0} max={100} placeholder="Min % (opt.)" />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="isBonus" /> Bonus
          </label>
          <div className="col-span-2 flex gap-2 sm:col-span-3">
            <Button size="sm" type="submit">
              Add
            </Button>
            <Button size="sm" variant="ghost" type="button" onClick={() => setAdding(false)}>
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => setAdding(true)}>
            <Plus className="h-3.5 w-3.5" /> Component
          </Button>
          <Button size="sm" variant="ghost" onClick={() => act(() => addSchemeAction(courseId, `${scheme.name} (copy)`, scheme.id), "Scheme copied")} disabled={pending}>
            Copy as new scheme
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="text-muted-foreground"
            onClick={() => confirm(`Delete scheme “${scheme.name}”?`) && act(() => deleteSchemeAction(scheme.id), "Scheme deleted")}
            disabled={pending}
          >
            <Trash2 className="h-3.5 w-3.5" /> Delete scheme
          </Button>
        </div>
      )}
    </article>
  );
}

function ComponentRow({ c, act, pending }: { c: Comp; act: (fn: () => Promise<R>, msg?: string) => void; pending: boolean }) {
  const [w, setW] = useState(String(c.weight));
  const [n, setN] = useState(c.expectedCount?.toString() ?? "");
  const [d, setD] = useState(String(c.dropLowest));
  const [m, setM] = useState(c.minRequiredPct?.toString() ?? "");
  const [b, setB] = useState(c.isBonus);
  const dirty = w !== String(c.weight) || n !== (c.expectedCount?.toString() ?? "") || d !== String(c.dropLowest) || m !== (c.minRequiredPct?.toString() ?? "") || b !== c.isBonus;
  const cell = "h-7 w-16 rounded-md border border-input bg-background px-1.5 text-sm";
  return (
    <tr className="border-t border-border align-top">
      <td className="py-1.5 pr-2">
        <div>{c.name}</div>
        {c.sourceRef && (
          <div className="source-ref max-w-56 break-words text-[10px] leading-tight text-muted-foreground" title={c.sourceRef} tabIndex={0}>
            {c.sourceRef}
          </div>
        )}
      </td>
      <td className="py-1.5">
        <input aria-label={`${c.name} weight`} className={cell} type="number" step="0.1" min={0} max={100} value={w} onChange={(e) => setW(e.target.value)} />
      </td>
      <td className="py-1.5">
        <input aria-label={`${c.name} number of items`} className={cell} type="number" min={0} value={n} onChange={(e) => setN(e.target.value)} placeholder="auto" />
      </td>
      <td className="py-1.5">
        <input aria-label={`${c.name} drop lowest`} className={cell} type="number" min={0} value={d} onChange={(e) => setD(e.target.value)} />
      </td>
      <td className="py-1.5">
        <input aria-label={`${c.name} minimum to pass`} className={cell} type="number" min={0} max={100} value={m} onChange={(e) => setM(e.target.value)} placeholder="—" />
      </td>
      <td className="py-1.5">
        <input aria-label={`${c.name} is bonus`} type="checkbox" checked={b} onChange={(e) => setB(e.target.checked)} />
      </td>
      <td className="py-1.5 tabular text-xs text-muted-foreground">
        {c.toDatePct == null ? "—" : pct(c.toDatePct)}
        <div>
          {c.graded}/{c.slots} in
        </div>
      </td>
      <td className="py-1.5 text-right">
        {dirty && (
          <Button
            size="xs"
            disabled={pending}
            onClick={() =>
              act(
                () =>
                  updateComponentAction(c.id, {
                    weight: Number(w),
                    expectedCount: n === "" ? null : Number(n),
                    dropLowest: Number(d || 0),
                    minRequiredPct: m === "" ? null : Number(m),
                    isBonus: b,
                  }),
                "Saved",
              )
            }
          >
            <Check className="h-3 w-3" /> Save
          </Button>
        )}
        <button className="ml-1 rounded p-1 text-muted-foreground hover:bg-muted" aria-label={`Delete ${c.name}`} onClick={() => confirm(`Remove “${c.name}” from this scheme?`) && act(() => deleteComponentAction(c.id), "Removed")}>
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </td>
    </tr>
  );
}

interface Row {
  id: string;
  title: string;
  kind: string;
  categoryKey: string;
  due: string;
  dueIso: string;
  pastDue: boolean;
  maxPoints: number;
  sourceRef: string | null;
  result: { score: number | null; maxPoints: number; status: string; provenance: string; verified: boolean; sourceRef: string | null } | null;
}

export function AssessmentTable({ courseId, rows, categories }: { courseId: string; rows: Row[]; categories: string[] }) {
  const { pending, act } = useAct();
  const [adding, setAdding] = useState(false);
  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-[24px] bg-card">
        <table className="w-full text-sm md:min-w-[720px] max-md:block">
          <thead className="text-left text-xs text-muted-foreground max-md:hidden">
            <tr>
              <th className="px-4 py-3 font-normal">Assessment</th>
              <th className="px-4 py-3 font-normal">Due</th>
              <th className="px-4 py-3 font-normal">Result</th>
              <th className="px-4 py-3 font-normal">Record</th>
            </tr>
          </thead>
          <tbody className="max-md:block">
            {rows.map((r) => (
              <AssessmentRow key={r.id} r={r} act={act} pending={pending} />
            ))}
          </tbody>
        </table>
      </div>
      {adding ? (
        <form
          className="grid gap-2 rounded-2xl border border-dashed p-3 sm:grid-cols-6"
          onSubmit={(e) => {
            e.preventDefault();
            act(() => addAssessmentAction(courseId, new FormData(e.currentTarget)), "Assessment added");
            setAdding(false);
          }}
        >
          <Input name="title" placeholder="Title" required className="sm:col-span-2" />
          <select name="categoryKey" className="h-8 rounded-lg border border-input bg-background px-2 text-sm" required>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <select name="kind" className="h-8 rounded-lg border border-input bg-background px-2 text-sm">
            {["quiz", "assignment", "midterm", "final", "lab", "project", "other"].map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
          <Input name="dueAt" type="datetime-local" />
          <Input name="maxPoints" type="number" min={1} defaultValue={100} placeholder="Out of" />
          <div className="flex gap-2 sm:col-span-6">
            <Button size="sm" type="submit">
              Add
            </Button>
            <Button size="sm" variant="ghost" type="button" onClick={() => setAdding(false)}>
              Cancel
            </Button>
          </div>
          {!categories.length && <p className="text-xs text-muted-foreground sm:col-span-6">Add a grading component first, so the assessment has a category.</p>}
        </form>
      ) : (
        <Button variant="outline" size="sm" onClick={() => setAdding(true)}>
          <Plus className="h-3.5 w-3.5" /> Add assessment
        </Button>
      )}
    </div>
  );
}

function AssessmentRow({ r, act, pending }: { r: Row; act: (fn: () => Promise<R>, msg?: string) => void; pending: boolean }) {
  const [score, setScore] = useState(r.result?.score?.toString() ?? "");
  const [max, setMax] = useState(String(r.result?.maxPoints ?? r.maxPoints));
  const [editDate, setEditDate] = useState(false);
  const [due, setDue] = useState(r.dueIso);
  const res = r.result;
  return (
    <tr className="border-t border-border align-top max-md:block max-md:py-2">
      <td className="w-64 px-4 py-3 max-md:block max-md:w-auto max-md:py-1">
        <div className="font-medium">{r.title}</div>
        <div className="text-[11px] text-muted-foreground">
          {r.categoryKey} · {r.kind}
        </div>
        {r.sourceRef && (
          <div className="source-ref max-w-64 break-all text-[10px] leading-tight text-muted-foreground" title={r.sourceRef} tabIndex={0}>
            {r.sourceRef}
          </div>
        )}
      </td>
      <td className="w-32 px-4 py-3 text-xs max-md:block max-md:w-auto max-md:py-1">
        {editDate ? (
          <form
            className="flex flex-col gap-1"
            onSubmit={(e) => {
              e.preventDefault();
              act(() => updateAssessmentAction(r.id, { dueAt: due || null }), "Date saved");
              setEditDate(false);
            }}
          >
            <input type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} className="h-7 rounded-md border border-input bg-background px-1" />
            <div className="flex gap-1">
              <Button size="xs" type="submit">
                Save
              </Button>
              <Button size="xs" variant="ghost" type="button" onClick={() => setEditDate(false)}>
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <button className="text-left hover:underline" onClick={() => setEditDate(true)} title="Edit date">
            {r.due}
          </button>
        )}
      </td>
      <td className="px-4 py-3 max-md:block max-md:py-1">
        {res?.status === "graded" && res.score != null ? (
          <span className="tabular">
            {res.score} / {res.maxPoints} <span className="text-muted-foreground">({pct((res.score / res.maxPoints) * 100)})</span>
          </span>
        ) : res?.status === "no_score_recorded" ? (
          <span className="text-xs text-muted-foreground">No score recorded (not counted as 0)</span>
        ) : res?.status === "missed_zero" ? (
          <span className="text-xs">Missed (0)</span>
        ) : res?.status === "excused" ? (
          <span className="text-xs">Excused</span>
        ) : (
          <span className="text-xs text-muted-foreground">{r.pastDue ? "Nothing entered yet" : "Upcoming"}</span>
        )}
        {res && (
          <div className="mt-1 flex flex-wrap items-center gap-1">
            {res.provenance === "imported" && !res.verified ? (
              <>
                <StatusBadge status="unverified" />
                <span className="source-ref max-w-56 break-all text-[10px] leading-tight text-muted-foreground" title={res.sourceRef ?? ""} tabIndex={0}>
                  Imported: {res.sourceRef}
                </span>
                <Button size="xs" variant="outline" onClick={() => act(() => confirmResultAction(r.id), "Confirmed")} disabled={pending}>
                  Confirm
                </Button>
              </>
            ) : (
              <span className="source-ref max-w-56 break-all text-[10px] leading-tight text-muted-foreground" title={res.sourceRef ?? ""} tabIndex={0}>
                {res.sourceRef}
              </span>
            )}
          </div>
        )}
      </td>
      <td className="px-4 py-3 max-md:block max-md:py-1">
        <form
          className="flex flex-wrap items-center gap-1"
          onSubmit={(e) => {
            e.preventDefault();
            act(() => saveResultAction(r.id, { score: Number(score), maxPoints: Number(max), status: "graded" }), "Grade saved");
          }}
        >
          <input aria-label={`${r.title} score`} className="h-7 w-16 rounded-md max-md:h-10 max-md:w-20 max-md:text-[16px] border border-input bg-background px-1.5" type="number" step="0.01" min={0} value={score} onChange={(e) => setScore(e.target.value)} placeholder="Score" />
          <span className="text-muted-foreground">/</span>
          <input aria-label={`${r.title} out of`} className="h-7 w-16 rounded-md max-md:h-10 max-md:w-20 max-md:text-[16px] border border-input bg-background px-1.5" type="number" step="0.01" min={0.01} value={max} onChange={(e) => setMax(e.target.value)} />
          <Button size="xs" type="submit" disabled={pending || score === ""} className="max-md:h-10 max-md:px-4 max-md:text-[14px]">
            Save
          </Button>
        </form>
        <div className="mt-1 flex flex-wrap gap-1 text-[11px] max-md:gap-x-3 max-md:text-[13px] max-md:[&>button]:py-2">
          <button className="text-muted-foreground hover:underline" onClick={() => act(() => saveResultAction(r.id, { score: null, maxPoints: Number(max), status: "missed_zero" }), "Marked as missed (0)")}>
            Missed (0)
          </button>
          ·
          <button className="text-muted-foreground hover:underline" onClick={() => act(() => saveResultAction(r.id, { score: null, maxPoints: Number(max), status: "excused" }), "Marked excused")}>
            Excused
          </button>
          {res && (
            <>
              ·
              <button className="text-muted-foreground hover:underline" onClick={() => act(() => clearResultAction(r.id), "Cleared")}>
                Clear
              </button>
            </>
          )}
          ·
          <button className="text-muted-foreground hover:underline" onClick={() => confirm(`Delete “${r.title}”?`) && act(() => deleteAssessmentAction(r.id), "Deleted")}>
            Delete
          </button>
        </div>
      </td>
    </tr>
  );
}
