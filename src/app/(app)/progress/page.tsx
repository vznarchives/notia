import Link from "next/link";
import { and, asc, desc, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { studyStats } from "@/server/stats";
import { isoDayInTz } from "@/domain/dates";
import { BAND_LABEL, CONFIDENCE_LABEL, COVERAGE_LABEL, type CoverageState, type MasteryBand } from "@/domain/mastery";
import { LearnTabs } from "@/components/learn-tabs";
import { PageTitle } from "@/components/page-title";
import { StudyBento } from "@/components/stats/study-bento";
import { Eyebrow, StatGrid, TwoTone } from "@/components/template";

export const metadata = { title: "Learning Progress" };

const fmt = (d: Date | null) => (d ? d.toLocaleDateString("en-CA", { month: "short", day: "numeric" }) : "—");

export default async function ProgressPage() {
  const user = await requireUser();
  const db = await getDb();
  const today = isoDayInTz(new Date(), user.timezone ?? "America/Montreal");
  const [courses, topics, coverage, mastery, ratings, reviews] = await Promise.all([
    db.select().from(t.courses).where(and(eq(t.courses.userId, user.id), isNull(t.courses.archivedAt))).orderBy(asc(t.courses.code)),
    db.select().from(t.syllabusTopics).where(and(eq(t.syllabusTopics.userId, user.id), eq(t.syllabusTopics.level, "topic"))).orderBy(asc(t.syllabusTopics.position)),
    db.select().from(t.topicCoverage).where(eq(t.topicCoverage.userId, user.id)),
    db.select().from(t.topicMastery).where(eq(t.topicMastery.userId, user.id)),
    db.select().from(t.confidenceRatings).where(eq(t.confidenceRatings.userId, user.id)).orderBy(desc(t.confidenceRatings.createdAt)),
    db.select().from(t.reviewSchedules).where(eq(t.reviewSchedules.userId, user.id)),
  ]);
  const covBy = new Map(coverage.map((c) => [c.topicId, c.state as CoverageState]));
  const mBy = new Map(mastery.map((m) => [m.topicId, m]));
  const confBy = new Map<string, number>();
  for (const r of ratings) if (!confBy.has(r.topicId)) confBy.set(r.topicId, r.rating); // newest first
  const revBy = new Map(reviews.map((r) => [r.topicId, r.dueOn]));
  const stats = await studyStats(db, user.id);

  const rows = courses.map((c) => {
    const ts = topics.filter((x) => x.courseId === c.id);
    const covered = ts.filter((x) => ["independently_tested", "completed"].includes(covBy.get(x.id) ?? "")).length;
    const started = ts.filter((x) => (covBy.get(x.id) ?? "not_started") !== "not_started").length;
    const rated = ts.map((x) => confBy.get(x.id)).filter((v): v is number => v != null);
    const assessed = ts.filter((x) => (mBy.get(x.id)?.band ?? "not_enough_evidence") !== "not_enough_evidence");
    const mastered = ts.filter((x) => mBy.get(x.id)?.band === "secure").length;
    const due = ts.filter((x) => revBy.get(x.id) && revBy.get(x.id)! <= today).length;
    return { c, ts, covered, started, rated, assessed: assessed.length, mastered, due };
  });

  const allTopics = rows.reduce((s, r) => s + r.ts.length, 0);
  const allCovered = rows.reduce((s, r) => s + r.covered, 0);
  const allMastered = rows.reduce((s, r) => s + r.mastered, 0);

  return (
    <div>
      <PageTitle eyebrow="Learning Progress" lead="What you've studied, how sure you feel," title="and what you've shown you can do.">
        Three separate records per topic. Studying a topic never marks it mastered: only independent, correct answers over time do.
      </PageTitle>
      <LearnTabs />

      <div className="space-y-16">
        <section aria-labelledby="summary" className="space-y-6">
          <h2 id="summary" className="sr-only">
            Summary
          </h2>
          <TwoTone strong={`${allCovered} of ${allTopics} topics covered, ${allMastered} mastered.`} soft="Confidence is how you feel. Mastery is what the evidence shows. Both matter, and they're allowed to disagree." />
          <div className="grid gap-3 md:grid-cols-3">
            {rows.map((r) => (
              <article key={r.c.id} className="overflow-hidden rounded-[20px] border border-border bg-card">
                <div className="flex items-center justify-between p-4">
                  <span className="tag-pill">{r.c.title}</span>
                  {r.due > 0 && <span className="font-mono text-[11px] text-muted-foreground">{r.due} review{r.due === 1 ? "" : "s"} due</span>}
                </div>
                <div className="space-y-3 px-5 pb-5">
                  <p className="text-[26px] font-semibold tracking-[-0.04em]">{r.c.code}</p>
                  <div className="h-1.5 overflow-hidden rounded-full bg-foreground/10" role="img" aria-label={`${r.covered} of ${r.ts.length} topics covered`}>
                    <div className="h-full rounded-full bg-foreground" style={{ width: `${r.ts.length ? (r.covered / r.ts.length) * 100 : 0}%` }} />
                  </div>
                </div>
                <StatGrid
                  items={[
                    { value: `${r.covered}/${r.ts.length}`, label: "Coverage" },
                    { value: r.rated.length ? `${(r.rated.reduce((s, v) => s + v, 0) / r.rated.length).toFixed(1)}/5` : "Not rated", label: `Confidence (${r.rated.length} rated)` },
                    { value: r.assessed ? `${r.mastered} mastered` : "Not assessed", label: `Mastery (${r.assessed} assessed)` },
                    { value: `${r.started}`, label: "Topics started" },
                  ]}
                />
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="topics" className="space-y-4">
          <div className="space-y-3">
            <Eyebrow>Every topic</Eyebrow>
            <h2 id="topics" className="text-[clamp(1.6rem,3vw,2.4rem)] font-medium tracking-[-0.04em]">
              Coverage, confidence and mastery, side by side.
            </h2>
            <p className="max-w-2xl text-sm text-muted-foreground">
              Rate confidence and change coverage on each course&apos;s syllabus page. Mastery updates only from logged attempts and spaced reviews, so it reads &ldquo;Not assessed&rdquo; until there&apos;s enough evidence.
            </p>
          </div>
          {rows.map((r) => (
            <details key={r.c.id} className="group rounded-[20px] bg-card" open={rows.length === 1}>
              <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 [&::-webkit-details-marker]:hidden">
                <span className="text-[17px] font-medium tracking-[-0.02em]">
                  {r.c.code} <span className="text-muted-foreground">· {r.ts.length} topics</span>
                </span>
                <span className="font-mono text-[12px] text-muted-foreground group-open:hidden">Show</span>
                <span className="hidden font-mono text-[12px] text-muted-foreground group-open:inline">Hide</span>
              </summary>
              <div className="overflow-x-auto border-t border-border">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <caption className="sr-only">{r.c.code} topics</caption>
                  <thead className="mono-label text-muted-foreground">
                    <tr className="border-b border-border">
                      <th className="px-5 py-3 font-normal">Topic</th>
                      <th className="px-3 py-3 font-normal">Coverage</th>
                      <th className="px-3 py-3 font-normal">Confidence</th>
                      <th className="px-3 py-3 font-normal">Demonstrated mastery</th>
                      <th className="px-3 py-3 font-normal">Last assessed</th>
                      <th className="px-5 py-3 font-normal">Next review</th>
                    </tr>
                  </thead>
                  <tbody>
                    {r.ts.map((x) => {
                      const m = mBy.get(x.id);
                      const band = (m?.band ?? "not_enough_evidence") as MasteryBand;
                      const conf = confBy.get(x.id);
                      const due = revBy.get(x.id);
                      return (
                        <tr key={x.id} className="border-b border-border/60 last:border-0">
                          <td className="px-5 py-2.5">
                            {x.code && <span className="mr-2 font-mono text-[12px] text-muted-foreground">{x.code}</span>}
                            {x.title}
                          </td>
                          <td className="px-3 py-2.5">{COVERAGE_LABEL[covBy.get(x.id) ?? "not_started"]}</td>
                          <td className="px-3 py-2.5">{conf ? `${conf} · ${CONFIDENCE_LABEL[conf]}` : <span className="text-muted-foreground">Not rated</span>}</td>
                          <td className="px-3 py-2.5">
                            {BAND_LABEL[band]}
                            {m?.score != null && band !== "not_enough_evidence" && <span className="ml-1 font-mono text-[12px] text-muted-foreground">({Math.round(m.score * 100)}%, {m.attemptCount} attempts)</span>}
                          </td>
                          <td className="px-3 py-2.5 font-mono text-[12px]">{fmt(m?.lastEvidenceAt ?? null)}</td>
                          <td className="px-5 py-2.5 font-mono text-[12px]">{due ? (due <= today ? "Due now" : due) : "—"}</td>
                        </tr>
                      );
                    })}
                    {!r.ts.length && (
                      <tr>
                        <td colSpan={6} className="px-5 py-5 text-muted-foreground">
                          No topics yet. <Link className="underline" href={`/courses/${r.c.id}`}>Add them to the syllabus</Link>.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </details>
          ))}
        </section>

        <section aria-label="Study statistics" id="reviews">
          <StudyBento data={stats} title="Your study" subtitle="From logged work only" />
        </section>
      </div>
    </div>
  );
}
