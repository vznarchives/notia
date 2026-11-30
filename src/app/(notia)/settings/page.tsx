import { requireUser } from "@/server/auth";
import { NxPage, PageHeader } from "@/notia/page-header";
import { DashboardSettings, MotionSettings, ProfileForm, ReadabilitySettings, SignOutButton, SoundSettings } from "./settings-form";

export const metadata = { title: "Settings" };

const GROUPS = [
  { id: "profile", label: "Profile and study time" },
  { id: "notifications", label: "Notifications and sound" },
  { id: "accessibility", label: "Accessibility" },
  { id: "dashboard", label: "Dashboard" },
  { id: "account", label: "Account and data" },
];

/**
 * Settings: a conventional grouped list. Categories on the left (a row of links on phones), simple rows
 * on the right. Comfort settings apply instantly and are saved to the account; only real settings appear.
 */
export default async function SettingsPage() {
  const user = await requireUser();
  const local = !(process.env.DATABASE_URL || process.env.POSTGRES_URL);
  return (
    <NxPage header={<PageHeader eyebrow="Settings" title="Settings" context="Adjust your study time and reading preferences." />}>
      <div className="notia-settings-layout">
        <nav aria-label="Settings categories" className="notia-settings-nav">
          <ul className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:gap-0.5 lg:overflow-visible">
            {GROUPS.map((g) => (
              <li key={g.id} className="shrink-0">
                <a href={`#${g.id}`} className="block rounded-[10px] px-3 py-2 text-[14px] text-[rgba(26,26,26,0.7)] hover:bg-white hover:text-[#1a1a1a] max-lg:bg-white">
                  {g.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="notia-settings-sections">
          <Group id="profile" title="Profile and study time" note="Set the time you can realistically study each day.">
            <div>
              <ProfileForm initial={{ displayName: user.displayName, dailyStudyMinutes: user.dailyStudyMinutes }} />
            </div>
          </Group>
          <Group id="notifications" title="Notifications and sound">
            <SoundSettings />
          </Group>
          <Group id="accessibility" title="Accessibility">
            <MotionSettings />
            <div className="border-t border-border">
              <ReadabilitySettings />
            </div>
          </Group>
          <Group id="dashboard" title="Dashboard" note="Choose how much to show on your dashboard.">
            <DashboardSettings />
          </Group>
          <Group id="account" title="Account and data">
            <div className="space-y-3 py-4 text-[15px]">
              <p>Your private study space.</p>
              <p className="text-[rgba(26,26,26,0.65)]">
                {local ? "Your study records are stored on this Mac. Study sends the question and your submitted answer or attachment to your configured AI provider for feedback." : "Your study records are stored in your private Supabase database. Study uses your configured AI provider for feedback."}
              </p>
              <p><a className="underline" href="/settings/connections">ChatGPT connection and study-record imports</a></p><SignOutButton />
            </div>
          </Group>
        </div>
      </div>
    </NxPage>
  );
}

function Group({ id, title, note, children }: { id: string; title: string; note?: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="nx-card notia-settings-group scroll-mt-28">
      <h2 id={`${id}-h`} className="text-[18px] font-medium tracking-[-0.02em]">
        {title}
      </h2>
      {note && <p className="mt-1 text-[13px] text-[rgba(26,26,26,0.6)]">{note}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}
