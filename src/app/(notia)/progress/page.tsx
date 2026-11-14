import Link from "next/link";
import { and, asc, desc, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { studyStats } from "@/server/stats";
import { isoDayInTz } from "@/domain/dates";
import { BAND_LABEL, CONFIDENCE_LABEL, COVERAGE_LABEL, type CoverageState, type MasteryBand } from "@/domain/mastery";
import { StudyBento } from "@/components/stats/study-bento";
import { NotiaAccordion } from "@/notia/accordion";
import { NotiaStatement } from "@/notia/statement";

export const metadata = { title: "Learning Progress" };

const fmt = (d: Date | null) => (d ? d.toLocaleDateString("en-CA", { month: "short", day: "numeric" }) : "—");
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/**
 * Learning Progress overview, built from the template's Statement (the three records at a glance) and
 * FAQ accordion (one row per course with its topic table; study statistics in the last row).
 */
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
    const assessed = ts.filter((x) => (mBy.get(x.id)?.band ?? "not_enough_evidence") !== "not_enough_evidence").length;
    const mastered = ts.filter((x) => mBy.get(x.id)?.band === "secure").length;
    const due = ts.filter((x) => revBy.get(x.id) && revBy.get(x.id)! <= today).length;
    return { c, ts, covered, started, rated, assessed, mastered, due };
  });
  const sum = (k: "covered" | "started" | "assessed" | "mastered" | "due") => rows.reduce((s, r) => s + r[k], 0);
  const allTopics = rows.reduce((s, r) => s + r.ts.length, 0);
  const allRated = rows.flatMap((r) => r.rated);
  const avgConf = allRated.length ? (allRated.reduce((s, v) => s + v, 0) / allRated.length).toFixed(1) : null;
  const thinnest = [...rows].filter((r) => r.ts.length).sort((a, b) => (b.ts.length - b.assessed) / b.ts.length - (a.ts.length - a.assessed) / a.ts.length)[0];

  return (
    <>
      <NotiaStatement
        c={{
          statement: `${sum("covered")} of ${allTopics} topics covered and ${sum("mastered")} mastered. Confidence is how you feel; mastery is what the evidence shows.`,
          intro: "Three separate records for every topic. Studying a topic never marks it mastered: only independent, correct answers over time do.",
          big: { value: `${sum("covered")}/${allTopics}`, label: "Topics covered across your courses." },
          people: { value: String(sum("due")), label: sum("due") === 1 ? "review due today" : "reviews due today" },
          small: { value: String(sum("mastered")), label: "Topics mastered, with spaced evidence." },
          dial: { title: "Confidence", label: avgConf ? `Average ${avgConf}/5 over ${plural(allRated.length, "rated topic")}, self-reported.` : "No topics rated yet. Rate them on each course's syllabus." },
          quote: {
            text: thinnest ? `${thinnest.c.code} has the least evidence so far: ${thinnest.ts.length - thinnest.assessed} of ${thinnest.ts.length} topics not assessed yet.` : "No topics yet.",
            by: "Where evidence is thinnest",
            badge: thinnest?.c.code ?? "",
          },
          news: `${sum("started")} topics started · ${sum("assessed")} assessed · ${allTopics - sum("assessed")} not assessed yet. Mastery needs at least three logged attempts.`,
        }}
      />
      <NotiaAccordion
        c={{
          eyebrow: "LEARNING PROGRESS",
          intro: "Rate confidence and change coverage on each course's syllabus. Mastery reads “Not assessed” until there's enough evidence.",
          title: "Every topic, three records.",
          cta: { label: "Practice", href: "/practice" },
          initialOpen: -1,
          rows: [
            ...rows.map((r) => ({
              q: `${r.c.code} · ${r.covered}/${r.ts.length} covered · ${r.mastered} mastered${r.due ? ` · ${plural(r.due, "review")} due` : ""}`,
              body: (
                <div className="notia-ui-dark overflow-x-auto">
                  <table className="w-full min-w-[720px] text-left text-[13px]">
                    <caption className="sr-only">{r.c.code} topics</caption>
                    <thead className="mono-label text-white/55">
                      <tr className="border-b border-white/15">
                        <th className="py-2 pr-3 font-normal">Topic</th>
                        <th className="px-2 py-2 font-normal">Coverage</th>
                        <th className="px-2 py-2 font-normal">Confidence</th>
                        <th className="px-2 py-2 font-normal">Demonstrated mastery</th>
                        <th className="px-2 py-2 font-normal">Last assessed</th>
                        <th className="py-2 pl-2 font-normal">Next review</th>
                      </tr>
                    </thead>
                    <tbody>
                      {r.ts.map((x) => {
                        const m = mBy.get(x.id);
                        const band = (m?.band ?? "not_enough_evidence") as MasteryBand;
                        const conf = confBy.get(x.id);
                        const due = revBy.get(x.id);
                        return (
                          <tr key={x.id} className="border-b border-white/10 last:border-0">
                            <td className="py-2 pr-3">
                              {x.code && <span className="mr-1.5 font-mono text-white/55">{x.code}</span>}
                              {x.title}
                            </td>
                            <td className="px-2 py-2">{COVERAGE_LABEL[covBy.get(x.id) ?? "not_started"]}</td>
                            <td className="px-2 py-2">{conf ? `${conf} · ${CONFIDENCE_LABEL[conf]}` : <span className="text-white/50">Not rated</span>}</td>
                            <td className="px-2 py-2">
                              {BAND_LABEL[band]}
                              {m?.score != null && band !== "not_enough_evidence" && <span className="ml-1 font-mono text-white/55">({Math.round(m.score * 100)}%, {m.attemptCount} attempts)</span>}
                            </td>
                            <td className="px-2 py-2 font-mono">{fmt(m?.lastEvidenceAt ?? null)}</td>
                            <td className="py-2 pl-2 font-mono">{due ? (due <= today ? "Due now" : due) : "—"}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  <Link href={`/courses/${r.c.id}`} className="mt-3 inline-block text-white/70 underline-offset-2 hover:text-white hover:underline">
                    Edit coverage and confidence on the {r.c.code} syllabus
                  </Link>
                </div>
              ),
            })),
            {
              q: "Study statistics · focus time, attempts and mastery over time",
              body: (
                <div className="notia-ui-dark">
                  <StudyBento data={stats} title="Your study" subtitle="From logged work only" />
                </div>
              ),
            },
          ],
          more: {
            heading: "Keep going",
            intro: "Evidence comes from practice. These are the places it's logged.",
            cta: { label: "Courses", href: "/courses" },
            items: [
              { href: "/practice", tag: "Practice", title: "Practice exams, kept apart from your grades", text: "Log past papers and mock exams to see your trend without touching official grades.", where: "Practice exams" },
              { href: "/archive", tag: "Review", title: "The mistake journal", text: "Mistakes come back on a spaced schedule until you solve a new one on your own.", where: "Mistake journal" },
              { href: "/focus", tag: "Focus", title: "A focus session logs real evidence", text: "Each problem you solve on your own, with no hints, counts toward mastery.", where: "Focus session" },
            ],
          },
        }}
      />
    </>
  );
}
