"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { setMistakeResolvedAction } from "@/app/actions";
import { cn } from "@/lib/utils";

interface Item {
  id: string;
  description: string;
  resolved: boolean;
  at: string;
  topicId: string;
  topic: string;
  course: string;
  difficulty: number | null;
}

export function ArchiveList({ items }: { items: Item[] }) {
  const [show, setShow] = useState<"open" | "all">("open");
  const [pending, start] = useTransition();
  const list = items.filter((i) => show === "all" || !i.resolved);
  const open = items.filter((i) => !i.resolved).length;
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-sm">
        {(["open", "all"] as const).map((k) => (
          <button key={k} onClick={() => setShow(k)} aria-pressed={show === k} className={cn("rounded-full border px-3 py-1", show === k ? "border-primary bg-secondary" : "border-border text-muted-foreground")}>
            {k === "open" ? `To revisit (${open})` : `Everything (${items.length})`}
          </button>
        ))}
      </div>
      <ul className="grid gap-3">
        {list.map((i) => (
          <li key={i.id} className={cn("rounded-[24px] bg-card p-6", i.resolved && "opacity-70")}>
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span className="rounded-full bg-secondary px-2 py-0.5 font-medium text-secondary-foreground">{i.course}</span>
              <span>{i.topic}</span>
              {i.difficulty && <span>· {["", "easy", "medium", "hard"][i.difficulty]} problem</span>}
              <span>· {i.at}</span>
              {i.resolved && <span className="rounded-full bg-sage-soft px-2 py-0.5 text-forest">Corrected</span>}
            </div>
            <p className="mt-2 text-sm">{i.description}</p>
            <div className="mt-3 flex flex-wrap gap-2 text-sm">
              {!i.resolved && (
                <Link href={`/focus?topic=${i.topicId}`} className="rounded-full bg-primary px-3.5 py-1.5 text-xs font-medium text-primary-foreground">
                  Practise this topic
                </Link>
              )}
              <button
                disabled={pending}
                onClick={() =>
                  start(async () => {
                    const r = await setMistakeResolvedAction(i.id, !i.resolved);
                    if (r.ok) toast.success(i.resolved ? "Moved back to revisit" : "Set aside (no reward; growth comes from solving it)");
                    else toast.error(r.error);
                  })
                }
                className="rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground"
              >
                {i.resolved ? "Revisit again" : "Set aside"}
              </button>
            </div>
          </li>
        ))}
        {!list.length && <li className="text-sm text-muted-foreground">Nothing to revisit right now.</li>}
      </ul>
    </div>
  );
}
