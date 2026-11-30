"use client";

import Link from "next/link";
import type {StudyDiagram} from "@/domain/study-diagram";
import {StudyMath} from "@/components/study-math";
import { useState, useTransition } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import { addMistakeAction, deleteMistakeAction, reopenMistakeAction, resolveMistakeAction, reviewMistakeAction, updateMistakeAction } from "@/app/actions";
import { categoryLabel, ERROR_CATEGORIES, isDue, REVIEW_LADDER } from "@/domain/review";

export interface JournalItem {
  id: string;
  topicId: string;
  topic: string;
  course: string;
  question: string;
  diagram?:StudyDiagram|null;
  studentAnswer: string | null;
  correctAnswer: string | null;
  explanation: string | null;
  category: string;
  resolved: boolean;
  resolvedAt: string | null;
  nextReviewOn: string | null;
  reviewStep: number;
  at: string;
  fromSession: boolean;
  difficulty: number | null;
}

const field = "w-full rounded-[10px] border border-border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function MistakeForm({ topics, initial, onDone, submitLabel, action }: { topics: { id: string; label: string }[]; initial?: Partial<JournalItem>; onDone: () => void; submitLabel: string; action: (f: FormData) => Promise<{ ok: boolean; error?: string }> }) {
  const [pending, start] = useTransition();
  return (
    <form
      className="grid gap-3 rounded-[20px] bg-card p-5 sm:grid-cols-2"
      action={(f) =>
        start(async () => {
          const r = await action(f);
          if (r.ok) {
            toast.success("Saved");
            onDone();
          } else toast.error(r.error ?? "Couldn't save");
        })
      }
    >
      <label className="space-y-1 text-sm sm:col-span-2">
        <span className="mono-label text-muted-foreground">Question</span>
        <textarea name="question" required rows={2} defaultValue={initial?.question ?? ""} className={field} placeholder="e.g. Block on a 30° incline with friction μ = 0.2: find the acceleration." />
      </label>
      <label className="space-y-1 text-sm">
        <span className="mono-label text-muted-foreground">Topic</span>
        <select name="topicId" required defaultValue={initial?.topicId ?? ""} className={field}>
          <option value="" disabled>
            Choose a topic
          </option>
          {topics.map((x) => (
            <option key={x.id} value={x.id}>
              {x.label}
            </option>
          ))}
        </select>
      </label>
      <label className="space-y-1 text-sm">
        <span className="mono-label text-muted-foreground">What went wrong</span>
        <select name="category" defaultValue={initial?.category ?? "concept"} className={field}>
          {ERROR_CATEGORIES.map((c) => (
            <option key={c.key} value={c.key}>
              {c.label}
            </option>
          ))}
        </select>
      </label>
      <label className="space-y-1 text-sm">
        <span className="mono-label text-muted-foreground">My answer</span>
        <textarea name="studentAnswer" rows={2} defaultValue={initial?.studentAnswer ?? ""} className={field} />
      </label>
      <label className="space-y-1 text-sm">
        <span className="mono-label text-muted-foreground">Correct answer</span>
        <textarea name="correctAnswer" rows={2} defaultValue={initial?.correctAnswer ?? ""} className={field} />
      </label>
      <label className="space-y-1 text-sm sm:col-span-2">
        <span className="mono-label text-muted-foreground">Explanation (in my own words)</span>
        <textarea name="explanation" rows={3} defaultValue={initial?.explanation ?? ""} className={field} />
      </label>
      <div className="flex gap-2 sm:col-span-2">
        <button disabled={pending} className="h-10 rounded-[10px] bg-primary px-4 text-sm text-primary-foreground disabled:opacity-60">
          {submitLabel}
        </button>
        <button type="button" onClick={onDone} className="h-10 rounded-[10px] px-4 text-sm text-muted-foreground hover:text-foreground">
          Cancel
        </button>
      </div>
    </form>
  );
}


export function AddMistake({ topics }: { topics: { id: string; label: string }[] }) {
  const [key, setKey] = useState(0);
  if (!topics.length) return <p>Add topics to a course first; each mistake belongs to a topic.</p>;
  return <MistakeForm key={key} topics={topics} submitLabel="Save to journal" onDone={() => setKey((k) => k + 1)} action={(f) => addMistakeAction(f)} />;
}

/**
 * One mistake's full record and actions, for the open row of a template accordion: answers, explanation,
 * spaced review (never resolves), resolve only with a new independent answer, edit, delete.
 */
export function MistakeDetail({ i, topics, today }: { i: JournalItem; topics: { id: string; label: string }[]; today: string }) {
  const [editing, setEditing] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [pending, start] = useTransition();
  const act = (fn: () => Promise<{ ok: boolean; error?: string }>, msg: string) =>
    start(async () => {
      const r = await fn();
      if (r.ok) toast.success(msg);
      else toast.error(r.error ?? "Something went wrong");
    });
  if (editing) return <MistakeForm topics={topics} initial={i} submitLabel="Save changes" onDone={() => setEditing(false)} action={(f) => updateMistakeAction(i.id, f)} />;
  return (
    <div className="notia-journal-detail space-y-4">
      <p className="text-[13px] text-muted-foreground">
        {i.course} · {i.topic} · {categoryLabel(i.category)} · {i.resolved ? `resolved ${i.resolvedAt ?? ""}` : i.nextReviewOn ? (isDue(i.nextReviewOn, today) ? "review due today" : `next review ${i.nextReviewOn}`) : "no review set"}
      </p>
      <dl className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-[10px] bg-muted p-3">
          <dt className="mono-label text-muted-foreground">My answer</dt>
          <dd className="mt-1 whitespace-pre-wrap"><StudyMath text={i.studentAnswer || "Not recorded"}/></dd>
        </div>
        <div className="rounded-[10px] bg-muted p-3">
          <dt className="mono-label text-muted-foreground">Correct answer</dt>
          <dd className="mt-1 whitespace-pre-wrap"><StudyMath text={i.correctAnswer || "Not recorded"}/></dd>
        </div>
        <div className="rounded-[10px] bg-muted p-3 sm:col-span-2">
          <dt className="mono-label text-muted-foreground">Explanation</dt>
          <dd className="mt-1 whitespace-pre-wrap"><StudyMath text={i.explanation || "Add a note when you’re ready."}/></dd>
        </div>
      </dl>
      {!i.resolved ? (
        <>
          <p className="text-[12px] text-muted-foreground">
            Review {i.reviewStep + 1} of {REVIEW_LADDER.length}. Mark it understood to schedule the next review. Resolve it after a fresh, independent correct answer.
          </p>
          <div className="flex flex-wrap gap-2">
            <button disabled={pending} onClick={() => act(() => reviewMistakeAction(i.id, "clear"), "Reviewed: next one is further out")} className="rounded-[10px] bg-primary px-3.5 py-2 text-[13px] text-primary-foreground">
              Understood · Review later
            </button>
            <button disabled={pending} onClick={() => act(() => reviewMistakeAction(i.id, "unsure"), "Okay: it'll come back tomorrow")} className="rounded-[10px] border border-border px-3.5 py-2 text-[13px]">
              Still unsure · Review tomorrow
            </button>
            <Link href={`/ai-study?topic=${i.topicId}`} className="rounded-[10px] border border-border px-3.5 py-2 text-[13px]">
              Practise this topic
            </Link>
            <button onClick={() => setResolving((r) => !r)} aria-expanded={resolving} className="rounded-[10px] border border-border px-3.5 py-2 text-[13px]">
              I solved a new one on my own
            </button>
          </div>
          {resolving && (
            <div className="space-y-2 rounded-[10px] bg-muted p-3">
              <p className="text-[13px]">
                Only confirm this if you answered a <strong>different</strong> question on the same skill, correctly, without hints or the solution. It&apos;s saved as an independent attempt and counts as mastery evidence. How hard was it?
              </p>
              <div className="flex flex-wrap gap-2">
                {([1, 2, 3] as const).map((d) => (
                  <button key={d} disabled={pending} onClick={() => act(() => resolveMistakeAction(i.id, d), "Resolved, and a new leaf grew")} className="rounded-[10px] bg-primary px-3 py-1.5 text-[13px] text-primary-foreground">
                    {["", "Easy", "Medium", "Hard"][d]}
                  </button>
                ))}
                <button onClick={() => setResolving(false)} className="inline-flex items-center gap-1 px-2 text-[13px] text-muted-foreground">
                  <X className="h-3.5 w-3.5" /> Not yet
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        <button disabled={pending} onClick={() => act(() => reopenMistakeAction(i.id), "Back on the list")} className="rounded-[10px] border border-border px-3.5 py-2 text-[13px]">
          Reopen
        </button>
      )}
      <div className="flex gap-3 text-[12px] text-muted-foreground">
        <span>
          Recorded {i.at}
          {i.fromSession ? " in a focus session" : ""}
        </span>
        <button onClick={() => setEditing(true)} className="underline-offset-2 hover:text-foreground hover:underline">
          Edit
        </button>
        <button
          onClick={() => {
            if (window.confirm("Delete this mistake from the journal? This can't be undone.")) act(() => deleteMistakeAction(i.id), "Deleted");
          }}
          className="underline-offset-2 hover:text-foreground hover:underline"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
