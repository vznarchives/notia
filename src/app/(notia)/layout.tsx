import "@/template/spartan.css";
import "@/template/isolation.css";
import "@/notia/notia.css";
import "@/notia/spacing.css";
import "./progress/progress.css";
import "@/notia/theme.css";
import "@/notia/workspaces.css";
import "@/notia/controls.css";
import { LearningRefresh } from "@/components/learning-refresh";
import { FloatingTools } from "@/components/floating-tools";
import { PrefsProvider } from "@/components/prefs-provider";
import { normalizePrefs } from "@/domain/prefs";
import { requireUser } from "@/server/auth";
import { NotiaFrame } from "@/notia/frame";
import { SvgSprite } from "@/template/sprite";

export const dynamic = "force-dynamic";

/** Notia pages built on the Spartan template: the template's own CSS, shell and footer slot. */
export default async function NotiaLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const prefs = normalizePrefs({ ...user.uiPrefs, reducedMotion: (user.uiPrefs as { reducedMotion?: boolean }).reducedMotion ?? user.reducedMotion });
  return (
    <PrefsProvider initial={prefs} initialTheme={user.theme as "system" | "light" | "dark"}>
      <div id="main" className="spartan">
        <NotiaFrame>{children}</NotiaFrame>
      </div>
      <LearningRefresh />
      <SvgSprite />
      <FloatingTools docked={false} />
    </PrefsProvider>
  );
}
