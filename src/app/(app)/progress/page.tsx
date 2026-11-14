import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { ACHIEVEMENTS } from "@/server/ledger";
import { PageTitle } from "@/components/page-title";
import { StudyBento } from "@/components/stats/study-bento";
import { studyStats } from "@/server/stats";

export const metadata = { title: "Progress" };

export default async function ProgressPage() {
  const user = await requireUser();
  const db = await getDb();
  const [xp, tokens, achievements] = await Promise.all([
    db.select().from(t.xpTransactions).where(eq(t.xpTransactions.userId, user.id)).orderBy(desc(t.xpTransactions.createdAt)).limit(300),
    db.select().from(t.botanicalTokenTransactions).where(eq(t.botanicalTokenTransactions.userId, user.id)).orderBy(desc(t.botanicalTokenTransactions.createdAt)).limit(300),
    db.select().from(t.achievements).where(eq(t.achievements.userId, user.id)),
  ]);
  const stats = await studyStats(db, user.id);

  return (
    <div className="space-y-8">
      <PageTitle eyebrow="Progress" lead="No streaks to lose." title="Every number here comes from the saved ledgers." />
      <StudyBento data={stats} title="Your study" subtitle="Hover any chart for details" />

      <section className="space-y-2">
        <h2 className="mono-label text-muted-foreground">{"// Achievements"}</h2>
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(ACHIEVEMENTS).map(([k, a]) => {
            const got = achievements.find((x) => x.key === k);
            return (
              <li key={k} className={got ? "rounded-xl border border-forest/30 bg-sage-soft p-3 text-sm" : "rounded-xl border border-dashed border-border p-3 text-sm text-muted-foreground"}>
                <p className="font-medium">{a.title}</p>
                <p className="text-xs">{a.description}</p>
                {got && <p className="mt-1 text-[11px]">Unlocked {got.unlockedAt.toLocaleDateString("en-CA")}</p>}
              </li>
            );
          })}
        </ul>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <Ledger
          title="XP ledger"
          rows={xp.map((r) => ({ id: r.id, at: r.createdAt, amount: r.amount, reason: r.reason, rule: r.rule }))}
          empty="No XP yet. It comes from logged problems and focus sessions."
        />
        <Ledger
          title="Token ledger"
          rows={tokens.map((r) => ({ id: r.id, at: r.createdAt, amount: r.amount, reason: r.reason, rule: r.rule }))}
          empty="No tokens yet. They come from milestones like a topic tested on your own."
        />
      </div>
    </div>
  );
}

function Ledger({ title, rows, empty }: { title: string; rows: { id: string; at: Date; amount: number; reason: string; rule: string }[]; empty: string }) {
  return (
    <section className="rounded-[24px] bg-card p-6">
      <h2 className="text-lg">{title}</h2>
      <p className="text-xs text-muted-foreground">Append-only: entries can&apos;t be edited or deleted, so every total can be checked.</p>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="mt-3 max-h-96 space-y-1 overflow-y-auto pr-1 text-sm">
          {rows.map((r) => (
            <li key={r.id} className="flex justify-between gap-3 border-b border-border/60 py-1">
              <span>
                {r.reason}
                <span className="block text-[11px] text-muted-foreground">
                  {r.at.toLocaleString("en-CA", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })} · rule: {r.rule}
                </span>
              </span>
              <span className="tabular whitespace-nowrap">{r.amount > 0 ? `+${r.amount}` : r.amount}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
