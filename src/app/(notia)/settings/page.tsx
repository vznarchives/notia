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
    <NxPage header={<PageHeader eyebrow="Settings" title="Settings" context="Changes apply straight away and are saved to your account. None of them touch your grades, mastery or plants." />}>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <nav aria-label="Settings categories" className="lg:sticky lg:top-28">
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

        <div className="max-w-3xl space-y-6">
          <Group id="profile" title="Profile and study time" note="Your daily study time is the most the Study Plan will ever fill in a day.">
            <div className="py-4">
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
          <Group id="dashboard" title="Dashboard" note="Each Dashboard section can also be collapsed on the Dashboard itself; that is remembered too.">
            <DashboardSettings />
          </Group>
          <Group id="account" title="Account and data">
            <div className="space-y-3 py-4 text-[15px]">
              <p>Your private study space.</p>
              <p className="text-[rgba(26,26,26,0.65)]">
                {local ? "Your data is stored only on this computer, in the app's own database. Nothing is sent anywhere." : "Your data is stored in your private Supabase database and accessed through your signed-in Notia session."}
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
    <section id={id} aria-labelledby={`${id}-h`} className="nx-card scroll-mt-28 px-5 pt-5 md:px-6">
      <h2 id={`${id}-h`} className="text-[18px] font-medium tracking-[-0.02em]">
        {title}
      </h2>
      {note && <p className="mt-1 text-[13px] text-[rgba(26,26,26,0.6)]">{note}</p>}
      <div className="mt-2 pb-2">{children}</div>
    </section>
  );
}
