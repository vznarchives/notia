import { notFound } from "next/navigation";
import { and, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as t from "@/db/schema";
import { requireUser } from "@/server/auth";
import { latestRoadmaps } from "@/server/planner";
import { courseTree } from "@/server/syllabus";
import { generateRoadmapAction } from "@/app/actions";
import { formatDay } from "@/domain/dates";
import { nowMs } from "@/lib/format";
import { NotiaAccordion } from "@/notia/accordion";
import { NotiaProcess } from "@/notia/process";
import { AddRoot, SyllabusTree } from "./syllabus-tree";
import { CourseSettings } from "./course-settings";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const db = await getDb();
  const [c] = await db.select({ code: t.courses.code }).from(t.courses).where(and(eq(t.courses.id, id), eq(t.courses.userId, user.id)));
  return { title: c ? `${c.code}` : "Course" };
}

const KIND: Record<string, [string, string]> = {
  final: ["Final exam", "FE"],
  midterm: ["Midterm", "MT"],
  quiz: ["Quiz", "Q"],
  assignment: ["Assignment", "A"],
  lab: ["Lab", "L"],
  project: ["Project", "P"],
};
const day = (d: Date) => d.toLocaleDateString("en-CA", { weekday: "short", month: "short", day: "numeric", timeZone: "America/Montreal" });
const short = (iso: string) => formatDay(iso, { month: "short", day: "numeric" });

/**
 * One course, built from the template's Process section (header, exam roadmap as steps,
 * upcoming assessments as the team cards) and its FAQ section (the syllabus, one chapter per row).
 */
export default async function CoursePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const db = await getDb();
  let tree;
  try {
    tree = await courseTree(db, user.id, id);
  } catch {
    notFound();
  }
  const { course } = tree;
  const assessments = await db.select().from(t.assessments).where(and(eq(t.assessments.courseId, id), eq(t.assessments.userId, user.id)));
  const results = assessments.length ? await db.select().from(t.assessmentResults).where(inArray(t.assessmentResults.assessmentId, assessments.map((a) => a.id))) : [];
  const graded = new Set(results.filter((r) => r.status === "graded").map((r) => r.assessmentId));
  const now = nowMs();
  const upcoming = assessments
    .filter((a) => !graded.has(a.id) && (!a.dueAt || a.dueAt.getTime() > now))
    .sort((a, b) => (a.dueAt?.getTime() ?? Infinity) - (b.dueAt?.getTime() ?? Infinity));
  const exam = upcoming.find((a) => a.kind === "midterm" || a.kind === "final") ?? null;
  const [roadmap] = exam ? await latestRoadmaps(db, user.id, [exam.id]) : [];
  const topicTitle = new Map(tree.topics.map((x) => [x.id, `${x.code ? `${x.code} ` : ""}${x.title}`]));
  const milestones = (roadmap?.milestones as { start: string; end: string; label: string; topicIds: string[]; topicTitles: string[]; minutes: number }[] | undefined) ?? [];

  // Syllabus rows: every top-level node (normally the chapters), with its own subtree inside.
  const roots = tree.topics.filter((x) => !x.parentId);
  const leafUnder = (rootId: string) => {
    const ids = new Set([rootId]);
    let grew = true;
    while (grew) {
      grew = false;
      for (const x of tree.topics) if (x.parentId && ids.has(x.parentId) && !ids.has(x.id)) (ids.add(x.id), (grew = true));
    }
    return tree.topics.filter((x) => ids.has(x.id) && x.level === "topic");
  };
  const treeProps = {
    courseId: course.id,
    topics: tree.topics.map((x) => ({ id: x.id, parentId: x.parentId, level: x.level, code: x.code, title: x.title, week: x.week, status: x.status, sourceRef: x.sourceRef, examinable: x.examinable })),
    coverage: Object.fromEntries(Object.entries(tree.coverage).map(([k, v]) => [k, v.state])),
    mastery: Object.fromEntries(Object.entries(tree.mastery).map(([k, v]) => [k, { band: v.band, score: v.score, attempts: v.attemptCount }])),
    confidence: tree.confidence,
    reviews: tree.reviews,
    prereqs: tree.prereqs.map((p) => ({ id: p.id, topicId: p.topicId, prerequisiteTopicId: p.prerequisiteTopicId, status: p.status, sourceRef: p.sourceRef })),
    external: tree.externalTopics.map((x) => ({ id: x.id, label: `${x.courseCode} ${x.code ? `${x.code} ` : ""}${x.title}` })),
    questionCounts: tree.questions.reduce<Record<string, number>>((a, q) => ((a[q.topicId] = (a[q.topicId] ?? 0) + 1), a), {}),
  };
  const covered = (ids: { id: string }[]) => ids.filter((x) => ["independently_tested", "completed"].includes(tree.coverage[x.id]?.state ?? "")).length;

  return (
    <>
      <NotiaProcess
        c={{
          eyebrow: [course.code, course.section && `SECTION ${course.section}`, course.instructor?.toUpperCase(), course.archivedAt && "ARCHIVED"].filter(Boolean).join(" · "),
          title: `${course.title}. ${exam ? `Your road to the ${exam.title.toLowerCase()}.` : "Your syllabus, assessments and progress."}`,
          steps: milestones.slice(0, 4).map((m, i) => ({
            num: `// ${String(i + 1).padStart(2, "0")}`,
            title: m.label,
            tag: `${short(m.start)} – ${short(m.end)}`,
            text: `${(m.topicIds.length ? m.topicIds.map((x) => topicTitle.get(x) ?? "") : m.topicTitles).filter(Boolean).join(" · ") || "Review and practice"} · about ${Math.max(1, Math.round(m.minutes / 60))} h.`,
          })),
          summary: exam
            ? roadmap
              ? `${roadmap.summary.toUpperCase()}${milestones.length > 4 ? ` SHOWING THE FIRST 4 OF ${milestones.length} STEPS.` : ""}`
              : `NO ROADMAP YET FOR THE ${exam.title.toUpperCase()}. BUILD ONE FROM WHAT IT COVERS AND WHERE YOUR EVIDENCE IS THIN; NOTIA WILL SAY PLAINLY IF THE TIME IS TOO SHORT.`
            : "NO MIDTERM OR FINAL COMING UP IN THIS COURSE. YOUR SYLLABUS AND GRADES ARE BELOW.",
          build: exam
            ? { label: roadmap ? "Rebuild plan" : "Build plan", href: "#roadmap", action: generateRoadmapAction.bind(null, exam.id) }
            : { label: "See grades", href: `/grades/${course.id}` },
          team: {
            title: upcoming.length ? "What's coming up in this course." : "Nothing left to hand in for now.",
            intro: "Upcoming assessments from the course outline. Enter each grade in Grades once it's back.",
            cta: { label: "Grades", href: `/grades/${course.id}` },
            items: upcoming.slice(0, 4).map((a) => {
              const [label, abbr] = KIND[a.kind] ?? [a.kind, a.kind.slice(0, 2).toUpperCase()];
              const num = /\d+/.exec(a.title)?.[0] ?? "";
              return {
                title: a.title.toUpperCase(),
                meta: `${label} · ${a.dueAt ? day(a.dueAt) : "date to be announced"}`,
                note: a.dueAt ? "No grade recorded yet. When it's marked, enter it in Grades: it updates your standing and the path to your target." : "The date hasn't been published yet. Notia plans with the exam period start as a labelled assumption.",
                badge: abbr.length === 1 ? `${abbr}${num}` : abbr,
                href: `/grades/${course.id}`,
              };
            }),
          },
        }}
      />
      <NotiaAccordion
        c={{
          eyebrow: "SYLLABUS",
          intro: "Coverage, confidence and mastery are kept apart for every topic. Everything here is editable.",
          title: `Every chapter of ${course.code}.`,
          cta: { label: "Grades", href: `/grades/${course.id}` },
          initialOpen: -1, // chapters start closed: one long list on load would overwhelm
          rows: [
            ...roots.map((r) => {
              const leaves = r.level === "topic" ? [r] : leafUnder(r.id);
              return {
                q: `${r.code ? `${r.code} ` : ""}${r.title} · ${covered(leaves)}/${leaves.length} covered`,
                body: (
                  <div className="notia-ui-dark">
                    <SyllabusTree {...treeProps} rootId={r.id} />
                  </div>
                ),
              };
            }),
            {
              q: "Add a chapter or topic",
              body: (
                <div className="notia-ui-dark">
                  <AddRoot courseId={course.id} />
                </div>
              ),
            },
            {
              q: "Course details",
              body: (
                <div className="notia-ui-dark space-y-4">
                  <CourseSettings bare course={{ id: course.id, title: course.title, section: course.section, instructor: course.instructor, color: course.color, semester: course.semester, archived: !!course.archivedAt }} />
                  {tree.docs.length > 0 && (
                    <ul className="space-y-1 text-[13px] text-white/70">
                      <li className="mono-label text-white/50">{"// Sources"}</li>
                      {tree.docs.map((d) => (
                        <li key={d.id}>
                          {d.title} <span className="break-all text-white/45">{d.sourcePath}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ),
            },
          ],
          more: {
            heading: "Keep going",
            intro: `Practise ${course.code}, check your standing, and revisit what tripped you up.`,
            cta: { label: "Progress", href: "/progress" },
            items: [
              { href: `/grades/${course.id}`, tag: "Grades", title: `${course.code} grades and the path to your target`, text: "Graded to date, what's still open, and what you need on the rest. Never a promise, always the maths.", where: "Grades" },
              { href: "/practice", tag: "Practice", title: "Log a practice exam for this course", text: "Past papers and mock exams, tracked apart from official grades.", where: "Practice exams" },
              { href: "/archive", tag: "Review", title: "Mistakes worth revisiting", text: "Errors come back on a spaced schedule until you solve a new one on your own.", where: "Mistake journal" },
            ],
          },
        }}
      />
    </>
  );
}
