import Link from "next/link";
import { and, asc, desc, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { studyStats } from "@/server/stats";
import { isoDayInTz } from "@/domain/dates";
import { BAND_LABEL, CONFIDENCE_LABEL, COVERAGE_LABEL, type CoverageState, type MasteryBand } from "@/domain/mastery";
import { StudyBento } from "@/components/stats/study-bento";
import { cn } from "@/lib/utils";
import { TopicButton } from "../topic-panel";
import { ProgressFrame } from "./frame";

export const metadata = { title: "Learning Progress" };

const fmt = (d: Date | null) => (d ? d.toLocaleDateString("en-CA", { month: "short", day: "numeric" }) : "—");
const SHOWS = ["attention", "unassessed", "all"] as const;

/**
 * Learning Progress, Topics tab: one row per topic with coverage, confidence and demonstrated mastery kept
 * apart. Filters answer "what needs attention?" first. Each row can start a focus session on that topic.
 */
export default async function ProgressPage({ searchParams }: { searchParams: Promise<{ show?: string; course?: string }> }) {
  const sp = await searchParams;
  const user = await requireUser();
  const db = await getDb();
  const today = isoDayInTz(new Date(), user.timezone ?? "America/Montreal");
  const [courses, topics, coverage, mastery, ratings, reviews, mistakes, stats] = await Promise.all([
    db.select().from(t.courses).where(and(eq(t.courses.userId, user.id), isNull(t.courses.archivedAt))).orderBy(asc(t.courses.code)),
    db.select().from(t.syllabusTopics).where(and(eq(t.syllabusTopics.userId, user.id), eq(t.syllabusTopics.level, "topic"))).orderBy(asc(t.syllabusTopics.position)),
    db.select().from(t.topicCoverage).where(eq(t.topicCoverage.userId, user.id)),
    db.select().from(t.topicMastery).where(eq(t.topicMastery.userId, user.id)),
    db.select().from(t.confidenceRatings).where(eq(t.confidenceRatings.userId, user.id)).orderBy(desc(t.confidenceRatings.createdAt)),
    db.select().from(t.reviewSchedules).where(eq(t.reviewSchedules.userId, user.id)),
    db.select({ topicId: t.mistakeRecords.topicId, resolved: t.mistakeRecords.resolved }).from(t.mistakeRecords).where(eq(t.mistakeRecords.userId, user.id)),
    studyStats(db, user.id),
  ]);
  const covBy = new Map(coverage.map((c) => [c.topicId, c.state as CoverageState]));
  const mBy = new Map(mastery.map((m) => [m.topicId, m]));
  const confBy = new Map<string, number>();
  for (const r of ratings) if (!confBy.has(r.topicId)) confBy.set(r.topicId, r.rating);
  const revBy = new Map(reviews.map((r) => [r.topicId, r.dueOn]));
  const openMistakes = new Map<string, number>();
  for (const m of mistakes) if (!m.resolved) openMistakes.set(m.topicId, (openMistakes.get(m.topicId) ?? 0) + 1);
  const courseOf = new Map(courses.map((c) => [c.id, c]));

  const rows = topics
    .filter((x) => courseOf.has(x.courseId))
    .sort((a, b) => courseOf.get(a.courseId)!.code.localeCompare(courseOf.get(b.courseId)!.code) || a.position - b.position)
    .map((x) => {
      const m = mBy.get(x.id);
      const band = (m?.band ?? "not_enough_evidence") as MasteryBand;
      const due = revBy.get(x.id);
      const attention: string[] = [];
      if (due && due <= today) attention.push("review due");
      if (band === "emerging" || band === "developing") attention.push(`mastery ${BAND_LABEL[band].toLowerCase()}`);
      if (openMistakes.get(x.id)) attention.push(`${openMistakes.get(x.id)} open mistake${openMistakes.get(x.id) === 1 ? "" : "s"}`);
      return { x, course: courseOf.get(x.courseId)!, m, band, conf: confBy.get(x.id), due, cov: covBy.get(x.id) ?? "not_started", attention };
    });
  const counts = { attention: rows.filter((r) => r.attention.length).length, unassessed: rows.filter((r) => r.band === "not_enough_evidence").length, all: rows.length };
  const show = (SHOWS as readonly string[]).includes(sp.show ?? "") ? (sp.show as (typeof SHOWS)[number]) : counts.attention ? "attention" : "all";
  const course = courses.find((c) => c.code === sp.course) ?? null;
  const visible = rows.filter((r) => (!course || r.course.id === course.id) && (show === "all" || (show === "attention" ? r.attention.length > 0 : r.band === "not_enough_evidence")));
  const q = (o: { show?: string; course?: string | null }) => {
    const p = new URLSearchParams();
    const s = o.show ?? show;
    const c = o.course === undefined ? course?.code : o.course;
    if (s !== "all" || sp.show) p.set("show", s);
    if (c) p.set("course", c);
    const str = p.toString();
    return str ? `/progress?${str}` : "/progress";
  };
  const chip = (on: boolean) => cn("rounded-full px-3 py-1.5 text-[13px] whitespace-nowrap", on ? "bg-[#1a1a1a] text-white" : "bg-white text-[rgba(26,26,26,0.7)] hover:text-[#1a1a1a]");
  const tested = rows.filter((r) => ["independently_tested", "completed"].includes(r.cov)).length;
  const mastered = rows.filter((r) => r.band === "proficient" || r.band === "secure").length;

  return (
    <ProgressFrame
      active="topics"
      context={`${tested} of ${rows.length} topics tested on your own, ${mastered} mastered. ${counts.attention ? `${counts.attention} need attention.` : "Nothing needs attention right now."} Confidence is how you feel; mastery is what the evidence shows.`}
    >
      <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="flex gap-1.5 overflow-x-auto" role="group" aria-label="Show">
          <Link href={q({ show: "attention" })} aria-current={show === "attention" ? "true" : undefined} className={chip(show === "attention")}>
            Needs attention · {counts.attention}
          </Link>
          <Link href={q({ show: "unassessed" })} aria-current={show === "unassessed" ? "true" : undefined} className={chip(show === "unassessed")}>
            Not assessed · {counts.unassessed}
          </Link>
          <Link href={q({ show: "all" })} aria-current={show === "all" ? "true" : undefined} className={chip(show === "all")}>
            All · {counts.all}
          </Link>
        </div>
        <div className="flex gap-1.5 overflow-x-auto" role="group" aria-label="Course">
          <Link href={q({ course: null })} aria-current={!course ? "true" : undefined} className={chip(!course)}>
            All courses
          </Link>
          {courses.map((c) => (
            <Link key={c.id} href={q({ course: c.code })} aria-current={course?.id === c.id ? "true" : undefined} className={chip(course?.id === c.id)}>
              {c.code}
            </Link>
          ))}
        </div>
      </div>

      <div className="nx-card overflow-hidden">
        <div className="hidden grid-cols-[2fr_1fr_1fr_1.1fr_0.8fr_0.8fr_auto] gap-3 border-b border-[var(--border)] px-6 py-2.5 lg:grid">
          {["Topic", "Coverage", "Confidence", "Demonstrated mastery", "Last assessed", "Next review", ""].map((h) => (
            <span key={h} className="nx-mono text-[11px] text-[rgba(26,26,26,0.5)]">
              {h}
            </span>
          ))}
        </div>
        <ul>
          {visible.map(({ x, course: c, m, band, conf, due, cov, attention }) => (
            <li key={x.id} className="grid grid-cols-1 items-start gap-x-3 gap-y-2 border-b border-[var(--border)] px-4 py-3 last:border-b-0 md:px-6 lg:grid-cols-[2fr_1fr_1fr_1.1fr_0.8fr_0.8fr_auto] lg:items-center">
              <div className="min-w-0">
                <p className="text-[15px] [overflow-wrap:anywhere]">
                  <span className="mr-1.5 font-mono text-[12px] text-[rgba(26,26,26,0.5)]">{c.code}</span>
                  {x.code && <span className="mr-1 text-[rgba(26,26,26,0.55)]">{x.code}</span>}
                  {x.title}
                </p>
                {attention.length > 0 && <p className="text-[12px] text-[rgba(26,26,26,0.6)]">{attention.join(" · ")}</p>}
                {/* phones: the three records on one line instead of five labelled fields */}
                <p className="mt-0.5 text-[13px] text-[rgba(26,26,26,0.62)] lg:hidden">
                  {COVERAGE_LABEL[cov]} · {conf ? `confidence ${conf}` : "not rated"} · {BAND_LABEL[band]}
                  {due && due <= today ? " · review due" : ""}
                </p>
              </div>
              <Cell label="Coverage">{COVERAGE_LABEL[cov]}</Cell>
              <Cell label="Confidence">{conf ? `${conf} · ${CONFIDENCE_LABEL[conf]}` : <span className="text-[rgba(26,26,26,0.5)]">Not rated</span>}</Cell>
              <Cell label="Mastery">
                {BAND_LABEL[band]}
                {m?.score != null && band !== "not_enough_evidence" && <span className="ml-1 text-[12px] text-[rgba(26,26,26,0.5)]">{Math.round(m.score * 100)}% · {m.attemptCount} attempts</span>}
              </Cell>
              <Cell label="Last assessed">{fmt(m?.lastEvidenceAt ?? null)}</Cell>
              <Cell label="Next review">{due ? (due <= today ? "Due now" : due) : "—"}</Cell>
              <div className="flex gap-2">
                <Link href={`/focus?topic=${x.id}`} className="inline-flex h-8 items-center rounded-[9px] bg-[#1a1a1a] px-3 text-[13px] text-white hover:opacity-90">
                  Start
                </Link>
                <TopicButton topicId={x.id} label={`Details for ${x.title}: coverage, confidence, mastery`} className="inline-flex h-8 items-center rounded-[9px] border border-[var(--border)] bg-white px-3 text-[13px] hover:bg-[rgb(246,246,246)]">
                  Details
                </TopicButton>
              </div>
            </li>
          ))}
          {!visible.length && (
            <li className="px-6 py-6 text-[15px] text-[rgba(26,26,26,0.7)]">
              {show === "attention" ? (
                <>
                  Nothing needs attention{course ? ` in ${course.code}` : ""}: no reviews due, no weak mastery, no open mistakes.{" "}
                  <Link href={q({ show: "all" })} className="underline underline-offset-2">
                    Show all topics
                  </Link>
                </>
              ) : (
                "No topics here."
              )}
            </li>
          )}
        </ul>
      </div>
      <p className="mt-3 px-1 text-[13px] text-[rgba(26,26,26,0.55)]">Studying a topic never marks it mastered: mastery needs at least three logged attempts, and Secure needs correct answers spaced over time. Open Details on any topic to rate confidence, change coverage or record a mistake.</p>

      <details className="nx-card mt-6">
        <summary className="cursor-pointer list-none px-5 py-4 text-[16px] font-medium hover:bg-[rgb(250,250,250)] md:px-6 [&::-webkit-details-marker]:hidden">Study statistics · focus time, attempts and mastery over time</summary>
        <div className="border-t border-[var(--border)] p-4 md:p-6">
          <StudyBento data={stats} title="Your study" subtitle="From logged work only" />
        </div>
      </details>
    </ProgressFrame>
  );
}

function Cell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <p className="text-[14px] max-lg:hidden">
      <span className="block text-[11px] text-[rgba(26,26,26,0.5)] lg:hidden">{label}</span>
      {children}
    </p>
  );
}
