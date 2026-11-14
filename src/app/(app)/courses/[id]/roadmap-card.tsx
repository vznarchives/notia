"use client";

import { useTransition } from "react";
import { Route } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { generateRoadmapAction } from "@/app/actions";
import { formatDay } from "@/domain/dates";
import { cn } from "@/lib/utils";

export function RoadmapCard({
  exam,
  roadmap,
}: {
  exam: { id: string; title: string; when: string };
  roadmap: {
    realistic: boolean;
    summary: string;
    generatedAt: string;
    requiredMinutes: number;
    availableMinutes: number;
    assumed: boolean;
    milestones: { start: string; end: string; label: string; topicTitles: string[]; minutes: number }[];
  } | null;
}) {
  const [pending, start] = useTransition();
  const gen = () =>
    start(async () => {
      const r = await generateRoadmapAction(exam.id);
      if (r.ok) toast.success(r.data?.realistic ? "Roadmap ready" : "Roadmap ready — it flags a time crunch");
      else toast.error(r.error);
    });
  return (
    <article className="space-y-3 rounded-[24px] bg-card p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold">{exam.title}</h3>
          <p className="text-sm text-muted-foreground">{exam.when}</p>
        </div>
        <Button size="sm" variant={roadmap ? "ghost" : "default"} onClick={gen} disabled={pending}>
          <Route className="h-4 w-4" /> {roadmap ? "Rebuild" : "Build roadmap"}
        </Button>
      </div>
      {roadmap ? (
        <>
          <p className={cn("rounded-lg px-3 py-2 text-sm", roadmap.realistic ? "bg-sage-soft text-forest" : "bg-gold-soft")}>{roadmap.summary}</p>
          <ol className="space-y-2">
            {roadmap.milestones.map((m, i) => (
              <li key={i} className="rounded-lg bg-muted/60 p-2.5 text-sm">
                <div className="flex justify-between gap-2">
                  <span className="font-medium">{m.label}</span>
                  <span className="whitespace-nowrap text-xs text-muted-foreground">
                    {formatDay(m.start, { month: "short", day: "numeric" })} – {formatDay(m.end, { month: "short", day: "numeric" })} · ~{Math.round(m.minutes / 60)} h
                  </span>
                </div>
                {m.topicTitles.length > 0 && <p className="mt-1 text-xs text-muted-foreground">{m.topicTitles.join(" · ")}</p>}
              </li>
            ))}
          </ol>
          <p className="text-[11px] text-muted-foreground">
            Built {new Date(roadmap.generatedAt).toLocaleDateString("en-CA")} from your coverage and mastery evidence. Estimated time per topic is a rough heuristic, not a promise.
          </p>
        </>
      ) : (
        <p className="text-sm text-muted-foreground">Build a week-by-week plan from what this exam covers and where your evidence is thin. NOTIA will say plainly if the time is too short.</p>
      )}
    </article>
  );
}
