import { phys204Category } from "@/domain/phys204-syllabus";
import Link from "next/link";
import { and, asc, desc, eq, isNull, count, max } from "drizzle-orm";
import { Search, BookOpen } from "lucide-react";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { studyPracticeScores } from "@/server/ai-study";
import { studyStats } from "@/server/stats";
import { isoDayInTz } from "@/domain/dates";
import { type CoverageState, type MasteryBand } from "@/domain/mastery";
import { isMastered, percentage, progressSummary } from "@/domain/progress";
import { StudyBento } from "@/components/stats/study-bento";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { ProgressFrame } from "./frame";
import { PercentBar, TopicProgressRow, type ProgressTopic } from "./topic-progress";

export const metadata = { title: "Learning Progress" };
const FILTERS = [
  { key: "all", label: "All topics" },
  { key: "not_mastered", label: "Not yet mastered" },
  { key: "unassessed", label: "Not assessed" },
  { key: "mastered", label: "Mastered" },
  { key: "attention", label: "Needs review" },
] as const;
type Filter = (typeof FILTERS)[number]["key"];
const needsReview = (topic: ProgressTopic) => topic.reviewDue || topic.openMistakes > 0 || topic.band === "emerging" || topic.band === "developing";

export default async function ProgressPage({ searchParams }: { searchParams: Promise<{ show?: string; course?: string; q?: string }> }) {
  const sp = await searchParams;
  const user = await requireUser();
  const db = await getDb();
  const timezone = user.timezone ?? "America/Montreal";
  const today = isoDayInTz(new Date(), timezone);
  const [courses, nodes, coverage, mastery, ratings, reviews, mistakes, stats, aiScores, evidence] = await Promise.all([
    db.select().from(t.courses).where(and(eq(t.courses.userId, user.id), isNull(t.courses.archivedAt))).orderBy(asc(t.courses.code)),
    db.select().from(t.syllabusTopics).where(eq(t.syllabusTopics.userId, user.id)).orderBy(asc(t.syllabusTopics.position), asc(t.syllabusTopics.title)),
    db.select().from(t.topicCoverage).where(eq(t.topicCoverage.userId, user.id)),
    db.select().from(t.topicMastery).where(eq(t.topicMastery.userId, user.id)),
    db.select().from(t.confidenceRatings).where(eq(t.confidenceRatings.userId, user.id)).orderBy(desc(t.confidenceRatings.createdAt)),
    db.select().from(t.reviewSchedules).where(eq(t.reviewSchedules.userId, user.id)),
    db.select({ topicId: t.mistakeRecords.topicId }).from(t.mistakeRecords).where(and(eq(t.mistakeRecords.userId, user.id), eq(t.mistakeRecords.resolved, false))),
    studyStats(db, user.id),
    studyPracticeScores(db,user.id),
    db.select({topicId:t.questionAttempts.topicId,attempts:count(),last:max(t.questionAttempts.attemptedAt)}).from(t.questionAttempts).where(eq(t.questionAttempts.userId,user.id)).groupBy(t.questionAttempts.topicId),
  ]);
  const coverageBy = new Map(coverage.map(x => [x.topicId, x.state as CoverageState]));
  const masteryBy = new Map(mastery.map(x => [x.topicId, x]));
  const evidenceBy = new Map(evidence.map(x=>[x.topicId,x]));
  const confidenceBy = new Map<string, number>();
  for (const rating of ratings) if (!confidenceBy.has(rating.topicId)) confidenceBy.set(rating.topicId, rating.rating);
  const reviewBy = new Map(reviews.map(x => [x.topicId, x.dueOn]));
  const mistakesBy = new Map<string, number>();
  for (const mistake of mistakes) mistakesBy.set(mistake.topicId, (mistakesBy.get(mistake.topicId) ?? 0) + 1);
  const nodeBy = new Map(nodes.map(x => [x.id, x]));
  const children = new Map<string | null, typeof nodes>();
  for (const node of nodes) children.set(node.parentId, [...(children.get(node.parentId) ?? []), node]);
  const ordered: typeof nodes = [];
  const visited = new Set<string>();
  function visit(node: (typeof nodes)[number]) {
    if (visited.has(node.id)) return;
    visited.add(node.id); ordered.push(node);
    for (const child of children.get(node.id) ?? []) visit(child);
  }
  for (const node of nodes) if (!node.parentId || !nodeBy.has(node.parentId)) visit(node);
  for (const node of nodes) visit(node);
  const activeIds = new Set(courses.map(x => x.id));
  const rows: ProgressTopic[] = ordered.filter(x => activeIds.has(x.courseId) && x.status==="confirmed" && x.level === "topic").map(node => {
    const m = masteryBy.get(node.id);
    const reviewOn = reviewBy.get(node.id) ?? null;
    const ancestors: string[] = [];
    const seen = new Set([node.id]);
    let parent = node.parentId ? nodeBy.get(node.parentId) : undefined;
    while (parent && !seen.has(parent.id) && parent.courseId === node.courseId) {
      seen.add(parent.id);
      ancestors.unshift(`${parent.code ? `${parent.code} · ` : ""}${parent.title}`);
      parent = parent.parentId ? nodeBy.get(parent.parentId) : undefined;
    }
    return {
      id: node.id, title: node.title, code: node.code, courseId: node.courseId,
      group: courses.find(c=>c.id===node.courseId)?.code==="PHYS204" ? phys204Category(node.code) : ancestors.join(" / ") || "Course topics",
      coverage: coverageBy.get(node.id) ?? "not_started",
      band: (m?.band ?? "not_enough_evidence") as MasteryBand,
      score: m?.score ?? null, attempts: Number(evidenceBy.get(node.id)?.attempts ?? 0),
      confidence: confidenceBy.get(node.id) ?? null, reviewOn,
      reviewDue: !!reviewOn && reviewOn <= today,
      openMistakes: mistakesBy.get(node.id) ?? 0, lastAssessed: evidenceBy.get(node.id)?.last ?? null,
    };
  });
  const course = courses.find(x => x.code === sp.course) ?? null;
  const scoped = rows.filter(x => !course || x.courseId === course.id);
  const summary = progressSummary(rows);
  const aiScore=Object.entries(aiScores).filter(([id])=>activeIds.has(id)).reduce((sum,[,s])=>({marks:sum.marks+s.marks,totalMarks:sum.totalMarks+s.totalMarks,answers:sum.answers+s.answers}),{marks:0,totalMarks:0,answers:0});
  const search = typeof sp.q === "string" ? sp.q.trim().slice(0, 200) : "";
  const show: Filter = FILTERS.some(x => x.key === sp.show) ? sp.show as Filter : "all";
  const searched = scoped.filter(x => `${x.title} ${x.code ?? ""} ${x.group}`.toLowerCase().includes(search.toLowerCase()));
  const matches = (topic: ProgressTopic, filter: Filter) => filter === "all" || (filter === "not_mastered" ? !isMastered(topic.band) : filter === "unassessed" ? topic.attempts === 0 && topic.band === "not_enough_evidence" : filter === "mastered" ? isMastered(topic.band) : needsReview(topic));
  const visible = searched.filter(x => matches(x, show));
  const href = (filter = show, code: string | null = course?.code ?? null, query = search) => {
    const p = new URLSearchParams();
    if (filter !== "all") p.set("show", filter);
    if (code) p.set("course", code);
    if (query) p.set("q", query);
    return `/progress${p.size ? `?${p}` : ""}`;
  };
  return (
    <ProgressFrame active="topics" context="Find what to practise next, one subject at a time.">
      <p className="np-overview-scope">Overall progress · Confirmed topics across all subjects</p>
      <section aria-label="Progress overview" className={"np-summaryGrid"}>
        <Card className={"np-metric"}>
          <p className={"np-metricLabel"}>Topics assessed</p>
          <p className={"np-metricValue"}>{summary.assessedPercent}%</p>
          <PercentBar value={summary.assessedPercent} label="Percentage of topics assessed" />
          <p className={"np-metricDetail"}>{summary.assessed} of {summary.total} topics · {summary.learning} still building mastery</p>
        </Card>
        <Metric label="Mastered" count={summary.mastered} detail="Confirmed by repeated answer evidence" href={href("mastered", null, "")} />
        <Metric label="Not assessed" count={summary.unassessed} detail="No saved answers yet" href={href("unassessed", null, "")} />
        <Metric label="Reviews due" count={summary.reviewDue} detail={`${summary.openMistakes} unresolved mistake${summary.openMistakes===1 ? "" : "s"}`} href={href("attention", null, "")} />
      </section>
      <p className="np-overview-scope">A saved assessment updates Topics assessed. Mastery needs at least 3 answers per topic. Guided practice is excluded.</p>
      {aiScore.answers>0 && <section className="np-ai-score-summary" aria-label="Saved practice score"><div><strong>Practice · {percentage(aiScore.marks,aiScore.totalMarks)}%</strong><p>{aiScore.marks}/{aiScore.totalMarks} marks · {aiScore.answers} saved {aiScore.answers===1 ? "answer" : "answers"}</p></div><span>Practice score · Separate from mastery and course grades</span><Link href="/ai-study">Continue practice →</Link></section>}
      <section aria-label="Progress by subject" className={"np-subjects"}>
        {courses.map(c => {
          const s = progressSummary(rows.filter(x => x.courseId === c.id));
          return <Link key={c.id} href={href("all", c.code, "")} aria-label={`Show all ${c.code} topics`}>
            <Card className={"np-subject"}>
              <div className="flex items-center justify-between gap-4"><span className="text-base font-semibold">{c.code}</span><span className="text-lg font-semibold tabular-nums">{s.assessed} / {s.total} assessed</span></div>
              <p className={"np-metricDetail"}>{c.title}</p>
              <PercentBar value={s.assessedPercent} label={`${c.code} topics assessed`} />
              <p className={"np-metricDetail"}>{s.mastered} mastered · {s.learning} building mastery · {s.unassessed} not assessed</p>
            </Card>
          </Link>;
        })}
      </section>
      <section aria-label="Topic explorer">
        <div className={"np-sectionHeading"}>
          <div><h2>Explore your topics</h2><p>Choose a subject, then find the topics you want to work on.</p></div>
          <form action="/progress" className="flex w-full gap-2 sm:w-auto" role="search">
            {course && <input type="hidden" name="course" value={course.code} />}{show !== "all" && <input type="hidden" name="show" value={show} />}
            <label className="relative min-w-0 flex-1"><span className="sr-only">Search topics</span><Search size={17} className="absolute left-3 top-3.5 text-stone-500" aria-hidden /><Input type="search" name="q" defaultValue={search} placeholder="Search topics or chapters" className="h-11 bg-white pl-10 text-base sm:w-64" /></label>
            <Button type="submit" className="h-11 px-4">Search</Button>
          </form>
        </div>
        <Card className={"np-filters"}>
          <div className={"np-filterRow"} role="group" aria-label="Course filter"><Link href={href(show, null)} className={"np-filter"} aria-current={!course ? "true" : undefined}>All subjects</Link>{courses.map(c => <Link key={c.id} href={href(show, c.code)} className={"np-filter"} aria-current={course?.id === c.id ? "true" : undefined}>{c.code}</Link>)}</div>
          <div className={"np-filterRow"} role="group" aria-label="Mastery filter">{FILTERS.map(f => <Link key={f.key} href={href(f.key)} className={"np-filter"} aria-current={show === f.key ? "true" : undefined}>{f.label}<span className="tabular-nums opacity-60">{searched.filter(x => matches(x, f.key)).length}</span></Link>)}</div>
        </Card>
        <div className={"np-resultCount"}><p>Showing <strong>{visible.length}</strong> of {scoped.length} topics{search ? ` matching “${search}”` : ""}{course ? ` in ${course.code}` : ""}.</p>{(search || course || show !== "all") && <Link href="/progress" className="underline underline-offset-4">Reset filters</Link>}</div>
        <div className="space-y-6">
          {courses.map(c => {
            const courseRows = visible.filter(x => x.courseId === c.id);
            if (!courseRows.length) return null;
            const groups = new Map<string, ProgressTopic[]>();
            for (const row of courseRows) groups.set(row.group, [...(groups.get(row.group) ?? []), row]);
            return <section key={c.id} aria-label={`${c.code} topics`}>
              <Card className={"np-courseList"}>
                <div className={"np-courseHeading"}><div><h3>{c.code} <span className="font-normal text-stone-500">· {c.title}</span></h3><p>{courseRows.length} topic{courseRows.length === 1 ? "" : "s"} shown</p></div><Link href={`/courses/${c.id}`} className="text-sm text-stone-600 underline underline-offset-4">View syllabus</Link></div>
                {[...groups].map(([name, items], index) => <details key={name} open={!!search || show !== "all" || (course?.id === c.id && index === 0)} className={"np-group"}><summary><span className="ml-2">{name}</span><span className="ml-2 font-normal text-stone-400">{items.length} topics</span></summary><ul>{items.map(topic => <TopicProgressRow key={topic.id} topic={topic} timezone={timezone} />)}</ul></details>)}
              </Card>
            </section>;
          })}
          {!visible.length && <Card className="items-center px-6 py-12 text-center"><BookOpen size={28} className="text-stone-400" aria-hidden /><h3 className="text-lg font-medium">{rows.length ? "No topics match these filters" : "Start with your course syllabus"}</h3><p className="max-w-lg text-base text-stone-500">{rows.length ? "Try a different subject, search term, or mastery filter." : "Import your syllabus or add topics to a course. Every topic will appear here, including those you have not started."}</p><Link href={rows.length ? "/progress" : "/courses"} className="text-sm font-medium underline underline-offset-4">{rows.length ? "Show all topics" : "Open My Courses"}</Link></Card>}
        </div>
      </section>
      <details className={"np-help"}><summary>What do the percentages mean?</summary><div className={"np-helpContent"}><p><strong>Topics mastered</strong> is the share of topics with Proficient or Secure evidence. It is {summary.mastered} out of {summary.total} across your subjects. {summary.started} topics have been started ({percentage(summary.started, summary.total)}%).</p><p><strong>Study coverage</strong> follows six stages: Not started (0%), Introduced (20%), Learning (40%), Practising (60%), Independently tested (80%), Covered (100%). This is how far you have worked through the topic.</p><p><strong>Mastery evidence</strong> comes from your answers, weighted for hints, difficulty, and recency. Not assessed means no saved answer evidence. After an answer is saved, mastery may still need more evidence; this is not a zero score. At least three attempts and enough recent evidence are required. Secure also needs an independent medium or hard answer and spaced-retention evidence. Confidence is a separate self-rating in Details.</p></div></details>
      <details className={"np-help"}><summary>More study statistics</summary><div className={"np-helpContent"}><StudyBento data={stats} title="Your study" subtitle="From logged work only" /></div></details>
    </ProgressFrame>
  );
}
function Metric({ label, count, detail, href }: { label: string; count: number; detail: string; href: string }) {
  return <Link href={href}><Card className={"np-metric"}><p className={"np-metricLabel"}>{label}</p><p className={"np-metricValue"}>{count}</p><p className={"np-metricDetail"}>{detail}</p></Card></Link>;
}
