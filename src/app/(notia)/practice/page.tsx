import { and, asc, desc, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { courseGrades } from "@/server/grades";
import { isoDayInTz } from "@/domain/dates";
import { practicePct } from "@/domain/review";
import Link from "next/link";
import { pct } from "@/notia/grade-text";
import { ProgressFrame } from "../progress/frame";
import { PracticeClient } from "./practice-client";

export const metadata = { title: "Practice exams" };


/**
 * Practice exams (a Learning Progress tab): a compact per-course summary with official grades shown beside it
 * but never mixed in, the log form, and every exam logged (edit or delete).
 */
export default async function PracticePage({ searchParams }: { searchParams: Promise<{ open?: string }> }) {
  const { open } = await searchParams;
  const user = await requireUser();
  const db = await getDb();
  const [courses, exams, topics] = await Promise.all([
    db.select().from(t.courses).where(and(eq(t.courses.userId, user.id), isNull(t.courses.archivedAt))).orderBy(asc(t.courses.code)),
    db.select().from(t.practiceExams).where(eq(t.practiceExams.userId, user.id)).orderBy(desc(t.practiceExams.takenOn), desc(t.practiceExams.createdAt)),
    db
      .select({ id: t.syllabusTopics.id, courseId: t.syllabusTopics.courseId, title: t.syllabusTopics.title, code: t.syllabusTopics.code, level: t.syllabusTopics.level })
      .from(t.syllabusTopics)
      .where(eq(t.syllabusTopics.userId, user.id))
      .orderBy(asc(t.syllabusTopics.position)),
  ]);
  const topicName = new Map(topics.map((x) => [x.id, `${x.code ? `${x.code} ` : ""}${x.title}`]));
  const today = isoDayInTz(new Date(), user.timezone ?? "America/Montreal");
  const grades = await Promise.all(courses.map((c) => courseGrades(db, user.id, c.id)));

  const summary = courses.map((c, idx) => {
    const xs = exams.filter((e) => e.courseId === c.id).sort((a, b) => a.takenOn.localeCompare(b.takenOn));
    const pcts = xs.map((e) => practicePct(e.marks, e.totalMarks)).filter((v): v is number => v != null);
    const last3 = pcts.slice(-3);
    return {
      c,
      n: xs.length,
      latest: pcts.at(-1) ?? null,
      avg3: last3.length ? last3.reduce((a, b) => a + b, 0) / last3.length : null,
      best: pcts.length ? Math.max(...pcts) : null,
      trend: pcts.length >= 2 ? `${pcts[0]}% → ${pcts.at(-1)}%` : null,
      official: grades[idx].analysis.gradedToDate,
    };
  });
  const examRows = exams.map((e) => ({
    id: e.id,
    courseId: e.courseId,
    course: courses.find((c) => c.id === e.courseId)?.code ?? "",
    name: e.name,
    takenOn: e.takenOn,
    totalMarks: e.totalMarks,
    marks: e.marks,
    pct: practicePct(e.marks, e.totalMarks),
    difficulty: e.difficulty,
    durationMin: e.durationMin,
    topicIds: e.topicIds,
    topics: e.topicIds.map((id) => topicName.get(id) ?? "").filter(Boolean),
    notes: e.notes,
  }));
  const clientProps = {
    today,
    courses: courses.map((c) => ({ id: c.id, code: c.code })),
    topics: topics.filter((x) => x.level === "topic").map((x) => ({ id: x.id, courseId: x.courseId, label: topicName.get(x.id)! })),
    exams: examRows,
  };

  return (
    <ProgressFrame
      active="practice"
      context={`${exams.length} practice exam${exams.length === 1 ? "" : "s"} logged. Mock exams and past papers show your trend; they never count toward a course grade.`}
    >
      <div className="space-y-6">
        <section aria-label="By course" className="nx-card overflow-hidden">
          <div className="hidden grid-cols-[1fr_0.6fr_0.8fr_0.9fr_0.7fr_1fr_1.1fr] gap-3 border-b border-[var(--border)] px-6 py-2.5 md:grid">
            {["Course", "Logged", "Latest", "Avg of last 3", "Best", "Trend", "Official (separate)"].map((h) => (
              <span key={h} className="nx-mono text-[11px] text-[rgba(26,26,26,0.5)]">
                {h}
              </span>
            ))}
          </div>
          <ul>
            {summary.map((r) => (
              <li key={r.c.id} className="grid grid-cols-2 gap-x-3 gap-y-1 border-b border-[var(--border)] px-5 py-3 text-[14px] last:border-b-0 md:grid-cols-[1fr_0.6fr_0.8fr_0.9fr_0.7fr_1fr_1.1fr] md:items-center md:px-6">
                <p className="col-span-2 text-[15px] font-medium md:col-span-1">{r.c.code}</p>
                <P label="Logged">{r.n}</P>
                <P label="Latest">{r.latest == null ? "—" : `${r.latest}%`}</P>
                <P label="Avg of last 3">{r.avg3 == null ? "—" : `${r.avg3.toFixed(1)}%`}</P>
                <P label="Best">{r.best == null ? "—" : `${r.best}%`}</P>
                <P label="Trend">{r.trend ?? <span className="text-[rgba(26,26,26,0.5)]">needs two</span>}</P>
                <P label="Official (separate)">
                  <Link href={`/grades/${r.c.id}`} className="underline-offset-2 hover:underline">
                    {r.official == null ? "Nothing graded yet" : `${pct(r.official)} graded so far`}
                  </Link>
                </P>
              </li>
            ))}
          </ul>
        </section>

        <details className="nx-card" open={open === "log" || !exams.length}>
          <summary className="cursor-pointer list-none px-5 py-4 text-[16px] font-medium hover:bg-[rgb(250,250,250)] md:px-6 [&::-webkit-details-marker]:hidden">+ Log a practice exam</summary>
          <div className="border-t border-[var(--border)] px-5 py-4 md:px-6">
            <PracticeClient {...clientProps} only="form" />
          </div>
        </details>

        <section aria-labelledby="all-exams" className="space-y-2">
          <h2 id="all-exams" className="px-1 text-[20px] font-medium tracking-[-0.02em]">
            All practice exams · {exams.length}
          </h2>
          <div className="nx-card px-5 py-4 md:px-6">
            <PracticeClient {...clientProps} only="list" />
          </div>
        </section>
      </div>
    </ProgressFrame>
  );
}

function P({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <p>
      <span className="block text-[11px] text-[rgba(26,26,26,0.5)] md:hidden">{label}</span>
      {children}
    </p>
  );
}
