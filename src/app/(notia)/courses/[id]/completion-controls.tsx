"use client";
import { useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { setAssessmentCompletionAction } from "@/app/actions";
import type { CompletionState, CompletionMark } from "@/domain/assessment-completion";

export function CompletionControls({assessmentId,status}: {assessmentId:string;status:CompletionState}) {
  const [pending,start] = useTransition();
  const save = (value: CompletionMark | null) => start(async()=>{
    const result = await setAssessmentCompletionAction(assessmentId,value);
    if (!result.ok) toast.error(result.error);
    else toast.success(value === "done" ? "Marked done" : value === "missed" ? "Marked missed" : "Status reset");
  });
  return <div className="notia-completion-controls" aria-label="Completion status">
    <span className={`notia-completion-status notia-completion-${status}`}>{status === "open" ? "Not logged" : status === "closed" ? "Closed · not logged" : status === "done" ? "Done" : "Missed"}</span>
    <div><button type="button" disabled={pending} aria-pressed={status === "done"} onClick={()=>save("done")}>Done</button><button type="button" disabled={pending} aria-pressed={status === "missed"} onClick={()=>save("missed")}>Missed</button>{(status === "done" || status === "missed") && <button type="button" disabled={pending} onClick={()=>save(null)}>Reset</button>}</div>
  </div>;
}
/** Refresh just after the nearest confirmed deadline, so open work closes while the page is left open. */
export function RefreshAtDeadline({at}: {at: number | null}) {
  const router = useRouter();
  useEffect(()=>{
    if (at === null) return;
    const timer = setTimeout(()=>router.refresh(),Math.min(86_400_000,Math.max(1000,at-Date.now()+1000)));
    return ()=>clearTimeout(timer);
  },[at,router]);
  return null;
}
