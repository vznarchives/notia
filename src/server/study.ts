import { and, desc, eq, gte, lt, ne, sql } from "drizzle-orm";
import type { Db } from "@/db/create";
import * as t from "@/db/schema";
import { isoDayInTz } from "@/domain/dates";
import { autoAdvanceCoverage, bandRank, BAND_LABEL, computeMastery, COVERAGE_ORDER, type CoverageState, type HintLevel, type MasteryBand, type MasteryResult } from "@/domain/mastery";
import { nextReview } from "@/domain/planner";
import { careForSession, GROWTH_RULES, growthForSession, TOKEN_RULES, xpForAttempt, xpForSession, type CareAward } from "@/domain/rewards";
import { STAGES } from "@/domain/greenhouse";
import { activePlantForCourse, growPlant } from "./greenhouse";
import { recordCare, recordTokens, recordXp, unlockAchievement, type AchievementKey } from "./ledger";

const dayStart = (now: Date, tz: string) => {
  // Start of "today" in the user's timezone, as a Date.
  const iso = isoDayInTz(now, tz);
  const probe = new Date(`${iso}T12:00:00Z`);
  const offsetMin = Math.round((probe.getTime() - new Date(probe.toLocaleString("en-US", { timeZone: tz })).getTime()) / 60000);
  return new Date(Date.parse(`${iso}T00:00:00Z`) + offsetMin * 60000);
};

export async function recomputeMastery(db: Db, userId: string, topicId: string, now = new Date()): Promise<MasteryResult> {
  const attempts = await db
    .select()
    .from(t.questionAttempts)
    .where(and(eq(t.questionAttempts.userId, userId), eq(t.questionAttempts.topicId, topicId)));
  const m = computeMastery(
    attempts.map((a) => ({ correct: a.correct, difficulty: a.difficulty as 1 | 2 | 3, hintLevel: a.hintLevel as HintLevel, attemptedAt: a.attemptedAt })),
    now,
  );
  await db
    .insert(t.topicMastery)
    .values({
      userId,
      topicId,
      score: m.score,
      band: m.band,
      attemptCount: m.attemptCount,
      effectiveEvidence: Math.round(m.effectiveEvidence * 1000) / 1000,
      hasRetentionEvidence: m.hasRetentionEvidence,
      lastEvidenceAt: m.lastEvidenceAt,
      computedAt: now,
    })
    .onConflictDoUpdate({
      target: t.topicMastery.topicId,
      set: {
        score: m.score,
        band: m.band,
        attemptCount: m.attemptCount,
        effectiveEvidence: Math.round(m.effectiveEvidence * 1000) / 1000,
        hasRetentionEvidence: m.hasRetentionEvidence,
        lastEvidenceAt: m.lastEvidenceAt,
        computedAt: now,
      },
    });
  return m;
}

export async function startSession(
  db: Db,
  userId: string,
  input: { taskId?: string | null; courseId?: string | null; topicId?: string | null; mode: string; plannedMinutes?: number | null },
) {
  let { courseId, topicId } = input;
  if (input.taskId) {
    const [task] = await db.select().from(t.studyTasks).where(and(eq(t.studyTasks.id, input.taskId), eq(t.studyTasks.userId, userId)));
    if (!task) throw new Error("Task not found");
    courseId ??= task.courseId;
    topicId ??= task.topicId;
  }
  const [s] = await db
    .insert(t.studySessions)
    .values({ userId, taskId: input.taskId ?? null, courseId: courseId ?? null, topicId: topicId ?? null, mode: input.mode, plannedMinutes: input.plannedMinutes ?? null })
    .returning();
  return s;
}

export interface AttemptInput {
  questionId?: string | null;
  correct: boolean;
  difficulty: 1 | 2 | 3;
  hintLevel: HintLevel;
  mistake?: { category: string; description: string } | null;
}

export interface CompleteSessionInput {
  sessionId: string;
  focusedMinutes: number;
  topicId?: string | null;
  attempts: AttemptInput[];
  confidence?: number | null;
  coverage?: CoverageState | null; // explicit choice by Nadia
  notes?: string | null;
  markTaskDone?: boolean;
  now?: Date;
}

export interface SessionSummary {
  sessionId: string;
  xp: { amount: number; reason: string }[];
  xpTotal: number;
  tokens: { amount: number; reason: string }[];
  masteryBefore: { band: MasteryBand; score: number | null };
  masteryAfter: MasteryResult | null;
  coverageBefore: CoverageState | null;
  coverageAfter: CoverageState | null;
  growth: { points: number; reason: string }[];
  plant: { name: string; stageBefore: string; stageAfter: string; points: number; advanced: boolean } | null;
  achievements: string[];
  nextReviewOn: string | null;
  /** care resources earned this session, to apply in the Conservatory */
  care: { resource: CareAward["resource"]; amount: number; reason: string }[];
  mistakesCorrected: number;
}

export async function completeSession(db: Db, userId: string, input: CompleteSessionInput): Promise<SessionSummary> {
  const now = input.now ?? new Date();
  return db.transaction(async (rawTx) => {
    const tx = rawTx as unknown as Db;
    const [profile] = await tx.select().from(t.profiles).where(eq(t.profiles.id, userId));
    const tz = profile?.timezone ?? "America/Montreal";
    const today = isoDayInTz(now, tz);
    const since = dayStart(now, tz);

    const [session] = await tx.select().from(t.studySessions).where(and(eq(t.studySessions.id, input.sessionId), eq(t.studySessions.userId, userId)));
    if (!session) throw new Error("Session not found");
    if (session.status !== "active") throw new Error("This session was already completed");

    const topicId = input.topicId ?? session.topicId;
    if (input.attempts.length && !topicId) throw new Error("Attempts need a topic");
    let courseId = session.courseId;
    let topic: typeof t.syllabusTopics.$inferSelect | undefined;
    if (topicId) {
      [topic] = await tx.select().from(t.syllabusTopics).where(and(eq(t.syllabusTopics.id, topicId), eq(t.syllabusTopics.userId, userId)));
      if (!topic) throw new Error("Topic not found");
      courseId = topic.courseId;
    }

    const minutes = Math.max(0, Math.min(600, Math.round(input.focusedMinutes)));
    await tx
      .update(t.studySessions)
      .set({ status: "completed", endedAt: now, focusedMinutes: minutes, topicId: topicId ?? null, courseId, notes: input.notes ?? null })
      .where(eq(t.studySessions.id, session.id));

    const summary: SessionSummary = {
      sessionId: session.id,
      xp: [],
      xpTotal: 0,
      tokens: [],
      masteryBefore: { band: "not_enough_evidence", score: null },
      masteryAfter: null,
      coverageBefore: null,
      coverageAfter: null,
      growth: [],
      plant: null,
      achievements: [],
      nextReviewOn: null,
      care: [],
      mistakesCorrected: 0,
    };
    const addXp = async (e: Parameters<typeof recordXp>[2]) => {
      const row = await recordXp(tx, userId, e);
      if (row) {
        summary.xp.push({ amount: row.amount, reason: row.reason });
        summary.xpTotal += row.amount;
      }
    };
    const addTokens = async (e: Parameters<typeof recordTokens>[2]) => {
      const row = await recordTokens(tx, userId, e);
      if (row) summary.tokens.push({ amount: row.amount, reason: row.reason });
    };
    const achievements: AchievementKey[] = [];

    let independentCorrectMedHard = 0;
    let independentCorrectAny = 0;

    if (topic) {
      const before = await recomputeMastery(tx, userId, topic.id, now);
      summary.masteryBefore = { band: before.band, score: before.score };

      // Attempts + per-attempt XP (anti-farming context from the ledger and attempt history).
      const easyRows = await tx
        .select({ n: sql<number>`count(*)::int` })
        .from(t.xpTransactions)
        .where(and(eq(t.xpTransactions.userId, userId), eq(t.xpTransactions.topicId, topic.id), eq(t.xpTransactions.sourceType, "attempt_easy"), gte(t.xpTransactions.createdAt, since)));
      let easyAwardsToday = Number(easyRows[0]?.n ?? 0);
      let effort = 0;

      // Evidence history before this session (for retrieval / new-learning care resources).
      const [hist] = await tx
        .select({
          total: sql<number>`count(*)::int`,
          earlierDays: sql<number>`count(*) filter (where ${t.questionAttempts.attemptedAt} < ${since.toISOString()}::timestamptz)::int`,
        })
        .from(t.questionAttempts)
        .where(and(eq(t.questionAttempts.userId, userId), eq(t.questionAttempts.topicId, topic.id)));
      const hadEvidenceBefore = Number(hist?.total ?? 0) > 0;
      const hadEvidenceEarlierDay = Number(hist?.earlierDays ?? 0) > 0;
      let correctAny = 0;

      for (const [i, a] of input.attempts.entries()) {
        if (![1, 2, 3].includes(a.difficulty)) throw new Error("Difficulty must be 1–3");
        const attemptedAt = new Date(now.getTime() + i); // keep order stable
        let questionId: string | null = null;
        let lastCorrect: Date | null = null;
        if (a.questionId) {
          const [q] = await tx.select().from(t.practiceQuestions).where(and(eq(t.practiceQuestions.id, a.questionId), eq(t.practiceQuestions.userId, userId)));
          if (!q) throw new Error("Question not found");
          if (q.topicId !== topic.id) throw new Error("Question belongs to a different topic");
          questionId = q.id;
          const [prev] = await tx
            .select({ at: t.questionAttempts.attemptedAt })
            .from(t.questionAttempts)
            .where(and(eq(t.questionAttempts.questionId, q.id), eq(t.questionAttempts.correct, true), lt(t.questionAttempts.attemptedAt, attemptedAt)))
            .orderBy(desc(t.questionAttempts.attemptedAt))
            .limit(1);
          lastCorrect = prev?.at ?? null;
        }
        const [row] = await tx
          .insert(t.questionAttempts)
          .values({ userId, sessionId: session.id, questionId, topicId: topic.id, correct: a.correct, difficulty: a.difficulty, hintLevel: a.hintLevel, attemptedAt })
          .returning();
        if (a.correct) correctAny++;
        if (a.correct && a.hintLevel === "none") {
          independentCorrectAny++;
          if (a.difficulty >= 2) independentCorrectMedHard++;
        }
        if (!a.correct && a.mistake?.description) {
          await tx.insert(t.mistakeRecords).values({ userId, attemptId: row.id, topicId: topic.id, category: a.mistake.category || "other", description: a.mistake.description });
        }
        const award = xpForAttempt(
          { correct: a.correct, difficulty: a.difficulty, hintLevel: a.hintLevel, attemptedAt },
          { lastCorrectSameQuestionAt: lastCorrect, topicBandBefore: before.band, easyAwardsToday, effortAwardsThisSession: effort },
        );
        if (award.amount > 0) {
          if (award.rule === "effort") effort++;
          if (a.difficulty === 1 && a.correct) easyAwardsToday++;
          await addXp({
            amount: award.amount,
            rule: award.rule,
            reason: award.reason,
            sourceType: a.difficulty === 1 && a.correct ? "attempt_easy" : "attempt",
            sourceId: row.id,
            courseId,
            topicId: topic.id,
            idempotencyKey: `attempt:${row.id}`,
          });
        }
      }

      const after = await recomputeMastery(tx, userId, topic.id, now);
      summary.masteryAfter = after;

      // Coverage (separate system): auto-advance from evidence; Nadia's explicit choice wins.
      const [cov] = await tx.select().from(t.topicCoverage).where(eq(t.topicCoverage.topicId, topic.id));
      const covBefore = (cov?.state ?? "not_started") as CoverageState;
      let covAfter = autoAdvanceCoverage(covBefore, { loggedAttempts: input.attempts.length, independentCorrectMedHard, studiedMinutes: minutes });
      let setBy = "system";
      if (input.coverage && COVERAGE_ORDER.includes(input.coverage)) {
        covAfter = input.coverage;
        setBy = "user";
      }
      if (covAfter !== covBefore || !cov) {
        await tx
          .insert(t.topicCoverage)
          .values({ userId, topicId: topic.id, state: covAfter, setBy, updatedAt: now })
          .onConflictDoUpdate({ target: t.topicCoverage.topicId, set: { state: covAfter, setBy, updatedAt: now } });
      }
      summary.coverageBefore = covBefore;
      summary.coverageAfter = covAfter;
      const reachedTested =
        COVERAGE_ORDER.indexOf(covAfter) >= COVERAGE_ORDER.indexOf("independently_tested") &&
        COVERAGE_ORDER.indexOf(covBefore) < COVERAGE_ORDER.indexOf("independently_tested") &&
        independentCorrectMedHard > 0; // must be earned by evidence, not by picking a state

      if (input.confidence != null) {
        const c = Math.round(input.confidence);
        if (c < 1 || c > 5) throw new Error("Confidence is 1–5");
        await tx.insert(t.confidenceRatings).values({ userId, topicId: topic.id, rating: c, createdAt: now });
      }

      // Spaced review schedule
      let reviewDone = false;
      if (input.attempts.length) {
        const independentRate = independentCorrectAny / input.attempts.length;
        const [prev] = await tx.select().from(t.reviewSchedules).where(eq(t.reviewSchedules.topicId, topic.id));
        reviewDone = !!prev && prev.dueOn <= today && correctAny > 0;
        const nr = nextReview(prev ?? null, independentRate >= 0.6, today);
        await tx
          .insert(t.reviewSchedules)
          .values({ userId, topicId: topic.id, intervalDays: nr.intervalDays, dueOn: nr.dueOn, consecutiveSuccesses: nr.consecutiveSuccesses, lastReviewedAt: now })
          .onConflictDoUpdate({
            target: t.reviewSchedules.topicId,
            set: { intervalDays: nr.intervalDays, dueOn: nr.dueOn, consecutiveSuccesses: nr.consecutiveSuccesses, lastReviewedAt: now },
          });
        summary.nextReviewOn = nr.dueOn;
      }

      // Tokens
      if (reachedTested) {
        await addTokens({ amount: TOKEN_RULES.topicIndependentlyTested, rule: "topic_tested", reason: `${topic.code ?? ""} ${topic.title}: independently tested`.trim(), sourceType: "topic", sourceId: topic.id, idempotencyKey: `tested:${topic.id}` });
        achievements.push("first_tested");
      }
      const steps = bandRank(after.band) - Math.max(bandRank(before.band), bandRank("emerging"));
      if (steps > 0 && bandRank(after.band) >= bandRank("developing")) {
        await addTokens({ amount: steps * TOKEN_RULES.masteryBandUpPerStep, rule: "mastery_up", reason: `Mastery reached ${BAND_LABEL[after.band]}`, sourceType: "topic", sourceId: topic.id, idempotencyKey: `band:${topic.id}:${after.band}` });
      }
      if (after.band === "secure") achievements.push("first_secure");
      if (independentCorrectAny > 0) achievements.push("first_independent");

      // Care resources (water / light / nutrients): earned by evidence, applied by Nadia in the Conservatory.
      const care = careForSession({
        independentCorrectMedHard,
        retrievalCorrect: hadEvidenceEarlierDay ? correctAny : 0,
        reviewDone,
        firstCorrectOnTopic: !hadEvidenceBefore && correctAny > 0,
        coverageAdvanced: setBy === "system" && COVERAGE_ORDER.indexOf(covAfter) > COVERAGE_ORDER.indexOf(covBefore) && input.attempts.length > 0,
      });
      for (const c of care) {
        const row = await recordCare(tx, userId, { ...c, sourceType: "study_session", sourceId: session.id, idempotencyKey: `care:${session.id}:${c.resource}` });
        if (row) summary.care.push({ resource: c.resource, amount: c.amount, reason: c.reason });
      }

      // Milestone plant growth — only from real academic events
      if (courseId) {
        const plantRow = await activePlantForCourse(tx, userId, courseId);
        if (plantRow) {
          const stageBefore = plantRow.plant.stage;
          let pts = plantRow.plant.growthPoints;
          let stage = stageBefore;
          const awards = growthForSession({ bandBefore: before.band, bandAfter: after.band, coverageReachedIndependentlyTested: reachedTested }).map((g) => ({
            ...g,
            key: g.eventType === "topic_tested" ? `growth:tested:${topic!.id}` : `growth:band:${topic!.id}:${after.band}`,
          }));
          // New leaf: an earlier mistake on this topic, now followed by an independent correct answer.
          if (independentCorrectAny > 0) {
            const open = await tx
              .select()
              .from(t.mistakeRecords)
              .where(and(eq(t.mistakeRecords.userId, userId), eq(t.mistakeRecords.topicId, topic.id), eq(t.mistakeRecords.resolved, false), lt(t.mistakeRecords.createdAt, session.startedAt)));
            for (const m of open.slice(0, GROWTH_RULES.newLeafCapPerSession)) {
              await tx.update(t.mistakeRecords).set({ resolved: true }).where(eq(t.mistakeRecords.id, m.id));
              summary.mistakesCorrected++;
              awards.push({ points: GROWTH_RULES.newLeafPerCorrectedMistake, eventType: "new_leaf", reason: "New leaf: you corrected an earlier mistake on this topic", key: `growth:newleaf:${m.id}` });
            }
          }
          for (const g of awards) {
            const r = await growPlant(tx, userId, plantRow.plant.id, { points: g.points, eventType: g.eventType, reason: g.reason, sourceType: "study_session", sourceId: session.id, idempotencyKey: g.key });
            if (r) {
              summary.growth.push({ points: g.points, reason: g.reason });
              pts = r.points;
              stage = r.stage;
            }
          }
          summary.plant = { name: plantRow.plant.nickname ?? plantRow.species.scientificName, stageBefore: STAGES[stageBefore], stageAfter: STAGES[stage], points: pts, advanced: stage > stageBefore };
          if (stage > stageBefore) achievements.push("first_stage");
        }
      }
    }

    // Session XP + token (capped per day)
    const sessionXpToday = await tx
      .select({ s: sql<number>`coalesce(sum(${t.xpTransactions.amount}),0)::int` })
      .from(t.xpTransactions)
      .where(and(eq(t.xpTransactions.userId, userId), eq(t.xpTransactions.sourceType, "study_session"), gte(t.xpTransactions.createdAt, since)));
    const sx = xpForSession(minutes, Number(sessionXpToday[0]?.s ?? 0));
    await addXp({ amount: sx.amount, rule: sx.rule, reason: sx.reason, sourceType: "study_session", sourceId: session.id, courseId, topicId: topicId ?? null, idempotencyKey: `session:${session.id}` });
    if (minutes >= TOKEN_RULES.focusSessionMinMinutes) {
      const [n] = await tx
        .select({ n: sql<number>`count(*)::int` })
        .from(t.botanicalTokenTransactions)
        .where(and(eq(t.botanicalTokenTransactions.userId, userId), eq(t.botanicalTokenTransactions.rule, "focus_session"), gte(t.botanicalTokenTransactions.createdAt, since)));
      if (Number(n?.n ?? 0) < TOKEN_RULES.focusSessionDailyMax)
        await addTokens({ amount: TOKEN_RULES.focusSession, rule: "focus_session", reason: `${minutes}-minute focus session`, sourceType: "study_session", sourceId: session.id, idempotencyKey: `session-token:${session.id}` });
    }

    // Task
    if (session.taskId && input.markTaskDone !== false) {
      await tx.update(t.studyTasks).set({ status: "done", completedAt: now }).where(and(eq(t.studyTasks.id, session.taskId), eq(t.studyTasks.userId, userId)));
    }

    // Achievements
    achievements.push("first_session");
    const weekAgo = new Date(now.getTime() - 7 * 86_400_000);
    const [wk] = await tx
      .select({ n: sql<number>`count(*)::int` })
      .from(t.studySessions)
      .where(and(eq(t.studySessions.userId, userId), eq(t.studySessions.status, "completed"), gte(t.studySessions.endedAt, weekAgo), ne(t.studySessions.focusedMinutes, 0)));
    if (Number(wk?.n ?? 0) >= 3) achievements.push("three_sessions_week");
    for (const k of new Set(achievements)) {
      const a = await unlockAchievement(tx, userId, k);
      if (a) {
        summary.achievements.push(a.title);
        summary.tokens.push({ amount: TOKEN_RULES.achievement, reason: `Achievement: ${a.title}` });
      }
    }

    return summary;
  });
}

export async function abandonSession(db: Db, userId: string, sessionId: string) {
  await db
    .update(t.studySessions)
    .set({ status: "abandoned", endedAt: new Date() })
    .where(and(eq(t.studySessions.id, sessionId), eq(t.studySessions.userId, userId), eq(t.studySessions.status, "active")));
}

export async function rateConfidence(db: Db, userId: string, topicId: string, rating: number, note?: string) {
  if (rating < 1 || rating > 5) throw new Error("Confidence is 1–5");
  const [topic] = await db.select().from(t.syllabusTopics).where(and(eq(t.syllabusTopics.id, topicId), eq(t.syllabusTopics.userId, userId)));
  if (!topic) throw new Error("Topic not found");
  await db.insert(t.confidenceRatings).values({ userId, topicId, rating: Math.round(rating), note: note ?? null });
}

export async function setCoverage(db: Db, userId: string, topicId: string, state: CoverageState) {
  if (!COVERAGE_ORDER.includes(state)) throw new Error("Unknown coverage state");
  const [topic] = await db.select().from(t.syllabusTopics).where(and(eq(t.syllabusTopics.id, topicId), eq(t.syllabusTopics.userId, userId)));
  if (!topic) throw new Error("Topic not found");
  await db
    .insert(t.topicCoverage)
    .values({ userId, topicId, state, setBy: "user" })
    .onConflictDoUpdate({ target: t.topicCoverage.topicId, set: { state, setBy: "user", updatedAt: new Date() } });
}
