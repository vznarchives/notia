import {examPracticeScores} from "@/server/exam-practice";
import {ExamPracticeGrade} from "@/components/exam-practice-grade";
import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { courseGrades } from "@/server/grades";
import { fmtDateTime, nowMs } from "@/lib/format";
import { NxGhost, NxPage, PageHeader } from "@/notia/page-header";
import { neededLong, pathToAText, pct } from "@/notia/grade-text";
import { ExamGradeSection } from "@/components/exam-grade-section";
import { AssessmentTable, SchemeEditor, TargetControl } from "./grade-editors";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const db = await getDb();
  const [c] = await db.select({ code: t.courses.code }).from(t.courses).where(and(eq(t.courses.id, id), eq(t.courses.userId, user.id)));
  return { title: c ? `${c.code} grades` : "Grades" };
}

/**
 * One course's grades. Purpose: record a result and see the updated standing. Order: the four numbers,
 * anything to check, the assessments table (scores entered inline), then target / path to an A, then the
 * grading schemes. All maths comes from the grade engine.
 */
export default async function CourseGradesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const db = await getDb();
  let g;
  try {
    g = await courseGrades(db, user.id, id);
  } catch {
    notFound();
  }
  const practice=await examPracticeScores(db,user.id);
  const { model, analysis } = g;
  const c = model.course;
  const scale = c.letterScale ?? [];
  const unverified = [...model.resultBy.values()].filter((r) => !r.verified);
  const categories = [...new Set(model.components.map((x) => x.categoryKey))];
  const schemes = g.schemeSummaries;
  const gradedCount = [...model.resultBy.values()].filter((r) => r.status === "graded").length;
  const warnings = [
    unverified.length > 0 && `${unverified.length} imported score${unverified.length === 1 ? "" : "s"} waiting for your confirmation (marked in the table)`,
    analysis.unrecordedPastDue > 0 && `${analysis.unrecordedPastDue} past item${analysis.unrecordedPastDue === 1 ? "" : "s"} with no score recorded (not counted as zero)`,
    g.pastDueMissing.length > 0 && `past due with nothing entered: ${g.pastDueMissing.join(", ")}`,
    c.letterScaleStatus !== "confirmed" && `letter cut-offs unverified (${c.letterScaleSource ?? "not provided"})`,
  ].filter(Boolean) as string[];
  const headline = analysis.headline;

  return (
    <NxPage
      header={
        <PageHeader
          eyebrow={`Grades · ${c.code}`}
          title={`${c.code} grades`}
          context={analysis.gradedToDate == null ? `Nothing graded yet. Your target is ${g.target}%, and everything is still open to earn.` : `${pct(analysis.gradedToDate)} on what's been graded so far, ${pct(analysis.secured)} already secured toward your ${g.target}% target.`}
          actions={<NxGhost href={`/courses/${c.id}`}>Open {c.code}</NxGhost>}
        />
      }
    >
      <div className="space-y-6">
        <section aria-label="Where you stand" className="nx-card grid grid-cols-2 gap-px overflow-hidden bg-[var(--border)] md:grid-cols-4">
          {[
            { k: "Graded so far", v: pct(analysis.gradedToDate), n: g.letters.gradedToDate ? `about ${g.letters.gradedToDate}, on marked work only` : "average of what's been marked" },
            { k: "Secured", v: pct(analysis.secured), n: "locked in even if the rest scored 0" },
            { k: "Forecast", v: analysis.projected == null ? "Not yet" : pct(analysis.projected), n: analysis.projected == null ? "not enough graded work yet" : `${g.letters.projected ? `about ${g.letters.projected} · ` : ""}a forecast, not a promise` },
            { k: `Needed for ${g.target}%`, v: g.needed.kind === "needed" ? `${g.needed.pct}%` : g.needed.kind === "secured" ? "Secured" : "Out of reach", n: g.needed.kind === "needed" ? "average on everything left" : g.needed.kind === "secured" ? "even 0% on the rest keeps it" : `best possible ${pct(g.needed.best)}` },
          ].map((x) => (
            <div key={x.k} className="bg-white px-5 py-4">
              <p className="nx-mono text-[11px] text-[rgba(26,26,26,0.5)]">{x.k}</p>
              <p className="mt-1 text-[28px] font-medium tracking-[-0.03em]">{x.v}</p>
              <p className="text-[12px] text-[rgba(26,26,26,0.55)]">{x.n}</p>
            </div>
          ))}
        </section>

        <ExamGradeSection model={model} timezone={user.timezone}/><ExamPracticeGrade score={practice[id]} courseId={id}/>

        {warnings.length > 0 && (
          <section aria-label="Things to check" className="rounded-[16px] border border-[rgba(26,26,26,0.15)] bg-white px-5 py-3 text-[14px]">
            <p className="font-medium">Worth checking</p>
            <ul className="mt-1 space-y-0.5 text-[rgba(26,26,26,0.7)]">
              {warnings.map((w) => (
                <li key={w}>· {w.charAt(0).toUpperCase() + w.slice(1)}.</li>
              ))}
            </ul>
          </section>
        )}

        <section id="assessments" aria-labelledby="assessments-h" className="scroll-mt-28">
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2 px-1">
            <h2 id="assessments-h" className="text-[20px] font-medium tracking-[-0.02em]">
              Assessments · {gradedCount} of {model.assessments.length} graded
            </h2>
            <p className="text-[13px] text-[rgba(26,26,26,0.6)]">Type a score in its row and save; the numbers above update.</p>
          </div>
          <AssessmentTable
            courseId={c.id}
            categories={categories}
            rows={model.assessments.map((a) => {
              const r = model.resultBy.get(a.id);
              return {
                id: a.id,
                title: a.title,
                kind: a.kind,
                categoryKey: a.categoryKey,
                due: a.dueAt ? fmtDateTime(a.dueAt) : "TBA",
                dueIso: a.dueAt ? a.dueAt.toISOString().slice(0, 16) : "",
                pastDue: !!a.dueAt && a.dueAt.getTime() < nowMs(),
                maxPoints: a.maxPoints,
                sourceRef: a.sourceRef,
                result: r ? { score: r.score, maxPoints: r.maxPoints, status: r.status, provenance: r.provenance, verified: r.verified, sourceRef: r.sourceRef } : null,
              };
            })}
          />
        </section>

        <section aria-labelledby="target-h" className="nx-card space-y-3 px-5 py-5 md:px-6">
          <h2 id="target-h" className="text-[20px] font-medium tracking-[-0.02em]">
            Target and the path to an A
          </h2>
          <TargetControl courseId={c.id} target={g.target} scale={scale} />
          <p className="text-[15px]">{neededLong(g.needed, g.target)}</p>
          {analysis.requirements.map((r) => (
            <p key={r.categoryKey} className="rounded-[10px] bg-[rgb(246,246,246)] px-3 py-2 text-[14px]">
              Requirement: at least {r.minPct}% on {r.name} to pass.{" "}
              {r.state === "met" ? "Met." : r.state === "failed" ? "Not met." : r.needed?.kind === "needed" ? `Still open: you need at least ${r.needed.pct}% on it.` : "Pending."}
            </p>
          ))}
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-[12px] bg-[rgb(246,246,246)] p-3">
              <p className="nx-mono text-[11px] text-[rgba(26,26,26,0.5)]">Is it mathematically possible?</p>
              <p className="mt-1 text-[14px]">{pathToAText(g.pathToA, g.aMin)}</p>
            </div>
            <div className="rounded-[12px] bg-[rgb(246,246,246)] p-3">
              <p className="nx-mono text-[11px] text-[rgba(26,26,26,0.5)]">What does your evidence say?</p>
              <p className="mt-1 text-[14px]">{g.readiness.label}.</p>
              {g.readiness.topics > 0 && (
                <p className="mt-1 text-[12px] text-[rgba(26,26,26,0.6)]">
                  Of {g.readiness.topics} upcoming exam topics: {g.readiness.secureOrProficient} proficient or secure, {g.readiness.developing} developing, {g.readiness.noEvidence} with no evidence yet.
                </p>
              )}
            </div>
          </div>
          <p className="text-[12px] text-[rgba(26,26,26,0.55)]">Two separate questions. Notia never promises a grade.</p>
        </section>

        {schemes.length > 0 && (
          <section aria-labelledby="schemes-h" className="space-y-2">
            <h2 id="schemes-h" className="px-1 text-[20px] font-medium tracking-[-0.02em]">
              Grading scheme{schemes.length > 1 ? "s" : ""}
            </h2>
            {schemes.length > 1 && headline && <p className="px-1 text-[13px] text-[rgba(26,26,26,0.6)]">Your final grade is the higher of the eligible options. Best right now: {headline.name}.</p>}
            {schemes.map((s) => (
              <details key={s.id} className="nx-card">
                <summary className="cursor-pointer list-none px-5 py-4 hover:bg-[rgb(250,250,250)] md:px-6 [&::-webkit-details-marker]:hidden">
                  <span className="text-[16px] font-medium">{s.name}</span>
                  <span className="ml-2 text-[13px] text-[rgba(26,26,26,0.6)]">
                    {s.components.filter((x) => x.weight > 0).map((x) => `${x.name} ${x.weight}%`).join(" · ")}
                    {s.eligibility === "ineligible" ? " · not eligible" : ""}
                  </span>
                </summary>
                <div className="border-t border-[var(--border)] px-5 py-4 md:px-6">
                  <SchemeEditor
                    courseId={c.id}
                    scheme={{ id: s.id, name: s.name, eligibility: s.eligibility, eligibilityNote: s.eligibilityNote, weightWarning: s.weightWarning, secured: s.secured, projected: s.projected, needed: s.needed, sourceRef: model.schemes.find((x) => x.id === s.id)?.sourceRef ?? null }}
                    components={model.components
                      .filter((x) => x.schemeId === s.id)
                      .map((x) => {
                        const a = s.components.find((y) => y.categoryKey === x.categoryKey);
                        return { id: x.id, categoryKey: x.categoryKey, name: x.name, weight: x.weight, expectedCount: x.expectedCount, dropLowest: x.dropLowest, isBonus: x.isBonus, minRequiredPct: x.minRequiredPct, sourceRef: x.sourceRef, toDatePct: a?.toDatePct ?? null, graded: a?.gradedCount ?? 0, slots: a?.slots ?? 0 };
                      })}
                    target={g.target}
                  />
                </div>
              </details>
            ))}
          </section>
        )}
        <p className="px-1 text-[13px] text-[rgba(26,26,26,0.55)]">
          Practice exams never count here; they live in{" "}
          <Link href="/practice" className="underline underline-offset-2">
            Practice exams
          </Link>
          .
        </p>
      </div>
    </NxPage>
  );
}
