import { requireUser, supabaseAuthEnabled } from "@/server/auth";
import { SettingsForm } from "./settings-form";
import { PageTitle } from "@/components/page-title";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await requireUser();
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageTitle eyebrow="Settings" lead="Make Notia comfortable" title="to look at and realistic to follow." />
      <SettingsForm initial={{ displayName: user.displayName, dailyStudyMinutes: user.dailyStudyMinutes }} />
      <section className="rounded-[24px] bg-card p-6 text-sm text-muted-foreground">
        <h2 className="mb-1 text-base text-foreground">Account & data</h2>
        <p>Signed in as {user.email}. {supabaseAuthEnabled() ? "Data is stored in Supabase, protected by row-level security." : "Data is stored only on this computer (embedded Postgres in the app's .data folder)."}</p>
      </section>
    </div>
  );
}
