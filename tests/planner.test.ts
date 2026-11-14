import { describe, expect, it } from "vitest";
import { buildRoadmap, fitToDay, generateDailyPlan, MIN_TASK_MINUTES, nextReview, orderByPrerequisites, rollForward, type PlannerInput, type PlannerTopic } from "@/domain/planner";

const topic = (id: string, over: Partial<PlannerTopic> = {}): PlannerTopic => ({
  id,
  courseId: "phys",
  courseCode: "PHYS204",
  title: `Topic ${id}`,
  code: id,
  week: 1,
  position: Number(id.replace(/\D/g, "")) || 0,
  examinable: true,
  coverage: "learning",
  masteryScore: null,
  masteryBand: "not_enough_evidence",
  reviewDueOn: null,
  prerequisiteIds: [],
  ...over,
});

const baseInput = (topics: PlannerTopic[], over: Partial<PlannerInput> = {}): PlannerInput => ({
  today: "2026-11-13",
  dailyMinutes: 120,
  currentWeekByCourse: { phys: 10 },
  topics,
  exams: [{ id: "final", courseId: "phys", courseCode: "PHYS204", title: "Final exam", date: "2026-12-09", assumedDate: null, weightPct: 50, topicIds: topics.map((t) => t.id) }],
  deadlines: [],
  alreadyPlannedTopicIds: [],
  alreadyPlannedAssessmentIds: [],
  alreadyPlannedMinutes: 0,
  ...over,
});

describe("daily planner", () => {
  it("fills the daily study time with reasoned missions and never plans past it", () => {
    const plan = generateDailyPlan(baseInput([topic("t1"), topic("t2"), topic("t3"), topic("t4")]));
    expect(plan.length).toBeGreaterThanOrEqual(3);
    for (const t of plan) expect(t.reasons.length).toBeGreaterThan(0);
    expect(plan.reduce((a, t) => a + t.durationMin, 0)).toBeLessThanOrEqual(120);
  });

  it("shortens the last task to fit, and plans nothing new when the day is already full", () => {
    const plan = generateDailyPlan(baseInput([topic("t1"), topic("t2"), topic("t3"), topic("t4")], { dailyMinutes: 60 }));
    expect(plan.reduce((a, t) => a + t.durationMin, 0)).toBeLessThanOrEqual(60);
    expect(plan.every((t) => t.durationMin >= MIN_TASK_MINUTES)).toBe(true);
    expect(generateDailyPlan(baseInput([topic("t1"), topic("t2")], { alreadyPlannedMinutes: 110 }))).toHaveLength(0);
  });

  it("moves overflow to tomorrow but never moves pinned or self-added tasks", () => {
    const task = (id: string, durationMin: number, extra: Partial<{ pinned: boolean; source: string; kind: string; priority: number }> = {}) => ({ id, durationMin, pinned: false, source: "planner", kind: "learn", priority: 1, ...extra });
    const { keep, move, minutes } = fitToDay(
      [task("a", 45, { kind: "deadline", priority: 5 }), task("b", 45, { priority: 3 }), task("c", 45, { priority: 2 }), task("mine", 60, { source: "user" }), task("pin", 30, { pinned: true })],
      120,
    );
    expect(keep.map((t) => t.id).sort()).toEqual(["mine", "pin"].sort());
    expect(move.map((t) => t.id)).toEqual(["a", "b", "c"]);
    expect(minutes).toBe(90);
    const roomy = fitToDay([task("a", 45, { kind: "deadline" }), task("b", 45, { priority: 9 }), task("c", 45, { priority: 1 })], 120);
    expect(roomy.keep.map((t) => t.id)).toEqual(["a", "b"]);
    expect(roomy.move.map((t) => t.id)).toEqual(["c"]);
  });

  it("puts imminent deadlines first", () => {
    const plan = generateDailyPlan(
      baseInput([topic("t1"), topic("t2"), topic("t3")], {
        deadlines: [{ id: "a4", courseId: "phys", courseCode: "PHYS204", title: "Assignment 4", dueOn: "2026-11-15", hasResult: false }],
      }),
    );
    expect(plan[0].kind).toBe("deadline");
    expect(plan[0].reasons[0]).toMatch(/Assignment 4/);
  });

  it("ignores deadlines that already have a result or are far away", () => {
    const plan = generateDailyPlan(
      baseInput([topic("t1")], {
        deadlines: [
          { id: "a", courseId: "phys", courseCode: "PHYS204", title: "Done", dueOn: "2026-11-14", hasResult: true },
          { id: "b", courseId: "phys", courseCode: "PHYS204", title: "Later", dueOn: "2026-12-30", hasResult: false },
        ],
      }),
    );
    expect(plan.some((t) => t.kind === "deadline")).toBe(false);
  });

  it("prefers weak or uncovered examinable topics over secure ones", () => {
    const plan = generateDailyPlan(
      baseInput([
        topic("t1", { masteryScore: 0.95, masteryBand: "secure", coverage: "independently_tested" }),
        topic("t2", { coverage: "not_started" }),
        topic("t3", { masteryScore: 0.3, masteryBand: "emerging", coverage: "practised" }),
      ]),
    );
    const order = plan.map((t) => t.topicId);
    expect(order.indexOf("t2")).toBeLessThan(order.indexOf("t1") === -1 ? 99 : order.indexOf("t1"));
    expect(order.indexOf("t3")).toBeLessThan(order.indexOf("t1") === -1 ? 99 : order.indexOf("t1"));
    expect(plan.find((t) => t.topicId === "t2")?.kind).toBe("learn");
  });

  it("surfaces due reviews", () => {
    const plan = generateDailyPlan(baseInput([topic("t1", { masteryScore: 0.8, masteryBand: "proficient", coverage: "practised", reviewDueOn: "2026-11-12" })]));
    expect(plan[0].kind).toBe("review");
    expect(plan[0].reasons.join(" ")).toMatch(/review/i);
  });

  it("boosts weak prerequisites over the topics that depend on them", () => {
    const plan = generateDailyPlan(baseInput([topic("t1"), topic("t2", { prerequisiteIds: ["t1"] })]));
    const order = plan.map((t) => t.topicId);
    expect(order.indexOf("t1")).toBeLessThan(order.indexOf("t2"));
  });

  it("labels unpublished exam dates as a planning assumption", () => {
    const plan = generateDailyPlan(
      baseInput([topic("t1")], {
        exams: [{ id: "f", courseId: "phys", courseCode: "MATH203", title: "Final exam", date: null, assumedDate: "2026-12-09", weightPct: 60, topicIds: ["t1"] }],
      }),
    );
    expect(plan[0].reasons.join(" ")).toMatch(/planning assumption/);
  });

  it("never re-plans topics that are already pinned or planned today", () => {
    const plan = generateDailyPlan(baseInput([topic("t1"), topic("t2")], { alreadyPlannedTopicIds: ["t1"] }));
    expect(plan.some((t) => t.topicId === "t1")).toBe(false);
  });
});

describe("missed tasks", () => {
  it("roll forward with no penalty other than a counter", () => {
    const moved = rollForward(
      [
        { plannedFor: "2026-11-11", status: "planned", rescheduledCount: 0 },
        { plannedFor: "2026-11-11", status: "done", rescheduledCount: 0 },
        { plannedFor: "2026-11-13", status: "planned", rescheduledCount: 0 },
      ],
      "2026-11-13",
    );
    expect(moved).toHaveLength(1);
    expect(moved[0].task.plannedFor).toBe("2026-11-13");
    expect(moved[0].from).toBe("2026-11-11");
  });
});

describe("spaced review", () => {
  it("expands on success and resets gently on a miss", () => {
    const r1 = nextReview(null, true, "2026-11-13");
    expect(r1.intervalDays).toBe(3);
    const r2 = nextReview(r1, true, "2026-11-16");
    expect(r2.intervalDays).toBe(7);
    const r3 = nextReview(r2, false, "2026-11-23");
    expect(r3).toMatchObject({ intervalDays: 1, consecutiveSuccesses: 0, dueOn: "2026-11-24" });
  });
});

describe("exam roadmap", () => {
  const many = Array.from({ length: 12 }, (_, i) => topic(`t${i + 1}`, { coverage: i < 6 ? "practised" : "not_started" }));

  it("is realistic when there is enough time", () => {
    const r = buildRoadmap({ today: "2026-11-13", exam: { title: "Final", courseCode: "PHYS204", date: "2026-12-09", assumedDate: null }, topics: many.slice(0, 4), minutesPerDayForCourse: 60 });
    if ("error" in r) throw new Error(r.error);
    expect(r.realistic).toBe(true);
    expect(r.milestones.at(-1)?.label).toMatch(/practice exams/);
    const allTopicIds = r.milestones.flatMap((m) => m.topicIds);
    expect(new Set(allTopicIds).size).toBe(4);
    for (const m of r.milestones) expect(m.end >= m.start).toBe(true);
  });

  it("says so honestly when the schedule is unrealistic", () => {
    const r = buildRoadmap({ today: "2026-12-05", exam: { title: "Final", courseCode: "PHYS204", date: "2026-12-09", assumedDate: null }, topics: many, minutesPerDayForCourse: 40 });
    if ("error" in r) throw new Error(r.error);
    expect(r.realistic).toBe(false);
    expect(r.summary).toMatch(/isn't realistic/);
  });

  it("refuses to plan with no date and no assumption", () => {
    const r = buildRoadmap({ today: "2026-11-13", exam: { title: "Final", courseCode: "MATH203", date: null, assumedDate: null }, topics: many, minutesPerDayForCourse: 40 });
    expect("error" in r).toBe(true);
  });

  it("orders prerequisites first", () => {
    const ordered = orderByPrerequisites([topic("t1", { prerequisiteIds: ["t3"] }), topic("t2"), topic("t3")]);
    expect(ordered.map((t) => t.id)).toEqual(["t3", "t1", "t2"]);
  });
});
