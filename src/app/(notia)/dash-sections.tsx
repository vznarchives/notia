"use client";

import { ChevronDown } from "lucide-react";
import { usePrefs } from "@/components/prefs-provider";
import { cn } from "@/lib/utils";

export interface DashSection {
  key: string; title: string; summary: string; body: React.ReactNode; essential?: boolean;
}

/** Keep today's task visible. Secondary views remain available on request. */
export function DashSections({ sections, nextExam }: { sections: DashSection[]; nextExam: React.ReactNode }) {
  const { prefs, set } = usePrefs();
  const collapsed = new Set(prefs.dashCollapsed);
  const toggle = (key: string) => set({ dashCollapsed: collapsed.has(key) ? prefs.dashCollapsed.filter(k => k !== key) : [...prefs.dashCollapsed, key] });
  const primary = sections.filter(s => s.essential);
  const secondary = sections.filter(s => !s.essential);
  return <div className="space-y-6">
    <p className="text-base text-[rgba(26,26,26,0.7)]">{nextExam}</p>
    {primary.map(s => <DashboardSection key={s.key} section={s} open={!collapsed.has(s.key)} onToggle={() => toggle(s.key)} />)}
    {!prefs.dashMinimal && secondary.length > 0 && <details className="notia-help">
      <summary>Exams, deadlines and plants</summary>
      <div className="space-y-5">{secondary.map(s => <DashboardSection key={s.key} section={s} open={!collapsed.has(s.key)} onToggle={() => toggle(s.key)} />)}</div>
    </details>}
    {prefs.dashMinimal && secondary.length > 0 && <button type="button" onClick={() => set({ dashMinimal: false })} className="text-sm text-stone-600 underline underline-offset-4">Show more dashboard sections</button>}
  </div>;
}
function DashboardSection({ section: s, open, onToggle }: { section: DashSection; open: boolean; onToggle: () => void }) {
  return <section aria-labelledby={`dash-${s.key}`} className="nx-card overflow-hidden">
    <h2 id={`dash-${s.key}`} className="m-0">
      <button type="button" onClick={onToggle} aria-expanded={open} aria-controls={`dash-body-${s.key}`} className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left hover:bg-stone-50">
        <span className="min-w-0"><span className="block text-lg font-medium">{s.title}</span>{!open && <span className="mt-1 block text-sm font-normal text-stone-600">{s.summary}</span>}</span>
        <ChevronDown className={cn("h-4 w-4 shrink-0", open && "rotate-180")} aria-hidden />
      </button>
    </h2>
    <div id={`dash-body-${s.key}`} hidden={!open} className="border-t border-[var(--border)]">{s.body}</div>
  </section>;
}
