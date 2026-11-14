import { and, asc, eq, inArray, isNotNull, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { courseGrades } from "@/server/grades";
import { bandRank } from "@/domain/mastery";
import { NotiaFaq } from "@/notia/faq";
import { NotiaPricing } from "@/notia/pricing";
import type { PricingTier } from "@/notia/types";

export const metadata = { title: "My Courses" };

const date = (d: Date) => d.toLocaleDateString("en-CA", { month: "short", day: "numeric", timeZone: "America/Montreal" });

/** My Courses, built from the template's Pricing (courses) and FAQ + Insights (help) sections. */
export default async function CoursesPage() {
  const user = await requireUser();
  const db = await getDb();
  const [active, archived] = await Promise.all([
    db.select().from(t.courses).where(and(eq(t.courses.userId, user.id), isNull(t.courses.archivedAt))).orderBy(asc(t.courses.code)),
    db.select().from(t.courses).where(and(eq(t.courses.userId, user.id), isNotNull(t.courses.archivedAt))).orderBy(asc(t.courses.code)),
  ]);
  const all = [...active, ...archived];
  const ids = all.map((c) => c.id);
  const topics = ids.length ? await db.select().from(t.syllabusTopics).where(and(inArray(t.syllabusTopics.courseId, ids), eq(t.syllabusTopics.level, "topic"))) : [];
  const leafIds = topics.map((x) => x.id);
  const [coverage, mastery] = leafIds.length
    ? await Promise.all([db.select().from(t.topicCoverage).where(inArray(t.topicCoverage.topicId, leafIds)), db.select().from(t.topicMastery).where(inArray(t.topicMastery.topicId, leafIds))])
    : [[], []];
  const covBy = new Map(coverage.map((v) => [v.topicId, v.state]));
  const bandBy = new Map(mastery.map((m) => [m.topicId, m.band]));
  const now = new Date();

  const tier = async (c: (typeof all)[number]): Promise<PricingTier> => {
    const mine = topics.filter((x) => x.courseId === c.id);
    const covered = mine.filter((x) => ["independently_tested", "completed"].includes(covBy.get(x.id) ?? "")).length;
    const assessed = mine.filter((x) => (bandBy.get(x.id) ?? "not_enough_evidence") !== "not_enough_evidence").length;
    const strong = mine.filter((x) => bandRank(bandBy.get(x.id) ?? "") >= bandRank("proficient")).length;
    const g = await courseGrades(db, user.id, c.id);
    const next = g.model.assessments.find((a) => a.dueAt && a.dueAt.getTime() >= now.getTime() && !g.model.resultBy.has(a.id));
    return {
      name: c.code,
      figure: `${covered}/${mine.length}`,
      unit: "",
      caption: c.archivedAt ? `Topics covered · archived ${date(c.archivedAt)}` : "Topics covered so far",
      summary: [c.title, c.instructor, c.semester].filter(Boolean).join(" · "),
      cta: c.archivedAt ? "Restore" : "Open",
      href: `/courses/${c.id}`,
      points: [
        g.analysis.gradedToDate == null ? "No grades recorded yet" : `Graded to date ${g.analysis.gradedToDate.toFixed(1)}%`,
        g.target ? `Target ${g.target}%` : "No target set yet",
        assessed ? `${strong} of ${mine.length} topics proficient or secure` : "Mastery not assessed yet",
        next?.dueAt ? `Next: ${next.title}, ${date(next.dueAt)}` : "Nothing due soon",
      ],
    };
  };

  const addCard: PricingTier = {
    name: "New course",
    figure: "+",
    unit: "",
    caption: "Add by hand",
    summary: "Add a course with its syllabus, assessments and grading scheme.",
    cta: "Add course",
    href: "/courses/new",
    points: ["Code, title and instructor", "Syllabus topics, chapter by chapter", "Assessments and their weights", "A target grade and roadmap"],
  };

  const activeTiers = await Promise.all(active.slice(0, 4).map(tier));
  const archivedTiers = await Promise.all(archived.slice(0, 4).map(tier));
  const shown = activeTiers.length < 4 ? [...activeTiers, addCard] : activeTiers;
  const hidden = active.length - Math.min(active.length, 4);

  return (
    <>
      <NotiaPricing
        c={{
          heading: "Courses",
          intro: active.length
            ? `${active.length === 1 ? "One course" : `${active.length} courses`} this term${hidden ? ` (showing 4; ${hidden} more on Learning Progress)` : ""}. Coverage is what you've studied; mastery is what you've shown on your own.`
            : "No courses yet. Add one, or import Fall 2026 from the Dashboard.",
          switch: { left: "Active", right: "Archived", note: `(${archived.length})`, label: "Show archived courses" },
          active: shown,
          archived: archivedTiers,
          news: `${active.length} active · ${archived.length} archived · ${topics.length} topics tracked across your courses.`,
        }}
      />
      <NotiaFaq
        c={{
          eyebrow: "COURSE HELP",
          intro: "How courses, coverage, mastery and archiving work in Notia.",
          title: "Everything you need to know about your courses.",
          cta: { label: "Add a course", href: "/courses/new" },
          faq: [
            { q: "How do I add a course?", a: "Use “Add a course” in the list above. Enter its code and title, then add the syllabus, assessments and grading scheme on the course page. Fall 2026 courses can also be imported from the Dashboard." },
            { q: "What's the difference between coverage and mastery?", a: "Coverage tracks what you've studied. Mastery only rises from problems you solve on your own, over time. A covered topic can still read “Not assessed”." },
            { q: "Why does a course say “Not assessed”?", a: "Mastery needs at least three logged attempts on a topic. Until then Notia doesn't guess." },
            { q: "How is a course grade calculated?", a: "From the grades you enter or confirm, weighted by the course's grading scheme, with dropped lowest scores and best-of rules applied. Practice exams never count." },
            { q: "What does archiving a course do?", a: "Archiving hides a course from planning and the Dashboard but keeps its syllabus, grades and plant. Switch to “Archived” above to find it, then restore it from its course page." },
            { q: "Can I delete a course?", a: "Yes, from Course details on the course page. Deleting removes its syllabus, grades and plant for good, so archiving is usually the better choice." },
            { q: "Where do syllabus topics come from?", a: "Imported topics show their source. You can add, edit, reorder or remove any chapter, lesson or topic on the course page." },
          ],
          more: {
            heading: "Keep going",
            intro: "Your courses feed everything else: your progress, your practice, and the mistakes worth revisiting.",
            cta: { label: "Progress", href: "/progress" },
            items: [
              { href: "/progress", tag: "Progress", title: "Learning Progress: coverage, confidence and mastery", text: "Every topic of every course, with what you've studied, how sure you feel and what you've shown.", where: "Learning Progress" },
              { href: "/practice", tag: "Practice", title: "Practice exams, kept apart from your grades", text: "Log past papers and mock exams to see your trend without touching official grades.", where: "Practice exams" },
              { href: "/archive", tag: "Review", title: "The mistake journal", text: "Mistakes come back on a spaced schedule until you solve a new one on your own.", where: "Mistake journal" },
            ],
          },
        }}
      />
    </>
  );
}
