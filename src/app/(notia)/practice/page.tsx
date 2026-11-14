import { and, asc, desc, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { courseGrades } from "@/server/grades";
import { isoDayInTz } from "@/domain/dates";
import { practicePct } from "@/domain/review";
import { NotiaAccordion } from "@/notia/accordion";
import { NotiaPricing } from "@/notia/pricing";
import { pct } from "@/notia/grade-text";
import type { PricingTier } from "@/notia/types";
import { PracticeClient } from "./practice-client";

export const metadata = { title: "Practice exams" };

const DIFF = ["", "easier", "typical", "harder"];

/**
 * Practice exams, built from the template's Pricing (practice per course; the switch shows official grades
 * beside them, kept apart) and FAQ accordion (log a practice exam, all practice exams).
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

  const shown = courses.slice(0, 4);
  const practiceTier = (c: (typeof courses)[number]): PricingTier => {
    const xs = exams.filter((e) => e.courseId === c.id).sort((a, b) => a.takenOn.localeCompare(b.takenOn));
    const pcts = xs.map((e) => practicePct(e.marks, e.totalMarks)).filter((v): v is number => v != null);
    const last3 = pcts.slice(-3);
    const latest = xs.at(-1);
    return {
      name: c.code,
      figure: pcts.length ? `${pcts.at(-1)}%` : "—",
      unit: "",
      caption: pcts.length ? "Latest practice score" : "No practice logged yet",
      summary: latest ? `${latest.name}, ${latest.takenOn}${latest.difficulty ? ` · ${DIFF[latest.difficulty]}` : ""}` : `Log a past paper or mock exam for ${c.code}.`,
      cta: "Log",
      href: "/practice?open=log",
      points: [
        `${xs.length} logged`,
        last3.length ? `Average of last ${last3.length}: ${(last3.reduce((s, v) => s + v, 0) / last3.length).toFixed(1)}%` : "No average yet",
        pcts.length ? `Best ${Math.max(...pcts)}%` : "No best yet",
        pcts.length >= 2 ? `Trend ${pcts.at(-1)! >= pcts[0] ? "up" : "down"} since the first (${pcts[0]}%)` : "Two or more show a trend",
      ],
    };
  };
  const officialTier = (c: (typeof courses)[number]): PricingTier => {
    const g = grades[courses.indexOf(c)];
    return {
      name: c.code,
      figure: pct(g.analysis.gradedToDate),
      unit: "",
      caption: "Official: graded to date",
      summary: "From your entered grades only. Practice scores are never mixed in.",
      cta: "Grades",
      href: `/grades/${c.id}`,
      points: [`Secured ${pct(g.analysis.secured)}`, g.analysis.projected == null ? "No forecast yet" : `Forecast ${pct(g.analysis.projected)}`, `Target ${g.target}%`, `${pct(g.analysis.remainingWeight, 0)} still open`],
    };
  };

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
    <>
      <NotiaPricing
        c={{
          heading: "Practice",
          intro: "Mock exams and past papers show your trend. They live apart from official grades: switch to see both, never mixed.",
          switch: { left: "Practice", right: "Official grades", note: "(kept apart)", label: "Show official grades instead" },
          active: shown.map(practiceTier),
          archived: shown.map(officialTier),
          news: `${exams.length} practice exam${exams.length === 1 ? "" : "s"} logged · none of them counts toward a course grade.`,
        }}
      />
      <NotiaAccordion
        key={open ?? "none"}
        c={{
          eyebrow: "PRACTICE EXAMS",
          intro: "Log the name, date, marks, difficulty, time and topics. Edit or delete any of them later.",
          title: "Log a practice exam.",
          cta: { label: "Progress", href: "/progress" },
          initialOpen: open === "log" || !exams.length ? 0 : -1,
          rows: [
            { q: "Log a practice exam", body: <div className="notia-ui-dark"><PracticeClient {...clientProps} only="form" /></div> },
            { q: `All practice exams · ${exams.length}`, body: <div className="notia-ui-dark"><PracticeClient {...clientProps} only="list" /></div> },
          ],
          more: {
            heading: "Keep going",
            intro: "Practice shows where you stand before the exam does.",
            cta: { label: "Courses", href: "/courses" },
            items: [
              { href: "/progress", tag: "Progress", title: "Learning Progress", text: "Coverage, confidence and demonstrated mastery for every topic.", where: "Learning Progress" },
              { href: "/grades", tag: "Grades", title: "Official grades, kept separate", text: "Only entered grades count there; practice scores never do.", where: "Grades" },
              { href: "/archive", tag: "Review", title: "Turn practice errors into reviews", text: "Record what went wrong; it comes back on a spaced schedule.", where: "Mistake journal" },
            ],
          },
        }}
      />
    </>
  );
}
