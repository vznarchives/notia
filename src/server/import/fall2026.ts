import { FALL_2026_FINALS, finalScheduleSource } from "./fall2026-finals";
import { reconcileLectureTopics } from "./reconcile-lecture-topics";
import fs from "node:fs";
import path from "node:path";
import { and, eq } from "drizzle-orm";
import type { Db } from "@/db/create";
import * as t from "@/db/schema";
import { CROSS_COURSE_PREREQS, DRIVE_ROOT as ORIGINAL_DRIVE_ROOT, FALL_2026_COURSES, TERM } from "./fall2026-data";
import { ensureGreenhouse } from "../greenhouse";
import { teachingWeek } from "../planner";
import { isoDayInTz } from "@/domain/dates";

// Keep the original source provenance while allowing a different local mount.
const DRIVE_ROOT = process.env.NOTIA_COURSE_ROOT || ORIGINAL_DRIVE_ROOT;

export interface ImportReport {
  driveReadable: boolean;
  driveNote: string;
  coursesCreated: string[];
  coursesSkipped: string[];
  topics: number;
  questions: number;
  assessments: number;
  importedResults: number;
}

/**
 * Checks whether the source folder is mounted, so the UI can say so honestly.
 * Async with a timeout: on macOS a removable-volume permission prompt can make
 * file calls wait indefinitely, and that must never block a request.
 */
let inFlight: Promise<{ readable: boolean; note: string }> | null = null;
let cached: { at: number; value: { readable: boolean; note: string } } | null = null;

export async function checkDrive(timeoutMs = 1500): Promise<{ readable: boolean; note: string }> {
  if (cached && Date.now() - cached.at < 60_000) return cached.value;
  const unavailable = {
    readable: false,
    note: `The external drive isn't readable right now (${DRIVE_ROOT}). NOTIA will import the syllabus transcribed on Nov 13, 2026; source links work again once the drive is connected (macOS may ask to allow access). You can also add courses by hand.`,
  };
  // Only one probe at a time: a blocked probe holds a libuv worker thread.
  inFlight ??= (async () => {
    try {
      const entries = await fs.promises.readdir(DRIVE_ROOT);
      if (!entries.length) return { readable: false, note: "The course folder is empty." };
      const paths = FALL_2026_COURSES.flatMap((c) => c.docs.map((d) => d.path));
      const exists = await Promise.all(paths.map((p) => fs.promises.access(path.join(DRIVE_ROOT, p)).then(() => true, () => false)));
      const missing = paths.filter((_, i) => !exists[i]);
      if (missing.length) return { readable: true, note: `Drive mounted. ${missing.length} referenced file(s) not found: ${missing.slice(0, 3).join(", ")}` };
      return { readable: true, note: "Drive mounted — every referenced source file was found." };
    } catch {
      return unavailable;
    }
  })().then((v) => {
    cached = { at: Date.now(), value: v };
    inFlight = null;
    return v;
  });
  const probe = inFlight;
  const timeout = new Promise<typeof unavailable>((resolve) => setTimeout(() => resolve(unavailable), timeoutMs));
  return Promise.race([probe, timeout]);
}

export async function importFall2026(db: Db, userId: string, opts: { includeRecordedResults?: boolean; now?: Date } = {}): Promise<ImportReport> {
  const includeResults = opts.includeRecordedResults ?? true;
  // Topics from weeks already taught (per the course schedule) start as "Introduced".
  const currentWeek = teachingWeek({ startsOn: TERM.startsOn, readingWeekStart: TERM.readingWeekStart }, isoDayInTz(opts.now ?? new Date())) ?? 0;
  const drive = await checkDrive();
  const report: ImportReport = {
    driveReadable: drive.readable,
    driveNote: drive.note,
    coursesCreated: [],
    coursesSkipped: [],
    topics: 0,
    questions: 0,
    assessments: 0,
    importedResults: 0,
  };

  await db.transaction(async (tx) => {
    let [term] = await tx.select().from(t.academicTerms).where(and(eq(t.academicTerms.userId, userId), eq(t.academicTerms.name, TERM.name)));
    if (!term) {
      [term] = await tx
        .insert(t.academicTerms)
        .values({
          userId,
          name: TERM.name,
          startsOn: TERM.startsOn,
          readingWeekStart: TERM.readingWeekStart,
          examPeriodStart: TERM.examPeriodStart,
          examPeriodEnd: TERM.examPeriodEnd,
          sourceRef: TERM.source,
        })
        .returning();
    }

    const topicIdByCourseKey = new Map<string, string>(); // `${code}:${key}` → id

    for (const c of FALL_2026_COURSES) {
      const existing = await tx
        .select({ id: t.courses.id })
        .from(t.courses)
        .where(and(eq(t.courses.userId, userId), eq(t.courses.code, c.code), eq(t.courses.termId, term.id)));
      if (existing.length) {
        report.coursesSkipped.push(c.code);
        report.topics += (await reconcileLectureTopics(tx, userId, existing[0].id)).length;
        const topics = await tx.select().from(t.syllabusTopics).where(eq(t.syllabusTopics.courseId, existing[0].id));
        for (const tp of topics) if (tp.code) topicIdByCourseKey.set(`${c.code}:${tp.level === "topic" && c.code === "PHYS204" ? `L${tp.code}` : tp.code}`, tp.id);
        continue;
      }

      const [course] = await tx
        .insert(t.courses)
        .values({
          userId,
          termId: term.id,
          code: c.code,
          title: c.title,
          section: c.section,
          instructor: c.instructor,
          color: c.color,
          targetPct: c.targetPct,
          letterScale: c.letterScale,
          letterScaleSource: c.letterScaleSource,
          letterScaleStatus: c.letterScaleStatus,
          sourceRef: c.source,
        })
        .returning();
      report.coursesCreated.push(c.code);

      const docIds = new Map<string, string>();
      for (const d of c.docs) {
        const [doc] = await tx
          .insert(t.uploadedDocuments)
          .values({
            userId,
            courseId: course.id,
            title: d.title,
            kind: d.kind,
            sourcePath: path.join(DRIVE_ROOT, d.path),
            readAt: new Date("2026-11-13T16:00:00Z"),
          })
          .returning();
        docIds.set(d.key, doc.id);
      }
      const outlineDoc = docIds.get("outline") ?? null;

      let position = 0;
      const insertTopic = async (v: Omit<typeof t.syllabusTopics.$inferInsert, "userId" | "courseId" | "position">) => {
        const [row] = await tx
          .insert(t.syllabusTopics)
          .values({ ...v, userId, courseId: course.id, position: position++ })
          .returning();
        if (v.level === "topic") report.topics++;
        return row;
      };

      const addTopic = async (parentId: string, td: (typeof c.chapters)[number]["topics"] extends (infer X)[] | undefined ? X : never) => {
        const row = await insertTopic({
          parentId,
          level: "topic",
          code: td.code ?? null,
          title: td.title,
          week: td.week ?? null,
          status: td.status ?? "confirmed",
          sourceRef: td.source,
          sourceDocumentId: outlineDoc,
          examinable: td.examinable ?? true,
        });
        topicIdByCourseKey.set(`${c.code}:${td.key}`, row.id);
        const taught = td.week != null && td.week < currentWeek;
        await tx.insert(t.topicCoverage).values({ userId, topicId: row.id, state: taught ? "introduced" : "not_started", setBy: "system" });
        if (td.problems) {
          const qs = td.problems.items.map((n) => ({
            userId,
            courseId: course.id,
            topicId: row.id,
            prompt: `${td.problems!.book}${td.problems!.page ? `, ${td.problems!.page}` : ""} — §${td.code} #${n}`,
            difficulty: 2,
            origin: "outline_recommended",
            status: "confirmed",
            sourceRef: td.problems!.source,
          }));
          if (qs.length) await tx.insert(t.practiceQuestions).values(qs);
          report.questions += qs.length;
        }
        for (const o of td.objectives ?? []) {
          await insertTopic({ parentId: row.id, level: "objective", title: o.title, status: o.status, sourceRef: o.source, examinable: true });
        }
        return row;
      };

      for (const ch of c.chapters) {
        const chRow = await insertTopic({ parentId: null, level: "chapter", code: ch.code ?? null, title: ch.title, status: "confirmed", sourceRef: ch.source, sourceDocumentId: outlineDoc });
        for (const l of ch.lessons ?? []) {
          const lRow = await insertTopic({ parentId: chRow.id, level: "lesson", code: l.code, title: l.title, week: l.week, status: "confirmed", sourceRef: l.source, sourceDocumentId: outlineDoc });
          for (const td of l.topics) await addTopic(lRow.id, td);
          for (const o of l.objectives ?? []) await insertTopic({ parentId: lRow.id, level: "objective", title: o.title, status: o.status, sourceRef: o.source, week: l.week });
        }
        for (const td of ch.topics ?? []) await addTopic(chRow.id, td);
      }

      for (const p of c.prerequisites) {
        const a = topicIdByCourseKey.get(`${c.code}:${p.topic}`);
        const b = topicIdByCourseKey.get(`${c.code}:${p.requires}`);
        if (a && b) await tx.insert(t.topicPrerequisites).values({ userId, topicId: a, prerequisiteTopicId: b, status: p.status, sourceRef: p.source }).onConflictDoNothing();
      }

      // Grading schemes
      for (const [i, s] of c.schemes.entries()) {
        const [scheme] = await tx
          .insert(t.gradingSchemes)
          .values({ userId, courseId: course.id, name: s.name, position: i, eligibility: s.eligibility ?? null, sourceRef: s.source, status: "confirmed" })
          .returning();
        for (const comp of s.components) {
          await tx.insert(t.gradeComponents).values({
            userId,
            schemeId: scheme.id,
            categoryKey: comp.categoryKey,
            name: comp.name,
            weight: comp.weight,
            expectedCount: comp.expectedCount,
            dropLowest: comp.dropLowest ?? 0,
            minRequiredPct: comp.minRequiredPct ?? null,
            sourceRef: comp.source,
          });
        }
      }

      // Assessments (+ exam coverage, + recorded results)
      const courseTopics = await tx.select().from(t.syllabusTopics).where(and(eq(t.syllabusTopics.courseId, course.id), eq(t.syllabusTopics.level, "topic")));
      for (const a of c.assessments) {
        const confirmedFinal = a.kind === "final" ? FALL_2026_FINALS[c.code.replace(/\s/g, "")] : undefined;
        const [row] = await tx
          .insert(t.assessments)
          .values({
            userId,
            courseId: course.id,
            categoryKey: a.categoryKey,
            title: a.title,
            kind: a.kind,
            dueAt: confirmedFinal ? new Date(confirmedFinal.startsAt) : a.dueAt ? new Date(a.dueAt) : null,
            dateStatus: confirmedFinal || a.dueAt ? "confirmed" : "tba",
            maxPoints: a.maxPoints,
            sourceRef: confirmedFinal ? [a.source, finalScheduleSource(confirmedFinal)].join(" · ") : [a.source, a.dateNote].filter(Boolean).join(" · "),
          })
          .returning();
        report.assessments++;
        if (a.coversWeeks) {
          const [lo, hi] = a.coversWeeks;
          const covered = courseTopics.filter((tp) => tp.week != null && tp.week >= lo && tp.week <= hi);
          if (covered.length) await tx.insert(t.assessmentTopics).values(covered.map((tp) => ({ userId, assessmentId: row.id, topicId: tp.id })));
        }
        if (includeResults && a.result) {
          await tx.insert(t.assessmentResults).values({
            userId,
            assessmentId: row.id,
            score: a.result.score,
            maxPoints: a.result.maxPoints,
            status: a.result.status,
            provenance: "imported",
            verified: false,
            sourceRef: a.result.source,
          });
          report.importedResults++;
        }
      }
    }

    for (const x of CROSS_COURSE_PREREQS) {
      const a = topicIdByCourseKey.get(`${x.topic[0]}:${x.topic[1]}`);
      const b = topicIdByCourseKey.get(`${x.requires[0]}:${x.requires[1]}`);
      if (a && b) await tx.insert(t.topicPrerequisites).values({ userId, topicId: a, prerequisiteTopicId: b, status: x.status, sourceRef: x.source }).onConflictDoNothing();
    }

    await ensureGreenhouse(tx as unknown as Db, userId, Object.fromEntries(FALL_2026_COURSES.map((c) => [c.code, c.starterSpecies])));
  });

  return report;
}
