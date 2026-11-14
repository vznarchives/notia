/**
 * Daily study planner + spaced reviews + exam roadmaps. Pure.
 *
 * Signals used: exam dates (or a clearly-labelled planning assumption when the
 * date is not published), deadlines, prerequisites, mastery gaps, examinable
 * topics not yet covered, and reviews that are due.
 *
 * Missed tasks are rolled forward with no penalty. Pinned / user tasks are
 * never touched by the generator.
 */
import { addDays, daysBetween, formatDay } from "./dates";
import type { CoverageState, MasteryBand } from "./mastery";
import { BAND_LABEL } from "./mastery";

export interface PlannerTopic {
  id: string;
  courseId: string;
  courseCode: string;
  title: string;
  code: string | null;
  week: number | null;
  position: number;
  examinable: boolean;
  coverage: CoverageState;
  masteryScore: number | null;
  masteryBand: MasteryBand;
  reviewDueOn: string | null;
  prerequisiteIds: string[];
}

export interface PlannerExam {
  id: string;
  courseId: string;
  courseCode: string;
  title: string;
  /** confirmed date, or null when not yet published */
  date: string | null;
  /** used when date is null; must be labelled as an assumption */
  assumedDate: string | null;
  weightPct: number;
  topicIds: string[];
}

export interface PlannerDeadline {
  id: string;
  courseId: string;
  courseCode: string;
  title: string;
  dueOn: string;
  hasResult: boolean;
}

export interface PlannerInput {
  today: string;
  dailyMinutes: number;
  /** teaching week number per course for "today" (1-based), if known */
  currentWeekByCourse: Record<string, number | null>;
  topics: PlannerTopic[];
  exams: PlannerExam[];
  deadlines: PlannerDeadline[];
  /** topic ids / assessment ids already planned for today (pinned, user, carried over) */
  alreadyPlannedTopicIds: string[];
  alreadyPlannedAssessmentIds: string[];
  alreadyPlannedMinutes: number;
}

export interface PlannedTask {
  kind: "learn" | "practice" | "review" | "deadline" | "exam_prep";
  courseId: string;
  topicId: string | null;
  assessmentId: string | null;
  title: string;
  reasons: string[];
  durationMin: number;
  priority: number;
}

const MASTERY_STRONG = 0.85;

export function nextExamFor(topicId: string, exams: PlannerExam[], today: string) {
  let best: { exam: PlannerExam; days: number; assumed: boolean } | null = null;
  for (const e of exams) {
    if (!e.topicIds.includes(topicId)) continue;
    const date = e.date ?? e.assumedDate;
    if (!date) continue;
    const days = daysBetween(today, date);
    if (days < 0) continue;
    if (!best || days < best.days) best = { exam: e, days, assumed: !e.date };
  }
  return best;
}

export function scoreTopic(t: PlannerTopic, input: PlannerInput, masteryById: Map<string, PlannerTopic>) {
  const reasons: string[] = [];
  let score = 0;

  const exam = nextExamFor(t.id, input.exams, input.today);
  let urgency = 0.25; // baseline for topics with no exam on the horizon
  if (exam) {
    urgency = Math.min(1, Math.max(0.15, 1 - exam.days / 60)) * Math.max(0.5, exam.exam.weightPct / 50);
    reasons.push(
      `${exam.exam.courseCode} ${exam.exam.title.toLowerCase()} in ${exam.days} day${exam.days === 1 ? "" : "s"}${exam.assumed ? " (date not published — planning assumption)" : ""}`,
    );
  }

  const gap = t.masteryScore == null ? 0.75 : 1 - t.masteryScore;
  if (t.masteryScore == null) reasons.push("Not enough evidence yet");
  else if (t.masteryScore < MASTERY_STRONG) reasons.push(`Mastery: ${BAND_LABEL[t.masteryBand]}`);
  score += gap;

  const currentWeek = input.currentWeekByCourse[t.courseId] ?? null;
  const taught = t.week == null || currentWeek == null || t.week <= currentWeek;
  if (t.examinable && taught && (t.coverage === "not_started" || t.coverage === "introduced")) {
    score += 0.6;
    reasons.push(t.coverage === "not_started" ? "Examinable, not covered yet" : "Examinable, taught but not practised yet");
  }
  if (!taught) {
    score -= exam && exam.days <= 14 ? 0.1 : 0.6;
  }

  if (t.reviewDueOn && t.reviewDueOn <= input.today) {
    score += 0.5;
    reasons.push(t.reviewDueOn < input.today ? "Spaced review is due" : "Spaced review due today");
  }

  // Prerequisites: weak foundations come first.
  const weakPrereqs = t.prerequisiteIds
    .map((id) => masteryById.get(id))
    .filter((p): p is PlannerTopic => !!p && (p.masteryScore == null || p.masteryScore < 0.6));
  if (weakPrereqs.length) {
    score -= 0.3;
    reasons.push(`Builds on ${weakPrereqs.map((p) => p.code ?? p.title).join(", ")}`);
  }
  // Is this topic a foundation for something important?
  const dependents = input.topics.filter((o) => o.prerequisiteIds.includes(t.id));
  if (dependents.length && (t.masteryScore == null || t.masteryScore < 0.6)) {
    score += 0.3;
    reasons.push(`Foundation for ${dependents.slice(0, 2).map((d) => d.code ?? d.title).join(", ")}`);
  }

  if (t.masteryScore != null && t.masteryScore >= MASTERY_STRONG && !(t.reviewDueOn && t.reviewDueOn <= input.today)) {
    score -= 0.6; // already strong, not due
  }

  return { priority: Math.max(0, score) * urgency + (exam ? 0.05 : 0), reasons, exam };
}

export function taskKindFor(t: PlannerTopic, reviewDue: boolean): { kind: PlannedTask["kind"]; durationMin: number } {
  if (t.coverage === "not_started" || t.coverage === "introduced") return { kind: "learn", durationMin: 45 };
  if (reviewDue && t.masteryScore != null && t.masteryScore >= 0.7) return { kind: "review", durationMin: 15 };
  return { kind: "practice", durationMin: 25 };
}

export function generateDailyPlan(input: PlannerInput): PlannedTask[] {
  const out: PlannedTask[] = [];
  let minutes = input.alreadyPlannedMinutes;
  const byId = new Map(input.topics.map((t) => [t.id, t]));

  // 1. Deadlines within the next 7 days that have no recorded result.
  for (const d of [...input.deadlines].sort((a, b) => a.dueOn.localeCompare(b.dueOn))) {
    const days = daysBetween(input.today, d.dueOn);
    if (days < 0 || days > 7 || d.hasResult || input.alreadyPlannedAssessmentIds.includes(d.id)) continue;
    out.push({
      kind: "deadline",
      courseId: d.courseId,
      topicId: null,
      assessmentId: d.id,
      title: `${d.courseCode}: work on ${d.title}`,
      reasons: [days === 0 ? `${d.title} is due today` : `${d.title} due ${formatDay(d.dueOn)} (${days} day${days === 1 ? "" : "s"})`],
      durationMin: 45,
      priority: 3 + (7 - days) / 7,
    });
  }

  // 2. Topics, ranked.
  const ranked = input.topics
    .filter((t) => !input.alreadyPlannedTopicIds.includes(t.id))
    .map((t) => ({ t, ...scoreTopic(t, input, byId) }))
    .filter((r) => r.priority > 0.02)
    .sort((a, b) => b.priority - a.priority || a.t.position - b.t.position);

  const perCourse = new Map<string, number>();
  for (const r of ranked) {
    const reviewDue = !!(r.t.reviewDueOn && r.t.reviewDueOn <= input.today);
    const { kind, durationMin } = taskKindFor(r.t, reviewDue);
    // Diversity: at most 2 topic tasks per course before others get a turn.
    const n = perCourse.get(r.t.courseId) ?? 0;
    if (n >= 2 && ranked.some((o) => o.t.courseId !== r.t.courseId && !out.some((x) => x.topicId === o.t.id))) {
      const others = out.filter((x) => x.topicId).length;
      if (others < 3) continue;
    }
    perCourse.set(r.t.courseId, n + 1);
    const verb = kind === "learn" ? "Learn" : kind === "review" ? "Review" : "Practise";
    out.push({
      kind,
      courseId: r.t.courseId,
      topicId: r.t.id,
      assessmentId: r.exam?.exam.id ?? null,
      title: `${verb} ${r.t.code ? `${r.t.code} ` : ""}${r.t.title}`,
      reasons: r.reasons.length ? r.reasons : ["Keeps this topic moving"],
      durationMin,
      priority: r.priority,
    });
  }

  // 3. Fit to the daily budget. Never plan past it: a task that doesn't fit is shortened to the time
  //    that's left (at least MIN_TASK_MINUTES), otherwise it waits for another day.
  const sorted = out.sort((a, b) => b.priority - a.priority);
  const fitted: PlannedTask[] = [];
  for (const t of sorted) {
    const left = input.dailyMinutes - minutes;
    if (left < MIN_TASK_MINUTES) break;
    const durationMin = Math.min(t.durationMin, left);
    fitted.push(durationMin === t.durationMin ? t : { ...t, durationMin });
    minutes += durationMin;
    if (fitted.length >= 8) break;
  }
  return fitted;
}

/** The shortest task worth planning; anything shorter waits for another day. */
export const MIN_TASK_MINUTES = 15;

/**
 * Keep today within the daily study time. Tasks Nadia pinned or added herself always stay; the planner's
 * own tasks are kept by priority (deadlines first) while they fit, and the rest move to tomorrow, with no penalty.
 */
export function fitToDay<T extends { id: string; durationMin: number; pinned: boolean; source: string; kind: string; priority: number }>(tasks: T[], dailyMinutes: number) {
  const fixed = tasks.filter((t) => t.pinned || t.source === "user");
  const flexible = tasks
    .filter((t) => !(t.pinned || t.source === "user"))
    .sort((a, b) => Number(b.kind === "deadline") - Number(a.kind === "deadline") || b.priority - a.priority);
  let used = fixed.reduce((a, t) => a + t.durationMin, 0);
  const keep: T[] = [...fixed];
  const move: T[] = [];
  for (const t of flexible) {
    if (used + t.durationMin <= dailyMinutes) {
      keep.push(t);
      used += t.durationMin;
    } else move.push(t);
  }
  return { keep, move, minutes: used };
}

/** Roll missed tasks forward. No penalty — just a gentle note. */
export function rollForward<T extends { plannedFor: string; status: string; rescheduledCount: number }>(
  tasks: T[],
  today: string,
): { task: T; from: string }[] {
  return tasks
    .filter((t) => t.status === "planned" && t.plannedFor < today)
    .map((t) => ({ task: { ...t, plannedFor: today, rescheduledCount: t.rescheduledCount + 1 }, from: t.plannedFor }));
}

/* ─────────────────────────── Spaced review ─────────────────────────── */

export const REVIEW_INTERVALS = [1, 3, 7, 14, 30];

export function nextReview(prev: { consecutiveSuccesses: number } | null, success: boolean, today: string) {
  const successes = success ? (prev?.consecutiveSuccesses ?? 0) + 1 : 0;
  const interval = REVIEW_INTERVALS[Math.min(successes, REVIEW_INTERVALS.length - 1)];
  return { consecutiveSuccesses: successes, intervalDays: interval, dueOn: addDays(today, interval) };
}

/* ─────────────────────────── Exam roadmap ─────────────────────────── */

export interface RoadmapInput {
  today: string;
  exam: { title: string; courseCode: string; date: string | null; assumedDate: string | null };
  topics: PlannerTopic[]; // examinable topics for this exam
  minutesPerDayForCourse: number;
  practiceExamMinutes?: number; // full timed practice exams to schedule before the exam
}

export interface RoadmapMilestone {
  start: string;
  end: string;
  label: string;
  topicIds: string[];
  topicTitles: string[];
  minutes: number;
}

export interface Roadmap {
  planningDate: string;
  planningDateAssumed: boolean;
  daysLeft: number;
  requiredMinutes: number;
  availableMinutes: number;
  realistic: boolean;
  summary: string;
  milestones: RoadmapMilestone[];
  topicsNeedingWork: number;
}

export function minutesNeeded(t: PlannerTopic): number {
  if (t.coverage === "not_started") return 120;
  if (t.coverage === "introduced" || t.coverage === "learning") return 90;
  if (t.masteryScore == null || t.masteryScore < 0.7) return 60;
  if (t.masteryScore < 0.85) return 30;
  return 15;
}

/** Order topics so prerequisites come first, otherwise by syllabus position. */
export function orderByPrerequisites(topics: PlannerTopic[]): PlannerTopic[] {
  const ids = new Set(topics.map((t) => t.id));
  const done = new Set<string>();
  const out: PlannerTopic[] = [];
  const byPos = [...topics].sort((a, b) => a.position - b.position);
  const visit = (t: PlannerTopic, stack: Set<string>) => {
    if (done.has(t.id) || stack.has(t.id)) return;
    stack.add(t.id);
    for (const p of t.prerequisiteIds) {
      if (!ids.has(p)) continue;
      const pt = topics.find((x) => x.id === p);
      if (pt) visit(pt, stack);
    }
    stack.delete(t.id);
    done.add(t.id);
    out.push(t);
  };
  for (const t of byPos) visit(t, new Set());
  return out;
}

export function buildRoadmap(input: RoadmapInput): Roadmap | { error: string } {
  const planningDate = input.exam.date ?? input.exam.assumedDate;
  if (!planningDate) return { error: "No exam date yet, and no exam period to plan around. Add the date when it's published." };
  const daysLeft = daysBetween(input.today, planningDate);
  if (daysLeft <= 0) return { error: "This exam date has passed." };

  const practiceMinutes = input.practiceExamMinutes ?? 360;
  const ordered = orderByPrerequisites(input.topics);
  const work = ordered.map((t) => ({ t, min: minutesNeeded(t) }));
  const topicMinutes = work.reduce((a, w) => a + w.min, 0);
  const requiredMinutes = topicMinutes + practiceMinutes;
  const studyDays = Math.max(daysLeft - 1, 0); // leave the exam day itself free
  const availableMinutes = studyDays * input.minutesPerDayForCourse;
  const realistic = requiredMinutes <= availableMinutes * 0.85; // keep a buffer for real life

  // Milestones: weekly chunks of topic work, then a final practice-exam block.
  const milestones: RoadmapMilestone[] = [];
  const practiceDays = Math.min(Math.max(2, Math.ceil(practiceMinutes / Math.max(input.minutesPerDayForCourse, 1))), Math.max(studyDays - 1, 1));
  const topicDays = Math.max(studyDays - practiceDays, 1);
  // Split the topic-work window into ~weekly blocks and spread topics (in
  // prerequisite order) across them in proportion to the work they need.
  const nBlocks = Math.max(1, Math.ceil(topicDays / 7));
  const blockLen = Math.ceil(topicDays / nBlocks);
  for (let b = 0; b < nBlocks; b++) {
    const start = addDays(input.today, b * blockLen);
    const end = addDays(input.today, Math.min((b + 1) * blockLen, topicDays) - 1);
    milestones.push({ start, end, label: "", topicIds: [], topicTitles: [], minutes: 0 });
  }
  let cum = 0;
  for (const w of work) {
    const idx = topicMinutes > 0 ? Math.min(nBlocks - 1, Math.floor((cum / topicMinutes) * nBlocks)) : 0;
    const m = milestones[idx];
    m.topicIds.push(w.t.id);
    m.topicTitles.push(`${w.t.code ? `${w.t.code} ` : ""}${w.t.title}`);
    m.minutes += w.min;
    cum += w.min;
  }
  for (let i = milestones.length - 1; i >= 0; i--) if (milestones[i].topicIds.length === 0) milestones.splice(i, 1);
  milestones.forEach((m, i) => {
    m.label = `Block ${i + 1}: ${m.topicTitles.length} topic${m.topicTitles.length === 1 ? "" : "s"}`;
  });
  milestones.push({
    start: addDays(planningDate, -practiceDays),
    end: addDays(planningDate, -1),
    label: "Timed practice exams + targeted review",
    topicIds: [],
    topicTitles: [],
    minutes: practiceMinutes,
  });

  const hours = (m: number) => Math.round((m / 60) * 10) / 10;
  const needWork = work.filter((w) => w.min >= 60).length;
  let summary: string;
  if (realistic) {
    summary = `Realistic: about ${hours(requiredMinutes)} h of work over ${studyDays} study days (~${hours(availableMinutes)} h available at ${input.minutesPerDayForCourse} min/day for this course).`;
  } else {
    const neededPerDay = Math.ceil(requiredMinutes / Math.max(studyDays, 1) / 0.85);
    summary =
      `This schedule isn't realistic as it stands: it needs about ${hours(requiredMinutes)} h, but about ${hours(availableMinutes)} h are available ` +
      `before ${input.exam.date ? formatDay(planningDate) : "the assumed date"}. Options: raise study time for this course to ~${neededPerDay} min/day, ` +
      `prioritise the highest-weight and weakest topics first, or keep secure topics to light review.`;
  }
  if (!input.exam.date) summary += " The exam date isn't published yet — this plan uses a planning assumption.";

  return {
    planningDate,
    planningDateAssumed: !input.exam.date,
    daysLeft,
    requiredMinutes,
    availableMinutes,
    realistic,
    summary,
    milestones,
    topicsNeedingWork: needWork,
  };
}
