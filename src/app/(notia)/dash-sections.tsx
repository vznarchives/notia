"use client";

import { ChevronDown } from "lucide-react";
import { usePrefs } from "@/components/prefs-provider";
import { cn } from "@/lib/utils";

export interface DashSection {
  key: string;
  title: string;
  /** one line shown in the header, so a collapsed section still says something useful */
  summary: string;
  body: React.ReactNode;
  /** kept in Minimal Dashboard */
  essential?: boolean;
}

/**
 * Dashboard sections that can each be collapsed, plus the Minimal Dashboard switch.
 * Both are saved to the account (UI preferences), so they stay as Nadia left them.
 */
export function DashSections({ sections, nextExam }: { sections: DashSection[]; nextExam: React.ReactNode }) {
  const { prefs, set } = usePrefs();
  const minimal = prefs.dashMinimal;
  const collapsed = new Set(prefs.dashCollapsed);
  const toggle = (key: string) => set({ dashCollapsed: collapsed.has(key) ? prefs.dashCollapsed.filter((k) => k !== key) : [...prefs.dashCollapsed, key] });
  const shown = minimal ? sections.filter((s) => s.essential) : sections;
  const hidden = sections.length - shown.length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-[14px] text-[rgba(26,26,26,0.7)]">{nextExam}</div>
        <div className="flex items-center gap-3 text-[14px]">
          <span id="minimal-label">Minimal Dashboard</span>
          <button
            type="button"
            role="switch"
            aria-checked={minimal}
            aria-labelledby="minimal-label"
            onClick={() => set({ dashMinimal: !minimal })}
            className={cn("relative h-6 w-11 shrink-0 rounded-full border transition-colors", minimal ? "border-[#1a1a1a] bg-[#1a1a1a]" : "border-[rgba(26,26,26,0.2)] bg-white")}
          >
            <span className={cn("absolute top-0.5 h-[18px] w-[18px] rounded-full transition-[left]", minimal ? "left-[1.35rem] bg-white" : "left-0.5 bg-[rgba(26,26,26,0.55)]")} />
          </button>
        </div>
      </div>

      {shown.map((s) => {
        const open = !collapsed.has(s.key);
        return (
          <section key={s.key} aria-labelledby={`dash-${s.key}`} className="nx-card overflow-hidden">
            <h2 id={`dash-${s.key}`} className="m-0">
              <button
                type="button"
                onClick={() => toggle(s.key)}
                aria-expanded={open}
                aria-controls={`dash-body-${s.key}`}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-[rgb(250,250,250)] md:px-6"
              >
                <span className="min-w-0">
                  <span className="block text-[18px] font-medium tracking-[-0.02em]">{s.title}</span>
                  {!open && <span className="mt-0.5 block truncate text-[13px] font-normal text-[rgba(26,26,26,0.6)]">{s.summary}</span>}
                </span>
                <span className="flex shrink-0 items-center gap-2 text-[13px] font-normal text-[rgba(26,26,26,0.55)]">
                  {open ? "Hide" : "Show"}
                  <ChevronDown className={cn("h-4 w-4", open && "rotate-180")} aria-hidden />
                </span>
              </button>
            </h2>
            <div id={`dash-body-${s.key}`} hidden={!open} className="border-t border-[var(--border)]">
              {s.body}
            </div>
          </section>
        );
      })}

      {minimal && hidden > 0 && (
        <p className="px-1 text-[14px] text-[rgba(26,26,26,0.6)]">
          Minimal Dashboard is on, so {hidden} section{hidden === 1 ? " is" : "s are"} hidden.{" "}
          <button type="button" onClick={() => set({ dashMinimal: false })} className="underline underline-offset-2 hover:text-[#1a1a1a]">
            Show everything
          </button>
        </p>
      )}
    </div>
  );
}
