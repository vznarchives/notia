import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { courseGrades } from "@/server/grades";
import { StatusBadge } from "@/components/badges";
import { fmtDateTime, nowMs } from "@/lib/format";
import { NotiaAccordion } from "@/notia/accordion";
import { NotiaPricing } from "@/notia/pricing";
import { NotiaStatement } from "@/notia/statement";
import { neededLong, pathToAText, pct } from "@/notia/grade-text";
import type { PricingTier } from "@/notia/types";
import { AssessmentTable, SchemeEditor, TargetControl } from "./grade-editors";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const db = await getDb();
  const [c] = await db.select({ code: t.courses.code }).from(t.courses).where(and(eq(t.courses.id, id), eq(t.courses.userId, user.id)));
  return { title: c ? `${c.code} grades` : "Grades" };
}

/**
 * One course's grades, built from the template's Statement (where you stand), Pricing (components, with the
 * scheme switch) and FAQ accordion (target, assessments, scheme editors). All maths comes from the grade engine.
 */
export default async function CourseGradesPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ open?: string }> }) {
  const { id } = await params;
  const { open } = await searchParams;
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
  const unverified = [...model.resultBy.values()].filter((r) => !r.verified);
  const categories = [...new Set(model.components.map((x) => x.categoryKey))];
  const schemes = g.schemeSummaries;
  // "Assignments (best 5 of 6)" → title "Assignments", detail "best 5 of 6" (the tier title has room for one line)
  const split = (name: string) => {
    const m = /^(.*?)\s*\((.+)\)\s*$/.exec(name);
    return m ? { head: m[1], detail: m[2] } : { head: name, detail: null };
  };

  const warnings = [
    unverified.length > 0 && `${unverified.length} imported score${unverified.length === 1 ? "" : "s"} waiting for your confirmation`,
    analysis.unrecordedPastDue > 0 && `${analysis.unrecordedPastDue} past item${analysis.unrecordedPastDue === 1 ? "" : "s"} with no score recorded (not counted as zero)`,
    g.pastDueMissing.length > 0 && `past due with nothing entered: ${g.pastDueMissing.join(", ")}`,
    c.letterScaleStatus !== "confirmed" && `letter cut-offs unverified (${c.letterScaleSource ?? "not provided"})`,
  ].filter(Boolean) as string[];

  // Component tiers for one scheme (heaviest first, up to four cards).
  const tiersFor = (s: (typeof schemes)[number]): PricingTier[] =>
    [...s.components]
      .filter((x) => x.weight > 0)
      .sort((a, b) => b.weight - a.weight)
      .slice(0, 4)
      .map((x) => {
        const def = model.components.find((m) => m.schemeId === s.id && m.categoryKey === x.categoryKey);
        const earned = (x.weight * x.securedPct) / 100;
        const n = split(x.name);
        return {
          name: n.head,
          figure: earned.toFixed(1),
          unit: "",
          caption: `of ${x.weight} points earned`,
          summary: `${n.detail ? `${n.detail} · ` : ""}${x.gradedCount} of ${x.slots} graded${x.toDatePct != null ? ` · average ${pct(x.toDatePct)}` : ""}${x.isBonus ? " · bonus" : ""}`,
          cta: "Enter",
          href: `/grades/${c.id}?open=assessments`,
          points: [
            `Weight ${x.weight}%`,
            def?.dropLowest ? `Lowest ${def.dropLowest} dropped` : "No scores dropped",
            x.minRequiredPct != null ? `At least ${x.minRequiredPct}% needed to pass` : "No minimum to pass",
            x.remainingFraction > 0 ? `${(x.weight * x.remainingFraction).toFixed(1)} points still open` : "Fully graded",
          ],
        };
      });

  const rows = [
    {
      key: "target",
      q: "Your target and the path to an A",
      body: (
        <div className="notia-ui-dark space-y-3">
          <TargetControl courseId={c.id} target={g.target} scale={scale} />
          <p>{neededLong(g.needed, g.target)}</p>
          {analysis.requirements.map((r) => (
            <p key={r.categoryKey} className="rounded-lg bg-muted px-3 py-2">
              Requirement: at least {r.minPct}% on {r.name} to pass.{" "}
              {r.state === "met" ? "Met." : r.state === "failed" ? "Not met." : r.needed?.kind === "needed" ? `Still open: you need at least ${r.needed.pct}% on it.` : "Pending."}
            </p>
          ))}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-muted p-3">
              <p className="mono-label text-white/55">{"// Is it mathematically possible?"}</p>
              <p className="mt-1">{pathToAText(g.pathToA, g.aMin)}</p>
            </div>
            <div className="rounded-xl bg-muted p-3">
              <p className="mono-label text-white/55">{"// What does your evidence say?"}</p>
              <p className="mt-1">{g.readiness.label}.</p>
              {g.readiness.topics > 0 && (
                <p className="mt-1 text-[12px] text-white/60">
                  Of {g.readiness.topics} upcoming exam topics: {g.readiness.secureOrProficient} proficient or secure, {g.readiness.developing} developing, {g.readiness.noEvidence} with no evidence yet.
                </p>
              )}
            </div>
          </div>
          <p className="text-[12px] text-white/55">Two separate questions. Notia never promises a grade.</p>
        </div>
      ),
    },
    {
      key: "assessments",
      q: `Assessments and results · ${[...model.resultBy.values()].filter((r) => r.status === "graded").length} of ${model.assessments.length} graded`,
      body: (
        <div className="notia-ui-dark">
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
        </div>
      ),
    },
    ...schemes.map((s) => ({
      key: `scheme-${s.id}`,
      q: `Grading scheme · ${s.name}${s.eligibility === "ineligible" ? " (not eligible)" : ""}`,
      body: (
        <div className="notia-ui-dark">
          <SchemeEditor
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
        </div>
      ),
    })),
    ...(warnings.length
      ? [
          {
            key: "check",
            q: `Things to check · ${warnings.length}`,
            body: (
              <ul className="notia-ui-dark space-y-1.5">
                {warnings.map((w) => (
                  <li key={w}>· {w.charAt(0).toUpperCase() + w.slice(1)}.</li>
                ))}
                {c.letterScaleStatus !== "confirmed" && (
                  <li className="pt-1">
                    <StatusBadge status="unverified" />
                  </li>
                )}
              </ul>
            ),
          },
        ]
      : []),
  ];
  const openIdx = Math.max(-1, rows.findIndex((r) => r.key === open));

  const headline = analysis.headline;
  return (
    <>
      <NotiaStatement
        c={{
          statement:
            analysis.gradedToDate == null
              ? `Nothing graded yet in ${c.code}. Your target is ${g.target}%, and everything is still open to earn.`
              : `${c.code}: ${pct(analysis.gradedToDate)} on what's been graded so far, and ${pct(analysis.secured)} already secured toward your ${g.target}% target.`,
          intro: "Best-of schemes are applied the way the outline says: your final grade is the higher of the eligible options.",
          big: { value: pct(analysis.gradedToDate), label: g.letters.gradedToDate ? `Graded so far, about ${g.letters.gradedToDate} on graded work only.` : "Graded so far: the average of what's been marked." },
          people: { value: pct(analysis.secured, 1), label: `secured of a ${g.target}% target` },
          small: { value: pct(analysis.remainingWeight, 0), label: "of the course still open to earn." },
          dial: {
            title: "Forecast",
            label: analysis.projected == null ? "Not enough graded work for a forecast yet." : `${pct(analysis.projected)}${g.letters.projected ? ` (about ${g.letters.projected})` : ""}. ${headline?.projectionBasis ?? ""} A forecast, not a promise.`,
          },
          quote: { text: pathToAText(g.pathToA, g.aMin), by: "Path to an A · mathematical possibility only", badge: c.code },
          news: warnings.length ? `To check: ${warnings.join(" · ")}.` : `Maximum possible ${pct(analysis.maxPossible)} · nothing waiting for confirmation.`,
        }}
      />
      {schemes.length > 0 && (
        <NotiaPricing
          c={{
            heading: "Breakdown",
            intro: `Points earned per component${headline ? ` under ${headline.name}` : ""}. ${schemes.length > 1 ? `Switch to compare ${schemes.map((s) => s.name).join(" and ")}.` : "This course has one grading scheme."}`,
            switch:
              schemes.length > 1
                ? { left: split(schemes[0].name).head, right: split(schemes[1].name).head, note: headline ? `(best now: ${split(headline.name).head})` : "", label: `Show ${schemes[1].name}`, startRight: headline?.schemeId === schemes[1].id }
                : { left: split(schemes[0].name).head, right: "Only scheme", note: "", label: "Only one grading scheme" },
            active: tiersFor(schemes[0]),
            archived: schemes.length > 1 ? tiersFor(schemes[1]) : tiersFor(schemes[0]),
            news: headline?.weightWarning ?? `Remaining weight ${pct(analysis.remainingWeight)} · maximum possible ${pct(analysis.maxPossible)}.`,
          }}
        />
      )}
      <NotiaAccordion
        key={open ?? "none"}
        c={{
          eyebrow: "GRADES",
          intro: "Enter grades as they come back. Imported scores stay marked until you confirm them.",
          title: `Everything in ${c.code}, editable.`,
          cta: { label: "Course", href: `/courses/${c.id}` },
          initialOpen: openIdx,
          rows: rows.map(({ q, body }) => ({ q, body })),
          more: {
            heading: "Keep going",
            intro: `Grades are one half of the picture. The other half is what you can do on your own in ${c.code}.`,
            cta: { label: "All grades", href: "/grades" },
            items: [
              { href: `/courses/${c.id}`, tag: "Course", title: `${c.code} syllabus and exam roadmap`, text: "Coverage, confidence and mastery for every topic, and a week-by-week plan to the next exam.", where: c.code },
              { href: "/practice", tag: "Practice", title: "Practice exams stay separate", text: "Mock exams and past papers show your trend without ever touching these numbers.", where: "Practice exams" },
              { href: "/progress", tag: "Progress", title: "Readiness comes from evidence", text: "The path to an A checks the maths; Learning Progress shows what you can already do on your own.", where: "Learning Progress" },
            ],
          },
        }}
      />
    </>
  );
}
