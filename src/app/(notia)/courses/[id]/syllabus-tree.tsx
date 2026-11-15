"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Check, ChevronRight, Pencil, Play, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConfidenceDots, MasteryBadge, StatusBadge } from "@/components/badges";
import {
  addPrerequisiteAction,
  addQuestionAction,
  addTopicAction,
  deleteTopicAction,
  moveTopicAction,
  rateConfidenceAction,
  setCoverageAction,
  setPrerequisiteStatusAction,
  updateTopicAction,
} from "@/app/actions";
import { CONFIDENCE_LABEL, COVERAGE_LABEL, COVERAGE_ORDER, type CoverageState } from "@/domain/mastery";
import { cn } from "@/lib/utils";

const LEVELS = ["chapter", "lesson", "topic", "subtopic", "objective"] as const;
type Level = (typeof LEVELS)[number];

interface Node {
  id: string;
  parentId: string | null;
  level: string;
  code: string | null;
  title: string;
  week: number | null;
  status: string;
  sourceRef: string | null;
  examinable: boolean;
}
interface Props {
  courseId: string;
  topics: Node[];
  coverage: Record<string, string>;
  mastery: Record<string, { band: string; score: number | null; attempts: number }>;
  confidence: Record<string, number>;
  reviews: Record<string, string>;
  prereqs: { id: string; topicId: string; prerequisiteTopicId: string; status: string; sourceRef: string | null }[];
  external: { id: string; label: string }[];
  questionCounts: Record<string, number>;
  /** Render only this node and its descendants; the node's own title is shown by the caller (template accordion row). */
  rootId?: string;
}

export function SyllabusTree(props: Props) {
  const [pending, start] = useTransition();
  const children = useMemo(() => {
    const m = new Map<string | null, Node[]>();
    for (const t of props.topics) m.set(t.parentId, [...(m.get(t.parentId) ?? []), t]);
    return m;
  }, [props.topics]);
  const labelOf = useMemo(() => {
    const m = new Map(props.topics.map((t) => [t.id, `${t.code ? `${t.code} ` : ""}${t.title}`]));
    for (const e of props.external) m.set(e.id, e.label);
    return m;
  }, [props.topics, props.external]);

  const act = (fn: () => Promise<{ ok: boolean; error?: string }>, msg?: string) =>
    start(async () => {
      const r = await fn();
      if (!r.ok) toast.error(r.error ?? "Something went wrong");
      else if (msg) toast.success(msg);
    });

  if (props.rootId) {
    const root = props.topics.find((t) => t.id === props.rootId);
    if (!root) return null;
    return (
      <div className={cn("space-y-2", pending && "opacity-80")}>
        <TreeNode node={root} depth={0} childrenMap={children} props={props} act={act} labelOf={labelOf} headless />
      </div>
    );
  }
  const roots = children.get(null) ?? [];
  return (
    <div className={cn("space-y-2", pending && "opacity-80")}>
      {roots.map((n) => (
        <TreeNode key={n.id} node={n} depth={0} childrenMap={children} props={props} act={act} labelOf={labelOf} />
      ))}
      <AddNode courseId={props.courseId} parentId={null} parentLevel={null} act={act} />
    </div>
  );
}

type Act = (fn: () => Promise<{ ok: boolean; error?: string }>, msg?: string) => void;

function TreeNode({ node, depth, childrenMap, props, act, labelOf, headless = false }: { node: Node; depth: number; childrenMap: Map<string | null, Node[]>; props: Props; act: Act; labelOf: Map<string, string>; headless?: boolean }) {
  const kids = childrenMap.get(node.id) ?? [];
  const [openState, setOpen] = useState(depth < 1 || node.level === "lesson");
  const open = headless || openState;
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(node.title);
  const [code, setCode] = useState(node.code ?? "");
  const [week, setWeek] = useState(node.week?.toString() ?? "");
  const isTopic = node.level === "topic" || node.level === "subtopic";
  const objectiveKids = kids.filter((k) => k.level === "objective");
  const structuralKids = kids.filter((k) => k.level !== "objective");
  const m = props.mastery[node.id];
  const myPrereqs = props.prereqs.filter((p) => p.topicId === node.id);

  const shell = headless ? "" : node.level === "chapter" ? "rounded-[24px] bg-card" : node.level === "lesson" ? "rounded-2xl bg-muted/60" : "";

  return (
    <div className={cn(shell, headless ? "" : node.level === "chapter" ? "p-4 sm:p-6" : node.level === "lesson" ? "p-3 sm:p-4" : "")}>
      <div className={cn("group flex flex-wrap items-start gap-2", isTopic && "border-t border-border py-3.5")}>
        {headless ? null : kids.length > 0 ? (
          <button onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? "Collapse" : "Expand"} className="mt-0.5 rounded p-0.5 text-muted-foreground hover:bg-muted">
            <ChevronRight className={cn("h-4 w-4 transition-transform", open && "rotate-90")} />
          </button>
        ) : (
          <span className="w-5" />
        )}
        <div className="min-w-0 flex-1 space-y-1.5">
          {editing ? (
            <form
              className="flex flex-wrap gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                act(() => updateTopicAction(node.id, { title, code: code || null, week: week ? Number(week) : null }), "Saved");
                setEditing(false);
              }}
            >
              <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Code" className="w-20" aria-label="Code" />
              <Input value={title} onChange={(e) => setTitle(e.target.value)} className="min-w-48 flex-1" aria-label="Title" required />
              <Input value={week} onChange={(e) => setWeek(e.target.value)} placeholder="Week" type="number" className="w-20" aria-label="Week" />
              <Button size="sm" type="submit">
                <Check className="h-4 w-4" /> Save
              </Button>
              <Button size="sm" variant="ghost" type="button" onClick={() => setEditing(false)}>
                Cancel
              </Button>
            </form>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <span hidden={headless} className={cn(node.level === "chapter" ? "text-xl font-medium tracking-[-0.03em]" : node.level === "lesson" ? "text-base font-medium tracking-[-0.02em]" : node.level === "objective" ? "text-sm font-light" : "font-medium tracking-[-0.01em]")}>
                {node.code && <span className="mr-1.5 text-muted-foreground tabular">{node.code}</span>}
                {node.title}
              </span>
              <span className="tag-pill text-muted-foreground">{node.level}</span>
              {node.week != null && <span className="mono-label text-muted-foreground">wk {node.week}</span>}
              {node.status !== "confirmed" && <StatusBadge status={node.status} />}
              {!node.examinable && <span className="text-[11px] text-muted-foreground">not examinable</span>}
            </div>
          )}

          {isTopic && !editing && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs">
              <label className="flex items-center gap-1.5">
                <span className="text-muted-foreground">Coverage</span>
                <select
                  value={props.coverage[node.id] ?? "not_started"}
                  onChange={(e) => act(() => setCoverageAction(node.id, e.target.value as CoverageState), "Coverage updated")}
                  className="h-7 rounded-full border border-input bg-background px-2.5"
                >
                  {COVERAGE_ORDER.map((c) => (
                    <option key={c} value={c}>
                      {COVERAGE_LABEL[c]}
                    </option>
                  ))}
                </select>
              </label>
              <MasteryBadge band={m?.band ?? "not_enough_evidence"} score={m?.score ?? null} />
              {m && m.attempts > 0 && <span className="text-muted-foreground">{m.attempts} attempts</span>}
              <span className="flex items-center gap-1">
                <ConfidenceDots rating={props.confidence[node.id]} />
                <span className="ml-1 flex gap-0.5 max-md:gap-1.5" role="group" aria-label="Rate confidence">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} onClick={() => act(() => rateConfidenceAction(node.id, n), `Confidence saved: ${CONFIDENCE_LABEL[n]}`)} className="h-5 w-5 rounded-full border border-border max-md:h-9 max-md:w-9 text-[10px] hover:bg-mauve-soft" title={`${n}: ${CONFIDENCE_LABEL[n]}`} aria-label={`Confidence ${n} of 5: ${CONFIDENCE_LABEL[n]}`}>
                      {n}
                    </button>
                  ))}
                </span>
              </span>
              {props.reviews[node.id] && <span className="text-muted-foreground">review {props.reviews[node.id]}</span>}
              {props.questionCounts[node.id] ? <span className="text-muted-foreground">{props.questionCounts[node.id]} practice problems</span> : null}
            </div>
          )}

          {isTopic && myPrereqs.length > 0 && (
            <ul className="space-y-1 text-xs">
              {myPrereqs.map((p) => (
                <li key={p.id} className="flex flex-wrap items-center gap-2">
                  <span className="text-muted-foreground">Builds on</span>
                  <span>{labelOf.get(p.prerequisiteTopicId) ?? "another topic"}</span>
                  <StatusBadge status={p.status} />
                  {p.status !== "confirmed" && (
                    <button className="text-forest hover:underline" onClick={() => act(() => setPrerequisiteStatusAction(p.id, "confirmed"), "Link confirmed")}>
                      Confirm
                    </button>
                  )}
                  <button className="text-muted-foreground hover:underline" onClick={() => act(() => setPrerequisiteStatusAction(p.id, "remove"), "Link removed")}>
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}

          {node.sourceRef && (
            <p className="source-ref text-[11px] text-muted-foreground" title={node.sourceRef} tabIndex={0}>
              Source: {node.sourceRef}
            </p>
          )}
        </div>

        <div className="flex items-center gap-0.5">
          {isTopic && (
            <Link href={`/focus?topic=${node.id}`} className="rounded-md p-1.5 text-forest hover:bg-muted max-md:p-2.5" title="Start a focus session on this topic" aria-label="Focus on this topic">
              <Play className="h-4 w-4" />
            </Link>
          )}
          <NodeMenu node={node} act={act} onEdit={() => setEditing(true)} topics={props.topics} labelOf={labelOf} />
        </div>
      </div>

      {open && (
        <div className={cn("mt-2 space-y-2", !headless && "pl-3 sm:pl-5")}>
          {objectiveKids.length > 0 && (
            <ul className="space-y-1 rounded-2xl bg-background/70 p-3">
              <li className="mono-label text-muted-foreground">{"// Learning objectives"}</li>
              {objectiveKids.map((o) => (
                <li key={o.id} className="flex flex-wrap items-start gap-2 text-sm">
                  <span className="flex-1">• {o.title}</span>
                  {o.status !== "confirmed" && <StatusBadge status={o.status} />}
                  <NodeMenu node={o} act={act} onEdit={null} topics={props.topics} labelOf={labelOf} />
                </li>
              ))}
            </ul>
          )}
          {structuralKids.map((k) => (
            <TreeNode key={k.id} node={k} depth={depth + 1} childrenMap={childrenMap} props={props} act={act} labelOf={labelOf} />
          ))}
          {node.level !== "objective" && <AddNode courseId={props.courseId} parentId={node.id} parentLevel={node.level as Level} act={act} />}
        </div>
      )}
    </div>
  );
}

function NodeMenu({ node, act, onEdit, topics, labelOf }: { node: Node; act: Act; onEdit: (() => void) | null; topics: Node[]; labelOf: Map<string, string> }) {
  const [open, setOpen] = useState(false);
  const [prereq, setPrereq] = useState("");
  const [question, setQuestion] = useState("");
  const isTopic = node.level === "topic" || node.level === "subtopic";
  return (
    <div className="relative">
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="rounded-md p-1.5 text-muted-foreground hover:bg-muted max-md:p-2.5" aria-label="Edit options">
        {open ? <X className="h-4 w-4" /> : <Pencil className="h-4 w-4" />}
      </button>
      {open && (
        <div className="absolute right-0 z-20 mt-1 w-72 space-y-2 rounded-xl border border-border bg-popover p-3 text-sm shadow-lg">
          <div className="flex flex-wrap gap-1">
            {onEdit && (
              <Button size="xs" variant="outline" onClick={() => { onEdit(); setOpen(false); }}>
                <Pencil className="h-3 w-3" /> Edit
              </Button>
            )}
            <Button size="xs" variant="outline" onClick={() => act(() => moveTopicAction(node.id, "up"))}>
              <ArrowUp className="h-3 w-3" /> Up
            </Button>
            <Button size="xs" variant="outline" onClick={() => act(() => moveTopicAction(node.id, "down"))}>
              <ArrowDown className="h-3 w-3" /> Down
            </Button>
            {node.status !== "confirmed" && (
              <Button size="xs" variant="outline" onClick={() => act(() => updateTopicAction(node.id, { status: "confirmed" }), "Marked confirmed")}>
                <Check className="h-3 w-3" /> Confirm
              </Button>
            )}
            <Button size="xs" variant="outline" onClick={() => act(() => updateTopicAction(node.id, { examinable: !node.examinable }), node.examinable ? "Marked not examinable" : "Marked examinable")}>
              {node.examinable ? "Not examinable" : "Examinable"}
            </Button>
            <Button
              size="xs"
              variant="destructive"
              onClick={() => {
                if (confirm(`Delete “${node.title}” and everything under it? This can't be undone.`)) act(() => deleteTopicAction(node.id), "Deleted");
              }}
            >
              <Trash2 className="h-3 w-3" /> Delete
            </Button>
          </div>
          {isTopic && (
            <>
              <form
                className="flex gap-1"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (prereq) act(() => addPrerequisiteAction(node.id, prereq), "Prerequisite added");
                  setPrereq("");
                }}
              >
                <select value={prereq} onChange={(e) => setPrereq(e.target.value)} className="h-7 min-w-0 flex-1 rounded-md border border-input bg-background px-1 text-xs" aria-label="Add a prerequisite">
                  <option value="">Builds on…</option>
                  {topics
                    .filter((t) => t.id !== node.id && (t.level === "topic" || t.level === "subtopic"))
                    .map((t) => (
                      <option key={t.id} value={t.id}>
                        {labelOf.get(t.id)}
                      </option>
                    ))}
                </select>
                <Button size="xs" type="submit">
                  Add
                </Button>
              </form>
              <form
                className="flex gap-1"
                onSubmit={(e) => {
                  e.preventDefault();
                  act(() => addQuestionAction(node.id, question, 2), "Practice problem added");
                  setQuestion("");
                }}
              >
                <Input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Add a practice problem (e.g. Tutorial 5 #3)" className="h-7 text-xs" />
                <Button size="xs" type="submit" disabled={!question.trim()}>
                  Add
                </Button>
              </form>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function AddNode({ courseId, parentId, parentLevel, act }: { courseId: string; parentId: string | null; parentLevel: Level | null; act: Act }) {
  const allowed = parentLevel ? LEVELS.slice(LEVELS.indexOf(parentLevel) + 1) : LEVELS;
  const [open, setOpen] = useState(false);
  const [level, setLevel] = useState<Level>(allowed[0]);
  const [title, setTitle] = useState("");
  const [code, setCode] = useState("");
  if (!allowed.length) return null;
  if (!open)
    return (
      <button onClick={() => setOpen(true)} className="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground">
        <Plus className="h-3.5 w-3.5" /> Add {parentLevel ? "inside" : "a chapter or topic"}
      </button>
    );
  return (
    <form
      className="flex flex-wrap items-center gap-2 rounded-lg border border-dashed border-border p-2"
      onSubmit={(e) => {
        e.preventDefault();
        act(() => addTopicAction({ courseId, parentId, level, title, code: code || null }), "Added");
        setTitle("");
        setCode("");
        setOpen(false);
      }}
    >
      <select value={level} onChange={(e) => setLevel(e.target.value as Level)} className="h-8 rounded-md border border-input bg-background px-1.5 text-sm capitalize" aria-label="Level">
        {allowed.map((l) => (
          <option key={l} value={l}>
            {l}
          </option>
        ))}
      </select>
      <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Code" className="w-20" aria-label="Code" />
      <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" className="min-w-40 flex-1" aria-label="Title" required autoFocus />
      <Button size="sm" type="submit">
        Add
      </Button>
      <Button size="sm" variant="ghost" type="button" onClick={() => setOpen(false)}>
        Cancel
      </Button>
    </form>
  );
}

/** "Add a chapter or topic" at the top level of a course (used in its own template accordion row). */
export function AddRoot({ courseId }: { courseId: string }) {
  const [pending, start] = useTransition();
  const act: Act = (fn, msg) =>
    start(async () => {
      const r = await fn();
      if (!r.ok) toast.error(r.error ?? "Something went wrong");
      else if (msg) toast.success(msg);
    });
  return (
    <div className={cn(pending && "opacity-80")}>
      <AddNode courseId={courseId} parentId={null} parentLevel={null} act={act} />
    </div>
  );
}
