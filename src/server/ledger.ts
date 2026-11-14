import { and, eq, gte, sql } from "drizzle-orm";
import type { Db } from "@/db/create";
import * as t from "@/db/schema";
import { TOKEN_RULES, type CareResource } from "@/domain/rewards";

export interface LedgerEntry {
  amount: number;
  rule: string;
  reason: string;
  sourceType: string;
  sourceId?: string | null;
  courseId?: string | null;
  topicId?: string | null;
  idempotencyKey: string;
}

/** Append an XP transaction. Zero-amount awards are not stored. Idempotent per key. */
export async function recordXp(db: Db, userId: string, e: LedgerEntry) {
  if (e.amount <= 0) return null;
  const rows = await db
    .insert(t.xpTransactions)
    .values({
      userId,
      amount: e.amount,
      rule: e.rule,
      reason: e.reason,
      sourceType: e.sourceType,
      sourceId: e.sourceId ?? null,
      courseId: e.courseId ?? null,
      topicId: e.topicId ?? null,
      idempotencyKey: e.idempotencyKey,
    })
    .onConflictDoNothing()
    .returning();
  return rows[0] ?? null;
}

export async function recordTokens(db: Db, userId: string, e: LedgerEntry) {
  if (e.amount === 0) return null;
  const rows = await db
    .insert(t.botanicalTokenTransactions)
    .values({
      userId,
      amount: e.amount,
      rule: e.rule,
      reason: e.reason,
      sourceType: e.sourceType,
      sourceId: e.sourceId ?? null,
      idempotencyKey: e.idempotencyKey,
    })
    .onConflictDoNothing()
    .returning();
  return rows[0] ?? null;
}

export async function recordCare(db: Db, userId: string, e: { resource: CareResource; amount: number; rule: string; reason: string; sourceType: string; sourceId?: string | null; idempotencyKey: string }) {
  if (e.amount === 0) return null;
  const rows = await db
    .insert(t.careResourceTransactions)
    .values({ userId, resource: e.resource, amount: e.amount, rule: e.rule, reason: e.reason, sourceType: e.sourceType, sourceId: e.sourceId ?? null, idempotencyKey: e.idempotencyKey })
    .onConflictDoNothing()
    .returning();
  return rows[0] ?? null;
}

export async function careBalances(db: Db, userId: string): Promise<Record<CareResource, number>> {
  const rows = await db
    .select({ resource: t.careResourceTransactions.resource, bal: sql<number>`coalesce(sum(${t.careResourceTransactions.amount}),0)::int` })
    .from(t.careResourceTransactions)
    .where(eq(t.careResourceTransactions.userId, userId))
    .groupBy(t.careResourceTransactions.resource);
  const out: Record<CareResource, number> = { water: 0, light: 0, nutrients: 0 };
  for (const r of rows) out[r.resource as CareResource] = Number(r.bal);
  return out;
}

export async function xpTotal(db: Db, userId: string, since?: Date) {
  const [r] = await db
    .select({ total: sql<number>`coalesce(sum(${t.xpTransactions.amount}), 0)::int` })
    .from(t.xpTransactions)
    .where(since ? and(eq(t.xpTransactions.userId, userId), gte(t.xpTransactions.createdAt, since)) : eq(t.xpTransactions.userId, userId));
  return Number(r?.total ?? 0);
}

export async function xpByRuleSince(db: Db, userId: string, rules: string[], since: Date) {
  const rows = await db
    .select({ amount: t.xpTransactions.amount, rule: t.xpTransactions.rule })
    .from(t.xpTransactions)
    .where(and(eq(t.xpTransactions.userId, userId), gte(t.xpTransactions.createdAt, since)));
  return rows.filter((r) => rules.includes(r.rule)).reduce((a, r) => a + r.amount, 0);
}

export const ACHIEVEMENTS = {
  first_session: { title: "First cutting", description: "Completed your first focus session." },
  first_independent: { title: "Rooted", description: "First correct answer with no hints." },
  first_tested: { title: "Tested on your own", description: "A topic reached “Independently tested”." },
  first_stage: { title: "New leaf", description: "A plant reached a new growth stage." },
  first_secure: { title: "Secure", description: "A topic reached Secure mastery (with spaced retention evidence)." },
  grade_entered: { title: "Keeping records", description: "Entered or confirmed a grade." },
  three_sessions_week: { title: "Steady rhythm", description: "Three focus sessions in one week (no streak — weeks never reset you)." },
} as const;

export type AchievementKey = keyof typeof ACHIEVEMENTS;

/** Unlock once; awards a few tokens via the ledger. Returns the achievement if newly unlocked. */
export async function unlockAchievement(db: Db, userId: string, key: AchievementKey) {
  const def = ACHIEVEMENTS[key];
  const rows = await db.insert(t.achievements).values({ userId, key, title: def.title, description: def.description }).onConflictDoNothing().returning();
  if (!rows.length) return null;
  await recordTokens(db, userId, {
    amount: TOKEN_RULES.achievement,
    rule: "achievement",
    reason: `Achievement: ${def.title}`,
    sourceType: "achievement",
    sourceId: rows[0].id,
    idempotencyKey: `achievement:${key}`,
  });
  return rows[0];
}
