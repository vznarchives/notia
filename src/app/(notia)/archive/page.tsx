import { asc, desc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { isoDayInTz } from "@/domain/dates";
import { categoryLabel, isDue } from "@/domain/review";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { ProgressFrame } from "../progress/frame";
import { AddMistake, MistakeDetail, type JournalItem } from "./journal";

export const metadata = { title: "Mistake journal" };

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/**
 * Mistake journal (a Learning Progress tab): due reviews first. Each mistake opens in place to review,
 * resolve, edit or delete it. Recording a new one is one click away at the top.
 */
export default async function ArchivePage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const sp = await searchParams;
  const user = await requireUser();
  const db = await getDb();
  const [rows, topics] = await Promise.all([
    db
      .select({ m: t.mistakeRecords, topic: t.syllabusTopics, course: t.courses })
      .from(t.mistakeRecords)
      .innerJoin(t.syllabusTopics, eq(t.mistakeRecords.topicId, t.syllabusTopics.id))
      .innerJoin(t.courses, eq(t.syllabusTopics.courseId, t.courses.id))
      .where(eq(t.mistakeRecords.userId, user.id))
      .orderBy(desc(t.mistakeRecords.createdAt)),
    db
      .select({ id: t.syllabusTopics.id, title: t.syllabusTopics.title, code: t.syllabusTopics.code, level: t.syllabusTopics.level, course: t.courses.code })
      .from(t.syllabusTopics)
      .innerJoin(t.courses, eq(t.syllabusTopics.courseId, t.courses.id))
      .where(eq(t.syllabusTopics.userId, user.id))
      .orderBy(asc(t.courses.code), asc(t.syllabusTopics.position)),
  ]);
  const today = isoDayInTz(new Date(), user.timezone ?? "America/Montreal");
  const topicOptions = topics.filter((x) => x.level === "topic" || x.level === "subtopic").map((x) => ({ id: x.id, label: `${x.course} · ${x.code ? `${x.code} ` : ""}${x.title}` }));
  const items: JournalItem[] = rows.map((r) => ({
    id: r.m.id,
    topicId: r.topic.id,
    topic: `${r.topic.code ? `${r.topic.code} ` : ""}${r.topic.title}`,
    course: r.course.code,
    question: r.m.question ?? r.m.description,
    studentAnswer: r.m.studentAnswer,
    correctAnswer: r.m.correctAnswer,
    explanation: r.m.explanation,
    category: r.m.category,
    resolved: r.m.resolved,
    resolvedAt: r.m.resolvedAt ? r.m.resolvedAt.toLocaleDateString("en-CA", { month: "short", day: "numeric" }) : null,
    nextReviewOn: r.m.nextReviewOn,
    reviewStep: r.m.reviewStep,
    at: r.m.createdAt.toLocaleDateString("en-CA", { month: "short", day: "numeric" }),
    fromSession: !!r.m.attemptId,
    difficulty: null,
  }));
  const due = items.filter((i) => !i.resolved && isDue(i.nextReviewOn, today));
  const later = items.filter((i) => !i.resolved && !isDue(i.nextReviewOn, today));
  const resolved = items.filter((i) => i.resolved);
  const byCategory = new Map<string, number>();
  for (const i of items.filter((x) => !x.resolved)) byCategory.set(i.category, (byCategory.get(i.category) ?? 0) + 1);
  const topCategory = [...byCategory.entries()].sort((a, b) => b[1] - a[1])[0];
  const status = (i: JournalItem) => (i.resolved ? "resolved" : isDue(i.nextReviewOn, today) ? "review due" : `next review ${i.nextReviewOn ?? "not set"}`);

  const show = sp.show === "later" ? "later" : sp.show === "resolved" ? "resolved" : "due";
  const list = show === "due" ? due : show === "later" ? later : resolved;
  const chip = (on: boolean) => cn("rounded-full px-3 py-1.5 text-[13px] whitespace-nowrap", on ? "bg-[#1a1a1a] text-white" : "bg-white text-[rgba(26,26,26,0.7)] hover:text-[#1a1a1a]");

  return (
    <ProgressFrame
      active="journal"
      context={
        items.length
          ? `${plural(due.length, "mistake")} to review today, ${later.length} waiting for later, ${resolved.length} resolved.${topCategory ? ` Most open ones are “${categoryLabel(topCategory[0]).toLowerCase()}”.` : ""} Nothing here counts against you.`
          : "No mistakes recorded yet. When a problem doesn't work out, write it down here; it comes back when it's worth revisiting."
      }
    >
      <div className="space-y-4">
        <details className="nx-card" open={!items.length}>
          <summary className="cursor-pointer list-none px-5 py-4 text-[16px] font-medium hover:bg-[rgb(250,250,250)] md:px-6 [&::-webkit-details-marker]:hidden">+ Record a mistake</summary>
          <div className="border-t border-[var(--border)] px-5 py-4 md:px-6">
            <AddMistake topics={topicOptions} />
          </div>
        </details>

        <div className="flex gap-1.5 overflow-x-auto" role="group" aria-label="Show">
          <Link href="/archive" aria-current={show === "due" ? "true" : undefined} className={chip(show === "due")}>
            Due today · {due.length}
          </Link>
          <Link href="/archive?show=later" aria-current={show === "later" ? "true" : undefined} className={chip(show === "later")}>
            Later · {later.length}
          </Link>
          <Link href="/archive?show=resolved" aria-current={show === "resolved" ? "true" : undefined} className={chip(show === "resolved")}>
            Resolved · {resolved.length}
          </Link>
        </div>

        <div className="nx-card overflow-hidden">
          {list.map((i) => (
            <details key={i.id} className="group border-b border-[var(--border)] last:border-b-0">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 px-5 py-4 hover:bg-[rgb(250,250,250)] md:px-6 [&::-webkit-details-marker]:hidden">
                <span className="min-w-0">
                  <span className="block text-[15px]">
                    <span className="mr-2 font-mono text-[12px] text-[rgba(26,26,26,0.5)]">{i.course}</span>
                    {i.question.length > 120 ? `${i.question.slice(0, 120)}…` : i.question}
                  </span>
                  <span className="text-[12px] text-[rgba(26,26,26,0.55)]">
                    {i.topic} · {categoryLabel(i.category)} · {status(i)}
                  </span>
                </span>
                <span aria-hidden className="pt-0.5 text-[rgba(26,26,26,0.5)] transition-transform group-open:rotate-180">
                  ⌄
                </span>
              </summary>
              <div className="border-t border-[var(--border)] bg-[rgb(252,252,252)] px-5 py-4 md:px-6">
                <p className="mb-3 whitespace-pre-wrap text-[15px]">{i.question}</p>
                <MistakeDetail i={i} topics={topicOptions} today={today} />
              </div>
            </details>
          ))}
          {!list.length && (
            <p className="px-6 py-6 text-[15px] text-[rgba(26,26,26,0.7)]">
              {show === "due" ? "Nothing to review today." : show === "later" ? "Nothing waiting for later." : "Nothing resolved yet. A mistake is resolved by a new, independent correct answer on the same skill."}
            </p>
          )}
        </div>
        <p className="px-1 text-[13px] text-[rgba(26,26,26,0.55)]">Each review that goes well pushes the next one out: 1, 3, 7, 14, then 30 days. A mistake is only resolved by solving a new question on the same skill on your own, never by reading the solution.</p>
      </div>
    </ProgressFrame>
  );
}
