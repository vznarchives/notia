"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Plus, X } from "lucide-react";
import { toast } from "sonner";
import { addMistakeAction, deleteMistakeAction, reopenMistakeAction, resolveMistakeAction, reviewMistakeAction, updateMistakeAction } from "@/app/actions";
import { categoryLabel, ERROR_CATEGORIES, isDue, REVIEW_LADDER } from "@/domain/review";
import { cn } from "@/lib/utils";

export interface JournalItem {
  id: string;
  topicId: string;
  topic: string;
  course: string;
  question: string;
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

export function Journal({ items, topics, today }: { items: JournalItem[]; topics: { id: string; label: string }[]; today: string }) {
  const [show, setShow] = useState<"due" | "open" | "resolved">("due");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [resolving, setResolving] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const due = items.filter((i) => !i.resolved && isDue(i.nextReviewOn, today));
  const open = items.filter((i) => !i.resolved);
  const resolved = items.filter((i) => i.resolved);
  const list = show === "due" ? due : show === "open" ? open : resolved;

  const act = (fn: () => Promise<{ ok: boolean; error?: string }>, msg: string) =>
    start(async () => {
      const r = await fn();
      if (r.ok) toast.success(msg);
      else toast.error(r.error ?? "Something went wrong");
    });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2 text-sm" role="group" aria-label="Filter mistakes">
          {(
            [
              ["due", `Due for review (${due.length})`],
              ["open", `Still open (${open.length})`],
              ["resolved", `Resolved (${resolved.length})`],
            ] as const
          ).map(([k, label]) => (
            <button key={k} onClick={() => setShow(k)} aria-pressed={show === k} className={cn("rounded-full border px-3.5 py-1.5", show === k ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:text-foreground")}>
              {label}
            </button>
          ))}
        </div>
        {!adding && (
          <button onClick={() => setAdding(true)} disabled={!topics.length} className="inline-flex h-11 items-center gap-2.5 rounded-[12px] bg-primary py-1 pl-1 pr-4 text-sm text-primary-foreground disabled:opacity-50">
            <span className="grid h-9 w-9 place-items-center rounded-[9px] bg-primary-foreground text-primary">
              <Plus className="h-4 w-4" />
            </span>
            Record a mistake
          </button>
        )}
      </div>

      {adding && <MistakeForm topics={topics} submitLabel="Save to journal" onDone={() => setAdding(false)} action={(f) => addMistakeAction(f)} />}

      {/* The template's FAQ accordion: one dark row per mistake */}
      <ul className="space-y-2">
        {list.map((i) => (
          <li key={i.id}>
            {editing === i.id ? (
              <MistakeForm topics={topics} initial={i} submitLabel="Save changes" onDone={() => setEditing(null)} action={(f) => updateMistakeAction(i.id, f)} />
            ) : (
              <details className="group rounded-[14px] bg-[#1a1a1a] text-white open:bg-[#1f1f1f] dark:bg-[#1f1f1f]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0">
                    <span className="mono-label mr-2 text-white/50">{i.course}</span>
                    <span className="text-[15px]">{i.question}</span>
                    <span className="mt-1 block text-[12px] text-white/50">
                      {i.topic} · {categoryLabel(i.category)} · {i.resolved ? `resolved ${i.resolvedAt ?? ""}` : i.nextReviewOn ? (isDue(i.nextReviewOn, today) ? "review due" : `next review ${i.nextReviewOn}`) : "no review set"}
                    </span>
                  </span>
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white text-[#1a1a1a] transition-transform group-open:rotate-45" aria-hidden>
                    <Plus className="h-3.5 w-3.5" />
                  </span>
                </summary>
                <div className="space-y-4 border-t border-white/10 px-5 pb-5 pt-4 text-sm">
                  <dl className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-[10px] bg-white/5 p-3">
                      <dt className="mono-label text-white/50">My answer</dt>
                      <dd className="mt-1 whitespace-pre-wrap">{i.studentAnswer || "Not recorded"}</dd>
                    </div>
                    <div className="rounded-[10px] bg-white/5 p-3">
                      <dt className="mono-label text-white/50">Correct answer</dt>
                      <dd className="mt-1 whitespace-pre-wrap">{i.correctAnswer || "Not recorded"}</dd>
                    </div>
                    <div className="rounded-[10px] bg-white/5 p-3 sm:col-span-2">
                      <dt className="mono-label text-white/50">Explanation</dt>
                      <dd className="mt-1 whitespace-pre-wrap">{i.explanation || "Add one in your own words when you're ready."}</dd>
                    </div>
                  </dl>

                  {!i.resolved ? (
                    <>
                      <p className="text-[12px] text-white/55">
                        Review step {i.reviewStep + 1} of {REVIEW_LADDER.length}. &ldquo;Understood it&rdquo; pushes the next review out ({REVIEW_LADDER.join(" → ")} days). It doesn&apos;t resolve the mistake.
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button disabled={pending} onClick={() => act(() => reviewMistakeAction(i.id, "clear"), "Reviewed: next one is further out")} className="rounded-[10px] bg-white px-3.5 py-2 text-[13px] text-[#1a1a1a]">
                          Reviewed: understood it
                        </button>
                        <button disabled={pending} onClick={() => act(() => reviewMistakeAction(i.id, "unsure"), "Okay: it'll come back tomorrow")} className="rounded-[10px] border border-white/25 px-3.5 py-2 text-[13px]">
                          Reviewed: still unsure
                        </button>
                        <Link href={`/focus?topic=${i.topicId}`} className="rounded-[10px] border border-white/25 px-3.5 py-2 text-[13px]">
                          Practise this topic
                        </Link>
                        <button onClick={() => setResolving(resolving === i.id ? null : i.id)} className="rounded-[10px] border border-white/25 px-3.5 py-2 text-[13px]">
                          I solved a new one on my own
                        </button>
                      </div>
                      {resolving === i.id && (
                        <div className="space-y-2 rounded-[10px] bg-white/5 p-3">
                          <p className="text-[13px]">
                            Only confirm this if you answered a <strong>different</strong> question on the same skill, correctly, without hints or the solution. It&apos;s saved as an independent attempt and counts as mastery evidence. How hard was it?
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {([1, 2, 3] as const).map((d) => (
                              <button
                                key={d}
                                disabled={pending}
                                onClick={() => act(async () => {
                                  const r = await resolveMistakeAction(i.id, d);
                                  setResolving(null);
                                  return r;
                                }, "Resolved, and a new leaf grew")}
                                className="rounded-[10px] bg-white px-3 py-1.5 text-[13px] text-[#1a1a1a]"
                              >
                                {["", "Easy", "Medium", "Hard"][d]}
                              </button>
                            ))}
                            <button onClick={() => setResolving(null)} className="inline-flex items-center gap-1 px-2 text-[13px] text-white/60">
                              <X className="h-3.5 w-3.5" /> Not yet
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <button disabled={pending} onClick={() => act(() => reopenMistakeAction(i.id), "Back on the list")} className="rounded-[10px] border border-white/25 px-3.5 py-2 text-[13px]">
                      Reopen
                    </button>
                  )}
                  <div className="flex gap-3 text-[12px] text-white/50">
                    <span>
                      Recorded {i.at}
                      {i.fromSession ? " in a focus session" : ""}
                    </span>
                    <button onClick={() => setEditing(i.id)} className="underline-offset-2 hover:text-white hover:underline">
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm("Delete this mistake from the journal? This can't be undone.")) act(() => deleteMistakeAction(i.id), "Deleted");
                      }}
                      className="underline-offset-2 hover:text-white hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </details>
            )}
          </li>
        ))}
        {!list.length && (
          <li className="rounded-[20px] border border-dashed border-foreground/15 p-6 text-sm text-muted-foreground">
            {show === "due" ? "Nothing to review today." : show === "open" ? "No open mistakes." : "Nothing resolved yet. That happens when you solve a new question on the same skill on your own."}
          </li>
        )}
      </ul>
    </div>
  );
}

/** A blank "record a mistake" form that resets after saving (inside a template accordion row). */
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
    <div className="space-y-4">
      <p className="text-[13px] text-muted-foreground">
        {i.course} · {i.topic} · {categoryLabel(i.category)} · {i.resolved ? `resolved ${i.resolvedAt ?? ""}` : i.nextReviewOn ? (isDue(i.nextReviewOn, today) ? "review due today" : `next review ${i.nextReviewOn}`) : "no review set"}
      </p>
      <dl className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-[10px] bg-muted p-3">
          <dt className="mono-label text-muted-foreground">My answer</dt>
          <dd className="mt-1 whitespace-pre-wrap">{i.studentAnswer || "Not recorded"}</dd>
        </div>
        <div className="rounded-[10px] bg-muted p-3">
          <dt className="mono-label text-muted-foreground">Correct answer</dt>
          <dd className="mt-1 whitespace-pre-wrap">{i.correctAnswer || "Not recorded"}</dd>
        </div>
        <div className="rounded-[10px] bg-muted p-3 sm:col-span-2">
          <dt className="mono-label text-muted-foreground">Explanation</dt>
          <dd className="mt-1 whitespace-pre-wrap">{i.explanation || "Add one in your own words when you're ready."}</dd>
        </div>
      </dl>
      {!i.resolved ? (
        <>
          <p className="text-[12px] text-muted-foreground">
            Review step {i.reviewStep + 1} of {REVIEW_LADDER.length}. &ldquo;Understood it&rdquo; pushes the next review out ({REVIEW_LADDER.join(" → ")} days). It doesn&apos;t resolve the mistake.
          </p>
          <div className="flex flex-wrap gap-2">
            <button disabled={pending} onClick={() => act(() => reviewMistakeAction(i.id, "clear"), "Reviewed: next one is further out")} className="rounded-[10px] bg-primary px-3.5 py-2 text-[13px] text-primary-foreground">
              Reviewed: understood it
            </button>
            <button disabled={pending} onClick={() => act(() => reviewMistakeAction(i.id, "unsure"), "Okay: it'll come back tomorrow")} className="rounded-[10px] border border-border px-3.5 py-2 text-[13px]">
              Reviewed: still unsure
            </button>
            <Link href={`/focus?topic=${i.topicId}`} className="rounded-[10px] border border-border px-3.5 py-2 text-[13px]">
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
