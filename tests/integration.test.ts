/**
 * End-to-end over a real Postgres (PGlite) with the real migrations:
 * import → study session with independent correct answers → XP ledger →
 * mastery evidence → saved plant growth event. Plus DB-level guarantees.
 */
import { beforeAll, describe, expect, it } from "vitest";
import { and, eq, sql } from "drizzle-orm";
import { createMemoryDb, type Db } from "@/db/create";
import * as t from "@/db/schema";
import { importFall2026 } from "@/server/import/fall2026";
import { completeSession, startSession } from "@/server/study";
import { buildTodayPlan } from "@/server/planner";
import { courseGrades, saveResult } from "@/server/grades";
import { applyCare, tokenBalance } from "@/server/greenhouse";
import { careBalances } from "@/server/ledger";

let db: Db;
let userId: string;

async function newUser(email: string) {
  const r = await db.execute(sql`insert into auth.users (email) values (${email}) returning id`);
  return (r as unknown as { rows: { id: string }[] }).rows[0].id;
}

beforeAll(async () => {
  db = await createMemoryDb();
  userId = await newUser("nadia@example.test");
});

describe("Fall 2026 import", () => {
  it("creates the three real courses with sourced topics, schemes and assessments", async () => {
    const r = await importFall2026(db, userId, { now: new Date("2026-11-13T15:00:00Z") });
    expect(r.coursesCreated.sort()).toEqual(["MATH203", "MATH204", "PHYS204"]);
    expect(r.topics).toBeGreaterThan(60);
    expect(r.questions).toBeGreaterThan(200);

    const topics = await db.select().from(t.syllabusTopics).where(eq(t.syllabusTopics.userId, userId));
    expect(topics.every((x) => !!x.sourceRef)).toBe(true);
    expect(new Set(topics.map((x) => x.status))).toEqual(new Set(["confirmed", "unverified"]));
    const prereqs = await db.select().from(t.topicPrerequisites).where(eq(t.topicPrerequisites.userId, userId));
    expect(prereqs.every((p) => p.status === "ai_proposed" || p.status === "suggested_prerequisite")).toBe(true);

    // Dates now come from the user-provided confirmed exam schedule.
    const finals = await db.select().from(t.assessments).where(and(eq(t.assessments.userId, userId), eq(t.assessments.kind, "final")));
    const byTitle = finals.map((f) => ({ src: f.sourceRef, due: f.dueAt, status: f.dateStatus }));
    expect(byTitle.every((f) => f.due !== null && f.status === "confirmed")).toBe(true);
    expect(finals.map(f => f.dueAt?.toISOString()).sort()).toEqual(["2026-12-10T00:00:00.000Z", "2026-12-12T00:00:00.000Z", "2026-12-19T00:00:00.000Z"]);
  });

  it("marks topics from weeks already taught as Introduced (from the schedule), later ones Not started", async () => {
    const cov = await db
      .select({ state: t.topicCoverage.state, week: t.syllabusTopics.week })
      .from(t.topicCoverage)
      .innerJoin(t.syllabusTopics, eq(t.topicCoverage.topicId, t.syllabusTopics.id))
      .where(eq(t.topicCoverage.userId, userId));
    expect(cov.filter((c) => c.week === 1).every((c) => c.state === "introduced")).toBe(true);
    expect(cov.filter((c) => c.week === 12).every((c) => c.state === "not_started")).toBe(true);
  });

  it("is idempotent", async () => {
    const r = await importFall2026(db, userId);
    expect(r.coursesCreated).toEqual([]);
    expect(r.coursesSkipped).toHaveLength(3);
  });

  it("imports recorded PHYS scores as unverified, and missing scores are not zeros", async () => {
    const [phys] = await db.select().from(t.courses).where(and(eq(t.courses.userId, userId), eq(t.courses.code, "PHYS204")));
    const g = await courseGrades(db, userId, phys.id);
    expect(g.analysis.unrecordedPastDue).toBe(6); // quizzes 3–7 + assignment 2
    // Option B eligible from the real midterm (72.4% ≥ 30%)
    expect(g.analysis.schemes.find((s) => s.name.startsWith("Option B"))?.eligibility).toBe("eligible");
    const results = await db.select().from(t.assessmentResults).where(eq(t.assessmentResults.userId, userId));
    expect(results.every((x) => x.provenance === "imported" && x.verified === false)).toBe(true);
  });

  it("creates one greenhouse zone per course with a non-excluded starter", async () => {
    const zones = await db.select().from(t.greenhouseZones).where(eq(t.greenhouseZones.userId, userId));
    expect(zones).toHaveLength(3);
    const plants = await db.select().from(t.ownedPlants).where(eq(t.ownedPlants.userId, userId));
    expect(plants).toHaveLength(3);
  });
});

describe("study session → XP → mastery → plant growth", () => {
  it("wires a real session end to end", async () => {
    const [phys] = await db.select().from(t.courses).where(and(eq(t.courses.userId, userId), eq(t.courses.code, "PHYS204")));
    const [topic] = await db
      .select()
      .from(t.syllabusTopics)
      .where(and(eq(t.syllabusTopics.courseId, phys.id), eq(t.syllabusTopics.level, "topic"), eq(t.syllabusTopics.title, "Free fall")));
    expect(topic).toBeTruthy();

    const s = await startSession(db, userId, { courseId: phys.id, topicId: topic.id, mode: "25", plannedMinutes: 25 });
    const summary = await completeSession(db, userId, {
      sessionId: s.id,
      focusedMinutes: 25,
      attempts: [
        { correct: true, difficulty: 2, hintLevel: "none" },
        { correct: true, difficulty: 3, hintLevel: "none" },
        { correct: true, difficulty: 2, hintLevel: "hint" },
        { correct: false, difficulty: 2, hintLevel: "none", mistake: { category: "sign", description: "Took g as positive upward" } },
      ],
      confidence: 3,
      now: new Date("2026-11-13T20:00:00Z"),
    });

    // XP: 6 + 10 + 3 + 1 (effort) + 5 (25 min)
    expect(summary.xpTotal).toBe(25);
    const xp = await db.select().from(t.xpTransactions).where(eq(t.xpTransactions.userId, userId));
    expect(xp.reduce((a, r) => a + r.amount, 0)).toBe(25);
    expect(xp.every((r) => r.rule && r.reason && r.idempotencyKey)).toBe(true);

    // Mastery evidence persisted (4 attempts → estimate exists, capped below secure: no spaced retention)
    const [m] = await db.select().from(t.topicMastery).where(eq(t.topicMastery.topicId, topic.id));
    expect(m.attemptCount).toBe(4);
    expect(m.score).not.toBeNull();
    expect(m.band).not.toBe("secure");

    // Coverage advanced separately; confidence stored separately
    const [cov] = await db.select().from(t.topicCoverage).where(eq(t.topicCoverage.topicId, topic.id));
    expect(cov.state).toBe("independently_tested");
    const conf = await db.select().from(t.confidenceRatings).where(eq(t.confidenceRatings.topicId, topic.id));
    expect(conf[0].rating).toBe(3);
    const mistakes = await db.select().from(t.mistakeRecords).where(eq(t.mistakeRecords.topicId, topic.id));
    expect(mistakes).toHaveLength(1);

    // Care resources earned from the evidence: 2 independent medium/hard → nutrients; first correct work → light
    expect(Object.fromEntries(summary.care.map((c) => [c.resource, c.amount]))).toEqual({ nutrients: 2, light: 2 });
    expect(await careBalances(db, userId)).toEqual({ water: 0, light: 2, nutrients: 2 });

    // Real, saved milestone growth events (topic tested + first mastery estimate)
    const zone = await db.select().from(t.greenhouseZones).where(eq(t.greenhouseZones.courseId, phys.id));
    const [plant0] = await db.select().from(t.ownedPlants).where(eq(t.ownedPlants.zoneId, zone[0].id));
    const events0 = await db.select().from(t.plantGrowthEvents).where(eq(t.plantGrowthEvents.plantId, plant0.id));
    expect(events0.some((e) => e.eventType === "topic_tested")).toBe(true);
    expect(summary.plant?.name).toMatch(/melanochrysum/);

    // Tending: apply the earned nutrients and light → saved growth events, plant advances
    await applyCare(db, userId, plant0.id, "nutrients");
    await applyCare(db, userId, plant0.id, "nutrients");
    const r = await applyCare(db, userId, plant0.id, "light");
    expect(r.stage).toBeGreaterThanOrEqual(1);
    // cannot tend with resources that were never earned
    await expect(applyCare(db, userId, plant0.id, "water")).rejects.toThrow(/No water yet/);
    await expect(applyCare(db, userId, plant0.id, "nutrients")).rejects.toThrow(/No nutrients yet/);
    await expect(
      db.insert(t.careResourceTransactions).values({ userId, resource: "water", amount: -1, rule: "x", reason: "x", sourceType: "x", idempotencyKey: "cheat" }),
    ).rejects.toThrow();
    const events = await db.select().from(t.plantGrowthEvents).where(eq(t.plantGrowthEvents.plantId, plant0.id));
    const [plant] = await db.select().from(t.ownedPlants).where(eq(t.ownedPlants.id, plant0.id));
    expect(plant.growthPoints).toBe(events.reduce((a, e) => a + e.points, 0));
    expect(events.filter((e) => e.eventType.startsWith("care_"))).toHaveLength(3);

    // Review scheduled
    const [rev] = await db.select().from(t.reviewSchedules).where(eq(t.reviewSchedules.topicId, topic.id));
    expect(rev.dueOn > "2026-11-13").toBe(true);

    // tokens are positive and auditable
    expect(await tokenBalance(db, userId)).toBeGreaterThan(0);
  });

  it("correcting an earlier mistake grows a new leaf and earns water for recall", async () => {
    const [m] = await db.select().from(t.mistakeRecords).where(eq(t.mistakeRecords.userId, userId));
    const s = await startSession(db, userId, { topicId: m.topicId, mode: "15" });
    // backdate the session start so the mistake clearly predates it
    const r = await completeSession(db, userId, {
      sessionId: s.id,
      focusedMinutes: 12,
      attempts: [{ correct: true, difficulty: 2, hintLevel: "none" }],
      now: new Date(Date.now() + 2 * 86_400_000),
    });
    expect(r.mistakesCorrected).toBe(1);
    expect(r.growth.some((g) => /New leaf/.test(g.reason))).toBe(true);
    expect(r.care.find((c) => c.resource === "water")?.amount).toBeGreaterThanOrEqual(1);
    const [after] = await db.select().from(t.mistakeRecords).where(eq(t.mistakeRecords.id, m.id));
    expect(after.resolved).toBe(true);
  });

  it("cannot complete the same session twice (no double XP)", async () => {
    const [s] = await db.select().from(t.studySessions).where(and(eq(t.studySessions.userId, userId), eq(t.studySessions.status, "completed")));
    await expect(completeSession(db, userId, { sessionId: s.id, focusedMinutes: 25, attempts: [{ correct: true, difficulty: 3, hintLevel: "none" }] })).rejects.toThrow(/already completed/);
  });

  it("repeating a recently solved question earns no XP", async () => {
    const [q] = await db.select().from(t.practiceQuestions).where(eq(t.practiceQuestions.userId, userId)).limit(1);
    const s1 = await startSession(db, userId, { topicId: q.topicId, courseId: q.courseId, mode: "15" });
    const r1 = await completeSession(db, userId, { sessionId: s1.id, focusedMinutes: 5, attempts: [{ questionId: q.id, correct: true, difficulty: 2, hintLevel: "none" }], now: new Date("2026-11-13T21:00:00Z") });
    expect(r1.xpTotal).toBe(6);
    const s2 = await startSession(db, userId, { topicId: q.topicId, courseId: q.courseId, mode: "15" });
    const r2 = await completeSession(db, userId, { sessionId: s2.id, focusedMinutes: 5, attempts: [{ questionId: q.id, correct: true, difficulty: 2, hintLevel: "none" }], now: new Date("2026-11-13T21:30:00Z") });
    expect(r2.xpTotal).toBe(0);
  });
});

describe("database guarantees", () => {
  it("rejects excluded DOPA species at the database level", async () => {
    await expect(
      db.insert(t.plantSpecies).values({ slug: "x", scientificName: "Alocasia Venom", commonName: "x", genus: "Alocasia", rarityTier: "dewleaf", description: "x", art: {} }),
    ).rejects.toThrow();
    await expect(
      db.insert(t.plantSpecies).values({ slug: "monstera-albo", scientificName: "Monstera deliciosa", commonName: "x", genus: "Monstera", rarityTier: "dewleaf", description: "x", art: {} }),
    ).rejects.toThrow();
  });

  it("plants can never lose stages or points", async () => {
    const [plant] = await db.select().from(t.ownedPlants).where(eq(t.ownedPlants.userId, userId)).orderBy(sql`growth_points desc`).limit(1);
    await expect(db.update(t.ownedPlants).set({ stage: 0, growthPoints: 0 }).where(eq(t.ownedPlants.id, plant.id))).rejects.toThrow();
  });

  it("XP and growth ledgers are append-only", async () => {
    await expect(db.update(t.xpTransactions).set({ amount: 999 }).where(eq(t.xpTransactions.userId, userId))).rejects.toThrow();
    await expect(db.delete(t.plantGrowthEvents).where(eq(t.plantGrowthEvents.userId, userId))).rejects.toThrow();
  });

  it("token balance cannot go negative", async () => {
    await expect(
      db.insert(t.botanicalTokenTransactions).values({ userId, amount: -10_000, rule: "x", reason: "x", sourceType: "x", idempotencyKey: "neg" }),
    ).rejects.toThrow();
  });

  it("RLS policies isolate users (as the authenticated role)", async () => {
    const other = await newUser("someone@example.test");
    await importFall2026(db, other);
    const rows = await db.transaction(async (tx) => {
      await tx.execute(sql`select set_config('request.jwt.claim.sub', ${userId}, true)`);
      await tx.execute(sql`set local role authenticated`);
      const r = await tx.execute(sql`select distinct user_id from courses`);
      return (r as unknown as { rows: { user_id: string }[] }).rows;
    });
    expect(rows).toEqual([{ user_id: userId }]);
  });
});

describe("planner + grades services", () => {
  it("builds today's plan with exactly-sourced reasons, idempotently", async () => {
    const plan1 = await buildTodayPlan(db, userId, new Date("2026-11-13T15:00:00Z"));
    expect(plan1.length).toBeGreaterThanOrEqual(3);
    expect(plan1.every((p) => p.reason)).toBe(true);
    const plan2 = await buildTodayPlan(db, userId, new Date("2026-11-13T16:00:00Z"));
    expect(plan2.map((p) => p.id).sort()).toEqual(plan1.map((p) => p.id).sort());
  });

  it("marking a task done does not refill the day; tomorrow is planned fresh", async () => {
    const day = new Date("2026-11-20T15:00:00Z");
    const before = await buildTodayPlan(db, userId, day);
    const open = before.filter((x) => x.status === "planned");
    expect(open.length).toBeGreaterThan(0);
    // Done, then reload the plan twice the same day: nothing new is added.
    await db.update(t.studyTasks).set({ status: "done" }).where(eq(t.studyTasks.id, open[0].id));
    const after = await buildTodayPlan(db, userId, new Date("2026-11-20T16:00:00Z"));
    const again = await buildTodayPlan(db, userId, new Date("2026-11-20T17:00:00Z"));
    expect(after.map((x) => x.id).sort()).toEqual(before.map((x) => x.id).sort());
    expect(again.map((x) => x.id).sort()).toEqual(before.map((x) => x.id).sort());
    // Undo restores exactly the original day, with no overflow pushed to tomorrow.
    await db.update(t.studyTasks).set({ status: "planned" }).where(eq(t.studyTasks.id, open[0].id));
    const undone = await buildTodayPlan(db, userId, new Date("2026-11-20T18:00:00Z"));
    expect(undone.filter((x) => x.status === "planned").map((x) => x.id).sort()).toEqual(open.map((x) => x.id).sort());
    // The next day gets a fresh plan.
    const [p] = await db.select().from(t.profiles).where(eq(t.profiles.id, userId));
    expect(p.planGeneratedOn).toBe("2026-11-20");
    await buildTodayPlan(db, userId, new Date("2026-11-21T15:00:00Z"));
    const [p2] = await db.select().from(t.profiles).where(eq(t.profiles.id, userId));
    expect(p2.planGeneratedOn).toBe("2026-11-21");
  });

  it("missed tasks roll forward without penalty", async () => {
    const plan = await buildTodayPlan(db, userId, new Date("2026-11-13T15:00:00Z"));
    const next = await buildTodayPlan(db, userId, new Date("2026-11-15T15:00:00Z"));
    const carried = next.filter((x) => plan.some((p) => p.id === x.id));
    expect(carried.length).toBeGreaterThan(0);
    expect(carried.every((c) => c.rescheduledCount >= 1 && c.plannedFor === "2026-11-15")).toBe(true);
  });

  it("saving a grade marks it verified and grows the course plant once", async () => {
    const [m203] = await db.select().from(t.courses).where(and(eq(t.courses.userId, userId), eq(t.courses.code, "MATH203")));
    const [mid] = await db.select().from(t.assessments).where(and(eq(t.assessments.courseId, m203.id), eq(t.assessments.kind, "midterm")));
    await saveResult(db, userId, mid.id, { score: 78, maxPoints: 100, status: "graded" });
    await saveResult(db, userId, mid.id, { score: 80, maxPoints: 100, status: "graded" });
    const events = await db.select().from(t.plantGrowthEvents).where(and(eq(t.plantGrowthEvents.userId, userId), eq(t.plantGrowthEvents.eventType, "assessment_recorded")));
    expect(events).toHaveLength(1);
    const g = await courseGrades(db, userId, m203.id);
    expect(g.analysis.gradedToDate).toBeCloseTo(80, 6);
  });
});
