import { requireUser, supabaseAuthEnabled } from "@/server/auth";
import { normalizePrefs } from "@/domain/prefs";
import { NotiaAccordion } from "@/notia/accordion";
import { NotiaStatement } from "@/notia/statement";
import { MotionSettings, ProfileForm, ReadabilitySettings, SoundSettings } from "./settings-form";

export const metadata = { title: "Settings" };

const CELEBRATE = { full: "Full celebrations", subtle: "Subtle celebrations", off: "No celebrations" } as const;

/**
 * Settings, built from the template's Statement (your setup at a glance) and FAQ accordion
 * (one row per group of settings; each row holds its controls).
 */
export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ open?: string }> }) {
  const { open } = await searchParams;
  const user = await requireUser();
  const prefs = normalizePrefs({ ...user.uiPrefs, reducedMotion: (user.uiPrefs as { reducedMotion?: boolean }).reducedMotion ?? user.reducedMotion });
  const quiet = prefs.reducedMotion || prefs.focusOverride;
  const local = !supabaseAuthEnabled();
  const ROWS = ["you", "motion", "sound", "readability", "data"];

  return (
    <>
      <NotiaStatement
        c={{
          statement: `${user.displayName}, ${user.dailyStudyMinutes} minutes a day. Make Notia comfortable to look at and realistic to follow.`,
          intro: "Everything here changes how Notia feels, never your records. Comfort settings apply instantly and are saved to your account.",
          big: { value: String(user.dailyStudyMinutes), label: "Minutes of study a day. The plan never fills more." },
          people: { value: quiet ? "Calm" : "On", label: quiet ? "motion is quieted right now" : "motion and effects are on" },
          small: { value: prefs.soundEffects && !prefs.focusOverride ? "On" : "Off", label: "Sound effects." },
          dial: { title: "Comfort", label: `${CELEBRATE[prefs.celebration]} · ${prefs.notifications === "quiet" ? "quiet" : "all"} notifications${prefs.highContrast ? " · high contrast" : ""}.` },
          quote: {
            text: local ? "Your data stays on this computer, in the app's own database. Nothing is sent anywhere." : "Your data is stored in Supabase and protected by row-level security, so only you can read it.",
            by: "Account and data",
            badge: local ? "Local" : "Cloud",
          },
          news: `Signed in as ${user.email} · Focus Override is ${prefs.focusOverride ? "on" : "off"} (Alt+F) · nothing here touches grades, mastery or plants.`,
        }}
      />
      <NotiaAccordion
        key={open ?? "none"}
        c={{
          eyebrow: "SETTINGS",
          intro: "Open a group to change it. Each change applies straight away.",
          title: "Comfortable to look at, realistic to follow.",
          cta: { label: "Dashboard", href: "/" },
          initialOpen: open ? ROWS.indexOf(open) : 0,
          rows: [
            { q: `You · ${user.displayName} · ${user.dailyStudyMinutes} min a day`, body: <div className="notia-ui-dark"><ProfileForm initial={{ displayName: user.displayName, dailyStudyMinutes: user.dailyStudyMinutes }} /></div> },
            { q: "Motion · reduce motion, Focus Override, plant animations", body: <div className="notia-ui-dark"><MotionSettings /></div> },
            { q: "Celebrations, sound and notifications", body: <div className="notia-ui-dark"><SoundSettings /></div> },
            { q: "Readability · contrast and defaults", body: <div className="notia-ui-dark"><ReadabilitySettings /></div> },
            {
              q: "Account and data",
              body: (
                <div className="notia-ui-dark space-y-2 text-[14px] text-white/75">
                  <p>Signed in as {user.email}.</p>
                  <p>{local ? "Data is stored only on this computer (embedded Postgres in the app's .data folder)." : "Data is stored in Supabase, protected by row-level security."}</p>
                </div>
              ),
            },
          ],
          more: {
            heading: "Keep going",
            intro: "Settings shape the feel. These pages hold the work.",
            cta: { label: "Courses", href: "/courses" },
            items: [
              { href: "/plan", tag: "Plan", title: "Your daily study time in action", text: "The Study Plan fits today's tasks into the minutes you set here.", where: "Study Plan" },
              { href: "/greenhouse", tag: "Growth", title: "Plants that never wilt", text: "Celebrations and plant animations change how growth looks, never how it counts.", where: "Conservatory" },
              { href: "/progress", tag: "Progress", title: "Coverage, confidence, mastery", text: "Three separate records for every topic, from real evidence.", where: "Learning Progress" },
            ],
          },
        }}
      />
    </>
  );
}
