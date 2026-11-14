import { asc, desc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { isoDayInTz } from "@/domain/dates";
import { categoryLabel, isDue } from "@/domain/review";
import { NotiaAccordion } from "@/notia/accordion";
import { NotiaStatement } from "@/notia/statement";
import { AddMistake, MistakeDetail, type JournalItem } from "./journal";

export const metadata = { title: "Mistake journal" };

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/**
 * Mistake journal, built from the template's Statement (due, open, resolved) and FAQ accordion
 * (one row per mistake, due ones first, each holding its review and resolve actions; plus "Record a mistake").
 */
export default async function ArchivePage() {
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

  return (
    <>
      <NotiaStatement
        c={{
          statement: items.length
            ? `${plural(due.length, "mistake")} to review today, ${later.length} waiting for later, ${resolved.length} resolved. Nothing here counts against you.`
            : "No mistakes recorded yet. When a problem doesn't work out, write it down here; it comes back when it's worth revisiting.",
          intro: "Reviewing a mistake moves it further out. It's only resolved when you solve a new question on the same skill on your own, never by reading the solution.",
          big: { value: String(due.length), label: "Reviews due today." },
          people: { value: String(later.length), label: later.length === 1 ? "mistake waiting for a later review" : "mistakes waiting for a later review" },
          small: { value: String(resolved.length), label: "Resolved with a new, independent answer." },
          dial: { title: "Spaced review", label: "Each review that goes well pushes the next one out: 1, 3, 7, 14, then 30 days." },
          quote: {
            text: topCategory ? `Most open mistakes are “${categoryLabel(topCategory[0]).toLowerCase()}” (${topCategory[1]}). That pattern is worth a focused session.` : "No open mistakes, so there's no pattern to watch right now.",
            by: "Recurring pattern",
            badge: due[0]?.course ?? later[0]?.course ?? "",
          },
          news: "A mistake is resolved by a new correct answer on the same skill, without hints. That answer also counts as mastery evidence and grows a new leaf.",
        }}
      />
      <NotiaAccordion
        c={{
          eyebrow: "MISTAKE JOURNAL",
          intro: "Due reviews first, then the rest, then what you've resolved. Open one to review, resolve, edit or delete it.",
          title: items.length ? "Every mistake, kept kindly." : "Record your first mistake.",
          cta: { label: "Practice", href: "/practice" },
          initialOpen: items.length ? -1 : 0,
          rows: [
            { q: "Record a mistake", body: <div className="notia-ui-dark"><AddMistake topics={topicOptions} /></div> },
            ...[...due, ...later, ...resolved].map((i) => ({
              q: `${i.course} · ${i.question.length > 80 ? `${i.question.slice(0, 80)}…` : i.question} · ${status(i)}`,
              body: (
                <div className="notia-ui-dark">
                  <p className="mb-3 text-[15px]">{i.question}</p>
                  <MistakeDetail i={i} topics={topicOptions} today={today} />
                </div>
              ),
            })),
          ],
          more: {
            heading: "Keep going",
            intro: "Mistakes are evidence. These are the places that evidence gets used.",
            cta: { label: "Progress", href: "/progress" },
            items: [
              { href: "/focus", tag: "Focus", title: "Solve a new one on your own", text: "A focus session on the same topic is the way to resolve a mistake for real.", where: "Focus session" },
              { href: "/practice", tag: "Practice", title: "Log the practice exam it came from", text: "Practice exams track your trend, apart from official grades.", where: "Practice exams" },
              { href: "/greenhouse", tag: "Growth", title: "Corrected mistakes grow new leaves", text: "Every resolved mistake adds growth to that course's plant. Plants never shrink.", where: "Conservatory" },
            ],
          },
        }}
      />
    </>
  );
}
