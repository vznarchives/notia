import { and, asc, eq, inArray } from "drizzle-orm";
import type { Db } from "@/db/create";
import * as t from "@/db/schema";
import { analyzeCourse, letterFor, minForLetter, solveNeeded, type GradeItem, type ResultStatus, type Scheme } from "@/domain/grades";
import { bandRank, type MasteryBand } from "@/domain/mastery";
import { GROWTH_RULES } from "@/domain/rewards";
import { activePlantForCourse, growPlant } from "./greenhouse";
import { unlockAchievement } from "./ledger";

const STATUSES: ResultStatus[] = ["graded", "no_score_recorded", "excused", "missed_zero"];

async function ownCourse(db: Db, userId: string, courseId: string) {
  const [c] = await db.select().from(t.courses).where(and(eq(t.courses.id, courseId), eq(t.courses.userId, userId)));
  if (!c) throw new Error("Course not found");
  return c;
}

export async function loadGradeModel(db: Db, userId: string, courseId: string) {
  const course = await ownCourse(db, userId, courseId);
  const schemes = await db.select().from(t.gradingSchemes).where(and(eq(t.gradingSchemes.courseId, courseId), eq(t.gradingSchemes.userId, userId))).orderBy(asc(t.gradingSchemes.position));
  const components = schemes.length
    ? await db.select().from(t.gradeComponents).where(inArray(t.gradeComponents.schemeId, schemes.map((s) => s.id))).orderBy(asc(t.gradeComponents.createdAt))
    : [];
  const assessments = await db.select().from(t.assessments).where(and(eq(t.assessments.courseId, courseId), eq(t.assessments.userId, userId)));
  const results = assessments.length ? await db.select().from(t.assessmentResults).where(inArray(t.assessmentResults.assessmentId, assessments.map((a) => a.id))) : [];
  const resultBy = new Map(results.map((r) => [r.assessmentId, r]));
  assessments.sort((a, b) => (a.dueAt?.getTime() ?? Infinity) - (b.dueAt?.getTime() ?? Infinity) || a.title.localeCompare(b.title, undefined, { numeric: true }));
  return { course, schemes, components, assessments, resultBy };
}

export type GradeModel = Awaited<ReturnType<typeof loadGradeModel>>;

export function toDomain(model: GradeModel): { schemes: Scheme[]; items: GradeItem[] } {
  return {
    schemes: model.schemes.map((s) => ({
      id: s.id,
      name: s.name,
      eligibility: s.eligibility ?? null,
      components: model.components
        .filter((c) => c.schemeId === s.id)
        .map((c) => ({
          categoryKey: c.categoryKey,
          name: c.name,
          weight: c.weight,
          expectedCount: c.expectedCount,
          dropLowest: c.dropLowest,
          isBonus: c.isBonus,
          minRequiredPct: c.minRequiredPct,
          projectionGroup: model.assessments.some((a) => a.categoryKey === c.categoryKey && (a.kind === "midterm" || a.kind === "final"))
            ? ("exam" as const)
            : ("coursework" as const),
        })),
    })),
    items: model.assessments.map((a) => {
      const r = model.resultBy.get(a.id);
      return {
        id: a.id,
        title: a.title,
        categoryKey: a.categoryKey,
        dueAt: a.dueAt,
        result: r ? { score: r.score, maxPoints: r.maxPoints, status: r.status as ResultStatus } : null,
      };
    }),
  };
}

/** Academic readiness for the exams still ahead — judged from evidence, independent of the grade maths. */
export async function readinessFor(db: Db, userId: string, courseId: string) {
  const exams = await db
    .select()
    .from(t.assessments)
    .where(and(eq(t.assessments.courseId, courseId), eq(t.assessments.userId, userId), inArray(t.assessments.kind, ["midterm", "final"])));
  const graded = new Set(
    (exams.length ? await db.select().from(t.assessmentResults).where(inArray(t.assessmentResults.assessmentId, exams.map((e) => e.id))) : [])
      .filter((r) => r.status === "graded")
      .map((r) => r.assessmentId),
  );
  const upcoming = exams.filter((e) => !graded.has(e.id));
  const topicIds = upcoming.length
    ? [...new Set((await db.select().from(t.assessmentTopics).where(inArray(t.assessmentTopics.assessmentId, upcoming.map((e) => e.id)))).map((x) => x.topicId))]
    : [];
  if (!topicIds.length) return { topics: 0, secureOrProficient: 0, developing: 0, noEvidence: 0, covered: 0, label: "No upcoming exam topics", tone: "neutral" as const };
  const mastery = await db.select().from(t.topicMastery).where(inArray(t.topicMastery.topicId, topicIds));
  const coverage = await db.select().from(t.topicCoverage).where(inArray(t.topicCoverage.topicId, topicIds));
  const mBy = new Map(mastery.map((m) => [m.topicId, m.band as MasteryBand]));
  let strong = 0;
  let developing = 0;
  let noEvidence = 0;
  for (const id of topicIds) {
    const b = mBy.get(id) ?? "not_enough_evidence";
    if (b === "not_enough_evidence") noEvidence++;
    else if (bandRank(b) >= bandRank("proficient")) strong++;
    else developing++;
  }
  const covered = coverage.filter((c) => ["practised", "independently_tested", "completed"].includes(c.state)).length;
  const n = topicIds.length;
  let label: string;
  let tone: "neutral" | "good" | "building";
  if (noEvidence / n > 0.5) {
    label = "Not enough evidence yet to judge readiness";
    tone = "neutral";
  } else if (strong / n >= 0.7) {
    label = "Evidence suggests you're on track";
    tone = "good";
  } else {
    label = "Building — several examinable topics still need practice";
    tone = "building";
  }
  return { topics: n, secureOrProficient: strong, developing, noEvidence, covered, label, tone };
}

export async function courseGrades(db: Db, userId: string, courseId: string) {
  const model = await loadGradeModel(db, userId, courseId);
  const { schemes, items } = toDomain(model);
  const analysis = analyzeCourse(schemes, items);
  const scale = model.course.letterScale ?? null;
  const target = model.course.targetPct ?? minForLetter("A", scale) ?? 85;
  const needed = analysis.neededFor(target);
  const aMin = minForLetter("A", scale);
  const pathToA = aMin != null ? analysis.neededFor(aMin) : null;
  const readiness = await readinessFor(db, userId, courseId);
  const now = Date.now();
  const pastDueMissing = model.assessments.filter((a) => a.dueAt && a.dueAt.getTime() < now && !model.resultBy.has(a.id)).map((a) => a.title);

  return {
    model,
    analysis,
    target,
    needed,
    pathToA,
    aMin,
    readiness,
    pastDueMissing,
    letters: {
      gradedToDate: letterFor(analysis.gradedToDate, scale),
      projected: letterFor(analysis.projected, scale),
      secured: letterFor(analysis.secured, scale),
    },
    schemeSummaries: analysis.schemes.map((s) => ({
      id: s.schemeId,
      name: s.name,
      eligibility: s.eligibility,
      eligibilityNote: s.eligibilityNote,
      gradedToDate: s.gradedToDate,
      secured: s.secured,
      remainingWeight: s.remainingWeight,
      maxPossible: s.maxPossible,
      projected: s.projected,
      projectionBasis: s.projectionBasis,
      weightWarning: s.weightWarning,
      needed: solveNeeded(s.finalAt, target),
      components: s.components.map(({ knownPcts: _k, ...c }) => c),
    })),
  };
}

export async function saveResult(
  db: Db,
  userId: string,
  assessmentId: string,
  input: { score: number | null; maxPoints: number; status: ResultStatus },
) {
  if (!STATUSES.includes(input.status)) throw new Error("Unknown status");
  if (!(input.maxPoints > 0)) throw new Error("Out of… must be more than 0");
  if (input.status === "graded") {
    if (input.score == null || !(input.score >= 0)) throw new Error("Enter a score of 0 or more");
    if (input.score > input.maxPoints * 1.5) throw new Error("That score is much higher than the maximum — check it?");
  }
  const [a] = await db.select().from(t.assessments).where(and(eq(t.assessments.id, assessmentId), eq(t.assessments.userId, userId)));
  if (!a) throw new Error("Assessment not found");
  const score = input.status === "graded" ? input.score : null;
  const sourceRef = `Entered by you on ${new Date().toISOString().slice(0, 10)}`;
  await db.transaction(async (rawTx) => {
    const tx = rawTx as unknown as Db;
    await tx
      .insert(t.assessmentResults)
      .values({ userId, assessmentId, score, maxPoints: input.maxPoints, status: input.status, provenance: "manual", verified: true, sourceRef })
      .onConflictDoUpdate({
        target: t.assessmentResults.assessmentId,
        set: { score, maxPoints: input.maxPoints, status: input.status, provenance: "manual", verified: true, sourceRef, recordedAt: new Date() },
      });
    if (input.status === "graded") {
      const plant = await activePlantForCourse(tx, userId, a.courseId);
      if (plant)
        await growPlant(tx, userId, plant.plant.id, {
          points: GROWTH_RULES.assessmentRecorded,
          eventType: "assessment_recorded",
          reason: `Recorded your ${a.title} result`,
          sourceType: "assessment",
          sourceId: a.id,
          idempotencyKey: `growth:result:${a.id}`,
        });
      await unlockAchievement(tx, userId, "grade_entered");
    }
  });
}

export async function confirmImportedResult(db: Db, userId: string, assessmentId: string) {
  await db
    .update(t.assessmentResults)
    .set({ verified: true })
    .where(and(eq(t.assessmentResults.assessmentId, assessmentId), eq(t.assessmentResults.userId, userId)));
}

export async function clearResult(db: Db, userId: string, assessmentId: string) {
  await db.delete(t.assessmentResults).where(and(eq(t.assessmentResults.assessmentId, assessmentId), eq(t.assessmentResults.userId, userId)));
}

export async function updateComponent(
  db: Db,
  userId: string,
  componentId: string,
  patch: { name?: string; weight?: number; expectedCount?: number | null; dropLowest?: number; isBonus?: boolean; minRequiredPct?: number | null },
) {
  const set: Partial<typeof t.gradeComponents.$inferInsert> = {};
  if (patch.name != null) set.name = patch.name.slice(0, 120);
  if (patch.weight != null) {
    if (!(patch.weight >= 0 && patch.weight <= 100)) throw new Error("Weight must be 0–100");
    set.weight = patch.weight;
  }
  if (patch.expectedCount !== undefined) set.expectedCount = patch.expectedCount == null ? null : Math.max(0, Math.round(patch.expectedCount));
  if (patch.dropLowest != null) set.dropLowest = Math.max(0, Math.round(patch.dropLowest));
  if (patch.isBonus != null) set.isBonus = patch.isBonus;
  if (patch.minRequiredPct !== undefined) set.minRequiredPct = patch.minRequiredPct;
  set.sourceRef = "Edited by you";
  await db.update(t.gradeComponents).set(set).where(and(eq(t.gradeComponents.id, componentId), eq(t.gradeComponents.userId, userId)));
}

export async function addComponent(db: Db, userId: string, schemeId: string, input: { categoryKey: string; name: string; weight: number; expectedCount: number | null; dropLowest: number; isBonus: boolean; minRequiredPct: number | null }) {
  const [s] = await db.select().from(t.gradingSchemes).where(and(eq(t.gradingSchemes.id, schemeId), eq(t.gradingSchemes.userId, userId)));
  if (!s) throw new Error("Scheme not found");
  const key = input.categoryKey.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_") || "other";
  await db.insert(t.gradeComponents).values({ userId, schemeId, ...input, categoryKey: key, sourceRef: "Added by you" });
}

export async function deleteComponent(db: Db, userId: string, componentId: string) {
  await db.delete(t.gradeComponents).where(and(eq(t.gradeComponents.id, componentId), eq(t.gradeComponents.userId, userId)));
}

export async function addScheme(db: Db, userId: string, courseId: string, name: string, copyFromSchemeId?: string | null) {
  await ownCourse(db, userId, courseId);
  const existing = await db.select().from(t.gradingSchemes).where(eq(t.gradingSchemes.courseId, courseId));
  const [s] = await db
    .insert(t.gradingSchemes)
    .values({ userId, courseId, name: name.trim() || `Scheme ${existing.length + 1}`, position: existing.length, sourceRef: "Added by you" })
    .returning();
  if (copyFromSchemeId) {
    const comps = await db.select().from(t.gradeComponents).where(and(eq(t.gradeComponents.schemeId, copyFromSchemeId), eq(t.gradeComponents.userId, userId)));
    if (comps.length)
      await db.insert(t.gradeComponents).values(
        comps.map(({ id: _id, createdAt: _c, schemeId: _s, ...c }) => ({ ...c, schemeId: s.id })),
      );
  }
  return s;
}

export async function deleteScheme(db: Db, userId: string, schemeId: string) {
  await db.delete(t.gradingSchemes).where(and(eq(t.gradingSchemes.id, schemeId), eq(t.gradingSchemes.userId, userId)));
}

export async function addAssessment(
  db: Db,
  userId: string,
  courseId: string,
  input: { title: string; categoryKey: string; kind: string; dueAt: Date | null; maxPoints: number },
) {
  await ownCourse(db, userId, courseId);
  if (!input.title.trim()) throw new Error("Give it a name");
  const [row] = await db
    .insert(t.assessments)
    .values({
      userId,
      courseId,
      title: input.title.trim(),
      categoryKey: input.categoryKey,
      kind: input.kind,
      dueAt: input.dueAt,
      dateStatus: input.dueAt ? "confirmed" : "tba",
      maxPoints: input.maxPoints > 0 ? input.maxPoints : 100,
      sourceRef: "Added by you",
    })
    .returning();
  return row;
}

export async function updateAssessment(db: Db, userId: string, assessmentId: string, patch: { title?: string; dueAt?: Date | null; maxPoints?: number; categoryKey?: string }) {
  const set: Partial<typeof t.assessments.$inferInsert> = {};
  if (patch.title) set.title = patch.title.trim();
  if (patch.dueAt !== undefined) {
    set.dueAt = patch.dueAt;
    set.dateStatus = patch.dueAt ? "confirmed" : "tba";
  }
  if (patch.maxPoints != null && patch.maxPoints > 0) set.maxPoints = patch.maxPoints;
  if (patch.categoryKey) set.categoryKey = patch.categoryKey;
  await db.update(t.assessments).set(set).where(and(eq(t.assessments.id, assessmentId), eq(t.assessments.userId, userId)));
}

export async function deleteAssessment(db: Db, userId: string, assessmentId: string) {
  await db.delete(t.assessments).where(and(eq(t.assessments.id, assessmentId), eq(t.assessments.userId, userId)));
}

export async function setCourseTarget(db: Db, userId: string, courseId: string, targetPct: number | null) {
  if (targetPct != null && !(targetPct > 0 && targetPct <= 100)) throw new Error("Target must be 1–100");
  await db.update(t.courses).set({ targetPct }).where(and(eq(t.courses.id, courseId), eq(t.courses.userId, userId)));
}
