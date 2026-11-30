import { asc, desc, eq } from "drizzle-orm";
import Link from "next/link";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { isoDayInTz } from "@/domain/dates";
import { categoryLabel, isDue } from "@/domain/review";
import {learningEventSchema} from "@/server/connect/events";
import {StudyDiagram} from "@/components/study-diagram";
import type {StudyDiagram as Diagram} from "@/domain/study-diagram";
import {StudyMath} from "@/components/study-math";
import {NxTabs} from "@/notia/page-header";
import {addDays} from "@/domain/dates";
import "katex/dist/katex.min.css";
import "./journal.css";
import "../ai-study/study-room.css";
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
  const [rows, topics,events] = await Promise.all([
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
    db.select({payload:t.learningEvents.payload}).from(t.learningEvents).where(eq(t.learningEvents.userId,user.id)).orderBy(desc(t.learningEvents.createdAt)),
  ]);
  const diagrams=new Map<string,Diagram>();for(const event of events){const parsed=learningEventSchema.safeParse(event.payload);if(parsed.success)for(const a of parsed.data.attempts){const key=a.topicId+"\n"+a.question;if(a.diagram&&!diagrams.has(key))diagrams.set(key,a.diagram);}}
  const today = isoDayInTz(new Date(), user.timezone ?? "America/Montreal");
  const topicOptions = topics.filter((x) => x.level === "topic" || x.level === "subtopic").map((x) => ({ id: x.id, label: `${x.course} · ${x.code ? `${x.code} ` : ""}${x.title}` }));
  const items: JournalItem[] = rows.map((r) => ({
    id: r.m.id,
    topicId: r.topic.id,
    topic: `${r.topic.code ? `${r.topic.code} ` : ""}${r.topic.title}`,
    course: r.course.code,
    question: r.m.question ?? r.m.description,
    diagram:diagrams.get(r.topic.id+"\n"+(r.m.question??r.m.description))??null,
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
  const reviewDate=(date:string|null)=>date?new Date(`${date}T12:00:00Z`).toLocaleDateString("en-CA",{month:"short",day:"numeric",timeZone:user.timezone}):"Not scheduled";
  const status=(i:JournalItem)=>i.resolved?"Resolved":isDue(i.nextReviewOn,today)?"Review today":i.nextReviewOn===addDays(today,1)?`Tomorrow · ${reviewDate(i.nextReviewOn)}`:`Review ${reviewDate(i.nextReviewOn)}`;

  const open = [...due, ...later];
  const show = sp.show === "later" ? "later" : sp.show === "resolved" ? "resolved" : sp.show === "due" ? "due" : "all";
  const list = show === "all" ? open : show === "due" ? due : show === "later" ? later : resolved;

  return (
    <div className="notia-journal-page"><ProgressFrame
      active="journal"
      context={
        items.length
          ? `${plural(open.length, "mistake")} to practise · ${due.length ? `${due.length} due today` : "None due today"}.`
          : "Save a mistake now. Practise it again when you are ready."
      }
    >
      <div className="space-y-4">
        <details className="nx-card">
          <summary className="cursor-pointer list-none px-5 py-4 text-[16px] font-medium hover:bg-[rgb(250,250,250)] md:px-6 [&::-webkit-details-marker]:hidden">+ Record a mistake</summary>
          <div className="border-t border-[var(--border)] px-5 py-4 md:px-6">
            <AddMistake topics={topicOptions} />
          </div>
        </details>

        <NxTabs label="Journal review status" active={show} tabs={[{key:"all",label:"All mistakes",href:"/archive",count:open.length},{key:"due",label:"Due today",href:"/archive?show=due",count:due.length},{key:"later",label:"Upcoming",href:"/archive?show=later",count:later.length},{key:"resolved",label:"Resolved",href:"/archive?show=resolved",count:resolved.length}]}/>

        <div className="notia-journal-list">
          {list.map((i) => (
            <details key={i.id} className="group border-b border-[var(--border)] last:border-b-0">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 px-5 py-4 hover:bg-[rgb(250,250,250)] md:px-6 [&::-webkit-details-marker]:hidden">
                <div className="notia-journal-summary"><div className="notia-journal-row-heading"><span className="notia-journal-course">{i.course}</span><strong>{i.topic}</strong></div><div className="notia-journal-question-preview"><StudyMath text={i.question}/></div><div className="notia-journal-row-meta"><span className={i.resolved?"notia-journal-resolved":isDue(i.nextReviewOn,today)?"notia-journal-due":""}>{status(i)}</span>{i.category!=="other"&&<span>{categoryLabel(i.category)}</span>}</div></div>
                <span aria-hidden className="pt-0.5 text-[rgba(26,26,26,0.5)] transition-transform group-open:rotate-180">
                  ⌄
                </span>
              </summary>
              <div className="border-t border-[var(--border)] bg-[rgb(252,252,252)] px-5 py-4 md:px-6">
                <section className="notia-journal-question-full"><h3>Question</h3><StudyMath text={i.question}/><StudyDiagram diagram={i.diagram}/></section>
                <MistakeDetail i={i} topics={topicOptions} today={today} />
              </div>
            </details>
          ))}
          {!list.length && (
            <div className="notia-journal-empty"><p>
              {show === "all" ? "No open mistakes. Your saved mistakes will appear here." : show === "due" ? "Nothing is due today. You can still practise your upcoming mistakes." : show === "later" ? "No upcoming reviews." : "Nothing resolved yet. Resolve a mistake after a fresh, independent correct answer."}
            </p>{show!=="all"&&open.length>0&&<Link href="/archive">View all {open.length} mistakes →</Link>}</div>
          )}
        </div>
        <details className="notia-help"><summary>How reviews work</summary><p>Reviews are spaced 1, 3, 7, 14, then 30 days apart. Resolve a mistake by answering a new question on the same skill correctly, without help.</p></details>
      </div>
    </ProgressFrame></div>
  );
}
