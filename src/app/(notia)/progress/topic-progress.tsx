import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { BAND_LABEL, COVERAGE_LABEL, type CoverageState, type MasteryBand } from "@/domain/mastery";
import { coveragePercentage, masteryPercentage, topicNextStep } from "@/domain/progress";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { TopicButton } from "../topic-panel";


export interface ProgressTopic {
  id: string; title: string; code: string | null; courseId: string; group: string;
  coverage: CoverageState; band: MasteryBand; score: number | null; attempts: number;
  confidence: number | null; reviewDue: boolean; reviewOn: string | null;
  openMistakes: number; lastAssessed: Date | null;
}
export function PercentBar({ value, label, color = "notia-mastery-fill", large = false }: { value: number | null; label: string; color?: string; large?: boolean }) {
  return <div role={value === null ? undefined : "progressbar"} aria-label={label} aria-valuemin={value === null ? undefined : 0} aria-valuemax={value === null ? undefined : 100} aria-valuenow={value ?? undefined} className={cn("overflow-hidden rounded-full", large ? "h-3" : "h-2", value === null ? "border border-dashed border-stone-300 bg-stone-50" : "bg-stone-100")}>
    {value !== null && <div className={cn("h-full rounded-full", color)} style={{ width: `${value}%` }} />}
  </div>;
}
const bandStyle: Record<MasteryBand, string> = {
  not_enough_evidence: "text-stone-500", emerging: "notia-growing-label", developing: "notia-growing-label", proficient: "notia-mastered-label", secure: "notia-mastered-label",
};
export function TopicProgressRow({ topic, timezone }: { topic: ProgressTopic; timezone: string }) {
  const mastery = masteryPercentage(topic);
  const coverage = coveragePercentage(topic.coverage);
  const assessed = topic.lastAssessed?.toLocaleDateString("en-CA", { month: "short", day: "numeric", timeZone: timezone });
  return <li className={"np-topicRow"}>
    <div className={"np-topicLayout"}>
      <div className={"np-topicInfo"}>
        <div className={"np-topicMeta"}>
          {topic.code && <span className="font-mono">{topic.code}</span>}
          {topic.band !== "not_enough_evidence" && <span className={cn("inline-flex items-center gap-1.5", bandStyle[topic.band])}>
            {topic.band === "secure" || topic.band === "proficient" ? <CheckCircle2 size={14} aria-hidden /> : null}{BAND_LABEL[topic.band]}
          </span>}
          {topic.band === "not_enough_evidence" && topic.attempts>0 && <span>Assessed · building evidence</span>}
          {topic.reviewDue && <span className="rounded bg-amber-50 px-2 py-0.5 text-amber-800">Review due</span>}
        </div>
        <h4 className={"np-topicTitle"}>{topic.title}</h4>
        {topic.openMistakes > 0 ? <p className={"np-topicNote"}>{topic.openMistakes} unresolved mistake{topic.openMistakes === 1 ? "" : "s"} · Rework without hints</p> : topic.reviewDue ? <p className={"np-topicNote"}>Scheduled review ready</p> : null}
      </div>
      <div>
        <div className={"np-meterLabel"}><span>Coverage stage</span><strong>{COVERAGE_LABEL[topic.coverage]}</strong></div>
        <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-stone-100"><div className="h-full rounded-full notia-coverage-fill" style={{ width: `${coverage}%` }} /></div>
        <p className={"np-meterNote"}>Study stage, not percentage of the topic completed</p>
      </div>
      <div title={topicNextStep(topic)}>
        <div className={"np-meterLabel"}><span>Mastery</span><strong>{mastery === null ? (topic.attempts ? "More evidence needed" : "Not assessed") : `${mastery}%`}</strong></div>
        <PercentBar value={mastery} label={`Mastery evidence for ${topic.title}`} color={topic.band === "emerging" || topic.band === "developing" ? "bg-amber-500" : "notia-mastery-fill"} />
        <p className={"np-meterNote"}>{topic.attempts} answer{topic.attempts === 1 ? "" : "s"}{assessed ? ` · ${assessed}` : ""}</p>
      </div>
      <div className={"np-actions"}>
        <Button render={<Link href={`/ai-study?topic=${topic.id}`} />} nativeButton={false} className="h-10 px-4">Assess</Button>
        <TopicButton topicId={topic.id} label={`Details for ${topic.title}: coverage, confidence, mastery`} className="inline-flex h-10 items-center rounded-lg border border-stone-200 bg-white px-3 text-sm text-stone-600 hover:bg-stone-50">Details</TopicButton>
      </div>
    </div>
  </li>;
}
