import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertCircle, Info } from "lucide-react";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { courseGrades } from "@/server/grades";
import { StatusBadge } from "@/components/badges";
import { PageTitle } from "@/components/page-title";
import { BentoKpis } from "@/components/stats/bento-kpis";
import { fmtDateTime, nowMs, pct } from "@/lib/format";
import { AssessmentTable, SchemeEditor, TargetControl } from "./grade-editors";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const db = await getDb();
  const [c] = await db.select({ code: t.courses.code }).from(t.courses).where(and(eq(t.courses.id, id), eq(t.courses.userId, user.id)));
  return { title: c ? `${c.code} grades` : "Course" };
}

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
  const { model, analysis } = g;
  const c = model.course;
  const scale = c.letterScale ?? [];
  const neededText = (n: typeof g.needed) =>
    n.kind === "secured" ? "Already secured — even 0% on the rest keeps you there." : n.kind === "needed" ? `${n.pct}% average on everything remaining` : `Not reachable: the best possible is ${pct(n.best)}`;
  const unverified = [...model.resultBy.values()].filter((r) => !r.verified);
  const categories = [...new Set(model.components.map((x) => x.categoryKey))];

  return (
    <div className="space-y-8">
      <div>
        <Link href="/grades" className="mono-label text-muted-foreground hover:text-foreground">
          ← All grades
        </Link>
        <div className="mt-4">
          <PageTitle eyebrow={`${c.code} · ${c.title}`} lead={`${c.code}.`} title="Where you stand.">
            Best-of schemes are applied the way the outline says: your final grade is the higher of the eligible options.
          </PageTitle>
        </div>
      </div>

      {(unverified.length > 0 || g.pastDueMissing.length > 0 || analysis.unrecordedPastDue > 0 || c.letterScaleStatus !== "confirmed") && (
        <section className="space-y-2 rounded-[24px] bg-card p-5 text-sm">
          {unverified.length > 0 && (
            <p className="flex gap-2">
              <Info className="mt-0.5 h-4 w-4 shrink-0" /> {unverified.length} score{unverified.length === 1 ? " was" : "s were"} imported from your files and still need{unverified.length === 1 ? "s" : ""} your confirmation
              (see “Imported” below).
            </p>
          )}
          {analysis.unrecordedPastDue > 0 && (
            <p className="flex gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {analysis.unrecordedPastDue} past item{analysis.unrecordedPastDue === 1 ? " has" : "s have"} “no score recorded”. NOTIA does
              not treat these as zeros. If they really are zeros, mark them “Missed (0)” so the numbers are exact.
            </p>
          )}
          {g.pastDueMissing.length > 0 && (
            <p className="flex gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> Past due with nothing entered yet: {g.pastDueMissing.join(", ")}.
            </p>
          )}
          {c.letterScaleStatus !== "confirmed" && (
            <p className="flex gap-2">
              <Info className="mt-0.5 h-4 w-4 shrink-0" /> Letter cut-offs: {c.letterScaleSource ?? "not provided"} <StatusBadge status="unverified" />
            </p>
          )}
        </section>
      )}

      <section aria-label="Where you stand">
        <BentoKpis
          tiles={[
            { label: "Graded so far", value: pct(analysis.gradedToDate), sub: g.letters.gradedToDate ? `≈ ${g.letters.gradedToDate} on graded work only` : "Average of what's been graded", variant: "graph", span: 4 },
            {
              label: "Secured (weighted)",
              value: pct(analysis.secured),
              sub: `Locked in even if the rest scored 0 · target ${g.target}%`,
              fill: analysis.secured / Math.max(1, g.target),
              variant: "solid",
              span: 4,
            },
            {
              label: "Projected",
              chip: "FORECAST",
              value: analysis.projected == null ? "—" : pct(analysis.projected),
              sub: analysis.projected == null ? "Not enough graded work for a forecast" : (g.letters.projected ? `≈ ${g.letters.projected}. ` : "") + (analysis.headline?.projectionBasis ?? ""),
              variant: "sand",
              span: 4,
            },
            { label: "Remaining weight", value: pct(analysis.remainingWeight), sub: "Still open to earn", fill: analysis.remainingWeight / 100, variant: "glass", span: 6 },
            { label: "Maximum possible", value: pct(analysis.maxPossible), sub: "If everything left scored 100%", fill: analysis.maxPossible / 100, variant: "glass", span: 6 },
          ]}
        />
      </section>

      <section aria-labelledby="target" className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3 rounded-[24px] bg-card p-6">
          <h2 id="target" className="text-xl">Your target</h2>
          <TargetControl courseId={c.id} target={g.target} scale={scale} />
          <p className="text-sm">
            To reach <strong>{g.target}%</strong>: {neededText(g.needed)}
            {g.needed.kind === "needed" && g.needed.scheme ? <span className="text-muted-foreground"> (under {g.needed.scheme})</span> : null}.
          </p>
          {analysis.requirements.map((r) => (
            <p key={r.categoryKey} className="rounded-lg bg-muted px-3 py-2 text-sm">
              Requirement: ≥ {r.minPct}% on {r.name} to pass.{" "}
              {r.state === "met" ? "Met." : r.state === "failed" ? "Not met." : r.needed?.kind === "needed" ? `Still open: you need at least ${r.needed.pct}% on it.` : "Pending."}
            </p>
          ))}
        </div>

        <div className="space-y-3 rounded-[24px] bg-card p-6">
          <h2 className="text-xl">Path to an A{g.aMin != null ? ` (≥ ${g.aMin}%)` : ""}</h2>
          <p className="text-xs text-muted-foreground">Two separate questions. NOTIA never promises a grade.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-muted/70 p-3">
              <h3 className="text-sm font-semibold">Is it mathematically possible?</h3>
              {g.pathToA == null ? (
                <p className="mt-1 text-sm text-muted-foreground">No letter scale set for this course.</p>
              ) : g.pathToA.kind === "secured" ? (
                <p className="mt-1 text-sm">Yes, it&apos;s already secured.</p>
              ) : g.pathToA.kind === "needed" ? (
                <p className="mt-1 text-sm">
                  Yes, if you average <strong>{g.pathToA.pct}%</strong> on what&apos;s left
                  {g.pathToA.pct > 95 ? ". That leaves very little room for error." : g.pathToA.pct > 85 ? ". That&apos;s demanding." : "."}
                </p>
              ) : (
                <p className="mt-1 text-sm">Not any more: the maximum possible is {pct(g.pathToA.best)}. Other goals are still very much worth it.</p>
              )}
            </div>
            <div className="rounded-xl bg-muted/70 p-3">
              <h3 className="text-sm font-semibold">What does your evidence say?</h3>
              <p className="mt-1 text-sm">{g.readiness.label}.</p>
              {g.readiness.topics > 0 && (
                <p className="mt-1 text-xs text-muted-foreground">
                  Of {g.readiness.topics} upcoming exam topics: {g.readiness.secureOrProficient} proficient or secure, {g.readiness.developing} still developing,{" "}
                  {g.readiness.noEvidence} with no evidence yet. {g.readiness.covered} practised or beyond.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {analysis.headline && (
        <section aria-label="Weight by component">
          <BentoKpis
            title={`By component · ${analysis.headline.name}`}
            tiles={analysis.headline.components
              .filter((x) => x.weight > 0)
              .map((x, i) => ({
                label: x.name,
                value: `${((x.weight * x.securedPct) / 100).toFixed(1)} / ${x.weight}`,
                sub: `${x.gradedCount} of ${x.slots} graded${x.toDatePct != null ? ` · average ${pct(x.toDatePct)}` : ""}${x.remainingFraction > 0 ? ` · ${(x.weight * x.remainingFraction).toFixed(1)} pts still open` : ""}`,
                fill: x.weight ? x.securedPct / 100 : 0,
                variant: (["sage", "mauve", "moss", "sand", "graph"] as const)[i % 5],
                span: 3 as const,
              }))}
          />
        </section>
      )}

      <section className="space-y-3" aria-labelledby="schemes">
        <h2 id="schemes" className="text-xl">Grading schemes</h2>
        <div className="grid gap-4 lg:grid-cols-2">
          {g.schemeSummaries.map((s) => (
            <SchemeEditor
              key={s.id}
              courseId={c.id}
              scheme={{
                id: s.id,
                name: s.name,
                eligibility: s.eligibility,
                eligibilityNote: s.eligibilityNote,
                weightWarning: s.weightWarning,
                secured: s.secured,
                projected: s.projected,
                needed: s.needed,
                sourceRef: model.schemes.find((x) => x.id === s.id)?.sourceRef ?? null,
              }}
              components={model.components
                .filter((x) => x.schemeId === s.id)
                .map((x) => {
                  const a = s.components.find((y) => y.categoryKey === x.categoryKey);
                  return {
                    id: x.id,
                    categoryKey: x.categoryKey,
                    name: x.name,
                    weight: x.weight,
                    expectedCount: x.expectedCount,
                    dropLowest: x.dropLowest,
                    isBonus: x.isBonus,
                    minRequiredPct: x.minRequiredPct,
                    sourceRef: x.sourceRef,
                    toDatePct: a?.toDatePct ?? null,
                    graded: a?.gradedCount ?? 0,
                    slots: a?.slots ?? 0,
                  };
                })}
              target={g.target}
            />
          ))}
        </div>
      </section>

      <section className="space-y-3" aria-labelledby="items">
        <h2 id="items" className="text-xl">Assessments</h2>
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
    </div>
  );
}
