/**
 * Fall 2026 course data, transcribed from Nadia's course folder:
 *   /Volumes/kitty bunny/Kitty/Study/01 Fall 2026   (read on 2026-11-13)
 *
 * Nothing here is invented. Every row carries a `source` that points to the
 * file it came from. Where a value is not in the files (e.g. MATH final exam
 * dates, MATH letter-grade cut-offs), it is left empty or marked unverified.
 * Topic prerequisite links are NOT in the files: they are proposed by NOTIA and
 * labelled `ai_proposed` / `suggested_prerequisite` so they can be reviewed.
 */

export const DRIVE_ROOT = "/Volumes/kitty bunny/Kitty/Study/01 Fall 2026";

export type Status = "confirmed" | "suggested_prerequisite" | "ai_proposed" | "unverified";

export interface DocDef {
  key: string;
  title: string;
  kind: "outline" | "readme" | "record" | "notes" | "schedule";
  path: string; // relative to DRIVE_ROOT
}

export interface TopicDef {
  key: string; // unique within course, used for prerequisites
  code?: string;
  title: string;
  week?: number;
  status?: Status;
  source: string;
  examinable?: boolean;
  objectives?: { title: string; source: string; status: Status }[];
  /** recommended textbook problems from the outline */
  problems?: { page?: string; items: string[]; book: string; source: string };
}

export interface ChapterDef {
  key: string;
  code?: string;
  title: string;
  source: string;
  /** PHYS uses lessons; MATH courses attach topics straight to chapters */
  lessons?: { key: string; code: string; title: string; week: number; source: string; topics: TopicDef[]; objectives?: TopicDef["objectives"] }[];
  topics?: TopicDef[];
}

export interface AssessmentDef {
  key: string;
  categoryKey: string;
  title: string;
  kind: "quiz" | "assignment" | "midterm" | "final";
  dueAt: string | null; // ISO with offset (Montreal), null = TBA
  dateNote?: string;
  maxPoints: number;
  source: string;
  coversWeeks?: [number, number]; // exams: syllabus weeks covered
  result?: { score: number | null; maxPoints: number; status: "graded" | "no_score_recorded"; source: string };
}

export interface SchemeDef {
  name: string;
  source: string;
  eligibility?: { categoryKey: string; minPct: number };
  components: {
    categoryKey: string;
    name: string;
    weight: number;
    expectedCount: number | null;
    dropLowest?: number;
    minRequiredPct?: number;
    source: string;
  }[];
}

export interface CourseDef {
  code: string;
  title: string;
  section: string;
  instructor: string;
  color: string;
  source: string;
  letterScale: { letter: string; min: number }[];
  letterScaleSource: string;
  letterScaleStatus: Status;
  targetPct: number;
  docs: DocDef[];
  chapters: ChapterDef[];
  assessments: AssessmentDef[];
  schemes: SchemeDef[];
  prerequisites: { topic: string; requires: string; status: Status; source: string }[];
  starterSpecies: string;
}

export const TERM = {
  name: "Fall 2026",
  startsOn: "2026-09-07",
  readingWeekStart: "2026-10-12",
  examPeriodStart: "2026-12-09",
  examPeriodEnd: "2026-12-22",
  source:
    "PHYS204 outline agenda (Week 1: Sep 7; mid-term break Oct 12–16); MATH outlines (reading week Oct 10–16); PHYS204/04_Exams_Midterm_Final/Exams_Info.md (exam period Dec 9–22)",
};

// Concordia letter cut-offs are only printed in the PHYS204 outline.
const PHYS_SCALE = [
  { letter: "A+", min: 90 },
  { letter: "A", min: 85 },
  { letter: "A-", min: 80 },
  { letter: "B+", min: 77 },
  { letter: "B", min: 74 },
  { letter: "B-", min: 70 },
  { letter: "C+", min: 67 },
  { letter: "C", min: 64 },
  { letter: "C-", min: 60 },
  { letter: "D+", min: 57 },
  { letter: "D", min: 54 },
  { letter: "D-", min: 50 },
  { letter: "F", min: 0 },
];

const at = (d: string, t = "23:59") => `${d}T${t}:00-05:00`; // EST after Nov 1; EDT before
const atEdt = (d: string, t = "23:59") => `${d}T${t}:00-04:00`;

/* ───────────────────────────── PHYS 204 ───────────────────────────── */

const P = {
  outline: "PHYS204/00_Course_Info/PHYS 204 - Outline (FALL 2026).pdf",
  index: "PHYS204/01_Lecture_Slides/Lesson_Index.md",
  notes: "PHYS204/08_Complete_Lecture_Notes",
  wa: "PHYS204/03_Tutorials_Assignments_Quizzes_WebAssign/WebAssign_Assignments_Quizzes.md",
  record: "PHYS204/03_Tutorials_Assignments_Quizzes_WebAssign/WebAssign_My_Record.md",
  exams: "PHYS204/04_Exams_Midterm_Final/Exams_Info.md",
};

type L = NonNullable<ChapterDef["lessons"]>[number];
const physLesson = (n: number, title: string, week: number, file: string, sections: [string, string][], objectives: string[]): L => ({
  key: `L${n}`,
  code: `L${n}`,
  title,
  week,
  source: `${P.index} (Lesson ${n}); ${P.outline} agenda`,
  topics: sections.map(([t, slides], i) => ({
    key: `L${n}.${i + 1}`,
    code: `${n}.${i + 1}`,
    title: t,
    week,
    status: "confirmed" as const,
    source: `${P.notes}/${file} — slides ${slides}`,
  })),
  objectives: objectives.map((o) => ({ title: o, status: "unverified" as const, source: `${P.notes}/${file} — learning objectives (study notes, not the official outline)` })),
});

const PHYS204: CourseDef = {
  code: "PHYS204",
  title: "Mechanics",
  section: "EC1 (eConcordia)",
  instructor: "Dr. Laszlo Kalman",
  color: "mauve",
  source: `${P.outline}; PHYS204/README.md`,
  letterScale: PHYS_SCALE,
  letterScaleSource: `${P.outline} — Mark Breakdowns`,
  letterScaleStatus: "confirmed",
  targetPct: 85,
  starterSpecies: "philodendron-melanochrysum",
  docs: [
    { key: "outline", title: "PHYS 204 Outline (Fall 2026)", kind: "outline", path: P.outline },
    { key: "readme", title: "PHYS204 README", kind: "readme", path: "PHYS204/README.md" },
    { key: "index", title: "Lecture slides – lesson index", kind: "schedule", path: P.index },
    { key: "wa", title: "WebAssign quizzes & assignments (due dates)", kind: "schedule", path: P.wa },
    { key: "record", title: "My WebAssign record (checked Nov 4)", kind: "record", path: P.record },
    { key: "exams", title: "Midterm and final exam info", kind: "schedule", path: P.exams },
    { key: "notes", title: "Complete lecture notes index", kind: "notes", path: `${P.notes}/00_INDEX.md` },
  ],
  chapters: [
    {
      key: "part1",
      title: "Lessons 1–6 (midterm and final material)",
      source: `${P.notes}/00_INDEX.md (Exam column); ${P.exams}`,
      lessons: [
        physLesson(1, "Introduction and motion in 1-D", 1, "Lesson_01_Motion_in_1D_Part_1.md", [["Position and displacement", "1–7"], ["Velocity", "8–18"], ["Acceleration", "19–24"]], [
          "Compute a displacement Δx = x_f − x_i with the correct sign.",
          "Compute average velocity from numbers or from a graph (slope of the secant line).",
          "Explain instantaneous velocity as the slope of the tangent to the x–t graph.",
          "Read acceleration as the slope of a v–t graph.",
          "Predict speeding up or slowing down from the directions of v and a.",
        ]),
        physLesson(2, "Motion in 1-D (part 2)", 2, "Lesson_02_Motion_in_1D_Part_2.md", [["Position from a velocity vs. time graph", "1–5"], ["Constant acceleration", "6–14"], ["Free fall", "15–20"], ["Multiple objects", "21–24"]], [
          "Find a displacement as the signed area under a v–t graph.",
          "Choose the right constant-acceleration equation from the knowns and unknowns.",
          "Treat free fall as constant acceleration g = 9.8 m/s² downward with a consistent sign convention.",
          "Solve two-object problems linked through a shared quantity (usually time).",
        ]),
        physLesson(3, "Vectors and motion in 2-D", 3, "Lesson_03_Vectors_and_Motion_in_2D.md", [["Vectors", "1–14"], ["Displacement, velocity and acceleration in 2D", "15–25"], ["Projectile motion", "26–40"], ["Acceleration in x and y", "41–44"]], [
          "Resolve a vector into components with correct signs in every quadrant.",
          "Add and subtract vectors graphically and by components.",
          "Solve projectile problems by treating x and y separately, linked by time.",
        ]),
        physLesson(4, "Forces and Newton's laws", 4, "Lesson_04_Forces_and_Newtons_Laws.md", [["Introduction to forces", "1–8"], ["Types of forces", "9–23"], ["Newton's laws", "24–33"]], [
          "Draw a correct free-body diagram with only the forces acting on the object.",
          "Decide whether friction is static or kinetic and find its value.",
          "Identify Newton's third-law pairs and explain why they never cancel.",
        ]),
        physLesson(5, "Applying Newton's laws", 5, "Lesson_05_Applying_Newtons_Laws.md", [["Single objects", "1–8"], ["Equilibrium", "9–14"], ["Multiple objects", "15–19"], ["Accelerated frames", "20–30"]], [
          "Solve equilibrium problems with ΣF_x = 0 and ΣF_y = 0.",
          "Solve two connected-object problems with separate free-body diagrams.",
          "Calculate apparent weight in an accelerating elevator.",
        ]),
        physLesson(6, "Circular motion", 6, "Lesson_06_Circular_Motion.md", [["Angular quantities", "1–13"], ["Rotational kinematics", "14–18"], ["Centripetal motion", "19–37"]], [
          "Convert between degrees, radians and revolutions.",
          "Solve constant-α problems with the rotational kinematics equations.",
          "Apply ΣF = m·v²/r toward the centre and identify which force supplies it.",
        ]),
      ],
    },
    {
      key: "part2",
      title: "Lessons 7–12 (final exam material)",
      source: `${P.notes}/00_INDEX.md (Exam column); ${P.exams}`,
      lessons: [
        physLesson(7, "Work and energy", 7, "Lesson_07_Work_and_Energy.md", [["Analogy with money", "1–3"], ["Work and kinetic energy", "4–14"], ["Work in two dimensions", "15–22"], ["Potential energy", "23–35"]], [
          "Apply the work–kinetic energy theorem W_net = K_f − K_i, including the sign of work.",
          "Compute work in 2D with W = F·Δr·cosθ and the dot product.",
          "Use Hooke's law and U = ½·k·x².",
        ]),
        physLesson(8, "Conservation of energy and power", 8, "Lesson_08_Conservation_of_Energy_and_Power.md", [["Isolated and non-isolated systems", "1–14"], ["Conservation of mechanical energy", "15–20"], ["The law of conservation of energy", "21–28"], ["Power", "29–35"]], [
          "Apply K_i + U_i = K_f + U_f to isolated systems with gravity and springs.",
          "Use K_i + U_i + W_nc = K_f + U_f with friction and applied forces.",
          "Define power and convert between kWh and joules.",
        ]),
        physLesson(9, "Momentum and collisions", 9, "Lesson_09_Momentum_and_Collisions.md", [["Introduction to momentum", "1–9"], ["Conservation of momentum", "10–19"], ["Elastic and inelastic collisions", "20–26"]], [
          "State and apply the impulse–momentum theorem.",
          "Apply momentum conservation separately in x and y.",
          "Solve a 2D perfectly inelastic collision (final speed, direction, KE lost).",
        ]),
        physLesson(10, "Torque and rotational dynamics", 10, "Lesson_10_Torque_and_Rotational_Dynamics.md", [["Torque", "1–13"], ["Newton's second law for rotations", "14–23"], ["Multiple objects (rotation + translation)", "24–30"]], [
          "Calculate torque with τ = r·F·sinφ and sign it about a chosen axis.",
          "Apply Στ = I·α and compute moments of inertia.",
          "Solve combined rotating/translating problems linked by a = R·α.",
        ]),
        physLesson(11, "Static equilibrium and rotational energy", 11, "Lesson_11_Static_Equilibrium_and_Rotational_Energy.md", [["Equilibrium", "1–6"], ["Equilibrium with torque", "7–18"], ["Rotational kinetic energy", "19–24"]], [
          "State both conditions for static equilibrium: ΣF = 0 and Στ = 0.",
          "Choose a pivot that eliminates unknowns and solve for support forces.",
          "Apply energy conservation to objects rolling without slipping.",
        ]),
        physLesson(12, "Angular momentum and simple harmonic motion", 12, "Lesson_12_Angular_Momentum_and_Simple_Harmonic_Motion.md", [["Angular momentum", "1–9"], ["Oscillations and simple harmonic motion", "10–22"]], [
          "Apply conservation of angular momentum.",
          "Use x(t) = A·cos(ωt) with ω = √(k/m).",
          "Use v_max = ω·A and a_max = ω²·A.",
        ]),
      ],
    },
  ],
  assessments: [
    ...([
      ["2026-09-14", { score: 2.5, maxPoints: 2.5, status: "graded" }],
      ["2026-09-21", { score: 1.5, maxPoints: 1.5, status: "graded" }],
      ["2026-09-28", { score: null, maxPoints: 10, status: "no_score_recorded" }],
      ["2026-10-05", { score: null, maxPoints: 4, status: "no_score_recorded" }],
      ["2026-10-19", { score: null, maxPoints: 6, status: "no_score_recorded" }],
      ["2026-10-26", { score: null, maxPoints: 3, status: "no_score_recorded" }],
      ["2026-11-02", { score: null, maxPoints: 6, status: "no_score_recorded" }],
      ["2026-11-09", null],
      ["2026-11-16", null],
      ["2026-11-23", null],
      ["2026-11-30", null],
      ["2026-12-07", null],
    ] as const).map(([d, r], i): AssessmentDef => ({
      key: `Q${i + 1}`,
      categoryKey: "quizzes",
      title: `Quiz ${i + 1}`,
      kind: "quiz",
      dueAt: d < "2026-11-01" ? atEdt(d) : at(d),
      maxPoints: r?.maxPoints ?? 100,
      source: `${P.wa} (Quiz ${i + 1} due ${d})`,
      result: r ? { ...r, source: `${P.record} (checked Nov 4, 2026)` } : undefined,
    })),
    ...([
      ["2026-09-27", { score: 27, maxPoints: 27, status: "graded" }],
      ["2026-10-18", { score: null, maxPoints: 22, status: "no_score_recorded" }],
      ["2026-10-25", { score: 13, maxPoints: 13, status: "graded" }],
      ["2026-11-15", null],
      ["2026-11-29", null],
      ["2026-12-07", null],
    ] as const).map(([d, r], i): AssessmentDef => ({
      key: `A${i + 1}`,
      categoryKey: "assignments",
      title: `Assignment ${i + 1}`,
      kind: "assignment",
      dueAt: d < "2026-11-01" ? atEdt(d) : at(d),
      maxPoints: r?.maxPoints ?? 100,
      source: `${P.wa} (Assignment ${i + 1} due ${d})`,
      result: r ? { ...r, source: `${P.record} (checked Nov 4, 2026)` } : undefined,
    })),
    {
      key: "MID",
      categoryKey: "midterm",
      title: "Midterm exam",
      kind: "midterm",
      dueAt: atEdt("2026-10-29"),
      maxPoints: 29,
      source: `${P.exams} (Oct 29, WebAssign, Lessons 1–6)`,
      coversWeeks: [1, 6],
      result: { score: 21, maxPoints: 29, status: "graded", source: `${P.record} (21 / 29, 72.4%)` },
    },
    {
      key: "FIN",
      categoryKey: "final",
      title: "Final exam",
      kind: "final",
      dueAt: at("2026-12-09", "19:00"),
      dateNote: "In person, 19:00–22:00 (3 h). Closed book; an equation sheet is provided.",
      maxPoints: 100,
      source: `${P.exams}; PHYS204/README.md`,
      coversWeeks: [1, 12],
    },
  ],
  schemes: [
    {
      name: "Option A (midterm 20% + final 50%)",
      source: `${P.outline} — Flexible Grading Distribution Options`,
      components: [
        { categoryKey: "quizzes", name: "Quizzes (best 10 of 12)", weight: 10, expectedCount: 12, dropLowest: 2, source: `${P.outline} — 12 quizzes × 1%, two lowest not counted` },
        { categoryKey: "assignments", name: "Assignments (best 5 of 6)", weight: 20, expectedCount: 6, dropLowest: 1, source: `${P.outline} — 6 × 4%, best 5 of 6` },
        { categoryKey: "midterm", name: "Midterm", weight: 20, expectedCount: 1, source: `${P.outline} — Option A` },
        { categoryKey: "final", name: "Final exam", weight: 50, expectedCount: 1, minRequiredPct: 50, source: `${P.outline} — "at least 50% on the final exam in order to pass"` },
      ],
    },
    {
      name: "Option B (final 70%)",
      source: `${P.outline} — Flexible Grading Distribution Options`,
      eligibility: { categoryKey: "midterm", minPct: 30 },
      components: [
        { categoryKey: "quizzes", name: "Quizzes (best 10 of 12)", weight: 10, expectedCount: 12, dropLowest: 2, source: `${P.outline}` },
        { categoryKey: "assignments", name: "Assignments (best 5 of 6)", weight: 20, expectedCount: 6, dropLowest: 1, source: `${P.outline}` },
        { categoryKey: "midterm", name: "Midterm", weight: 0, expectedCount: 1, source: `${P.outline} — Option B; needs ≥ 30% on the midterm` },
        { categoryKey: "final", name: "Final exam", weight: 70, expectedCount: 1, minRequiredPct: 50, source: `${P.outline}` },
      ],
    },
  ],
  prerequisites: [
    { topic: "L2.2", requires: "L1.3", status: "ai_proposed", source: "Proposed by NOTIA (not in course files)" },
    { topic: "L2.3", requires: "L2.2", status: "ai_proposed", source: "Proposed by NOTIA (not in course files)" },
    { topic: "L3.3", requires: "L2.3", status: "ai_proposed", source: "Proposed by NOTIA (not in course files)" },
    { topic: "L3.3", requires: "L3.1", status: "ai_proposed", source: "Proposed by NOTIA (not in course files)" },
    { topic: "L5.1", requires: "L4.3", status: "ai_proposed", source: "Proposed by NOTIA (not in course files)" },
    { topic: "L6.3", requires: "L5.1", status: "ai_proposed", source: "Proposed by NOTIA (not in course files)" },
    { topic: "L7.3", requires: "L3.1", status: "ai_proposed", source: "Proposed by NOTIA (not in course files)" },
    { topic: "L8.2", requires: "L7.4", status: "ai_proposed", source: "Proposed by NOTIA (not in course files)" },
    { topic: "L9.2", requires: "L4.3", status: "ai_proposed", source: "Proposed by NOTIA (not in course files)" },
    { topic: "L10.2", requires: "L10.1", status: "ai_proposed", source: "Proposed by NOTIA (not in course files)" },
    { topic: "L10.2", requires: "L6.1", status: "ai_proposed", source: "Proposed by NOTIA (not in course files)" },
    { topic: "L11.2", requires: "L10.1", status: "ai_proposed", source: "Proposed by NOTIA (not in course files)" },
    { topic: "L11.3", requires: "L7.2", status: "ai_proposed", source: "Proposed by NOTIA (not in course files)" },
    { topic: "L12.1", requires: "L10.2", status: "ai_proposed", source: "Proposed by NOTIA (not in course files)" },
    { topic: "L12.2", requires: "L7.4", status: "ai_proposed", source: "Proposed by NOTIA (not in course files)" },
  ],
};

/* ───────────────────────────── MATH 203 ───────────────────────────── */

const M3 = { outline: "MATH203/01_Course_Info/Course_Outline_(Sec01).pdf", readme: "MATH203/README.md" };
const thomas = "Thomas' Calculus (edition in the outline)";
const t3 = (code: string, title: string, week: number, page: string | null, items: string[], extra?: Partial<TopicDef>): TopicDef => ({
  key: code,
  code,
  title,
  week,
  status: "confirmed",
  source: `${M3.outline} — Course Contents, week ${week}`,
  ...(items.length ? { problems: { page: page ?? undefined, items, book: thomas, source: `${M3.outline} — Recommended Problems, ${code}` } } : {}),
  ...extra,
});

const MATH203: CourseDef = {
  code: "MATH203",
  title: "Differential & Integral Calculus I",
  section: "01",
  instructor: "Natalia Vasilyeva",
  color: "sage",
  source: `${M3.outline}; ${M3.readme}`,
  letterScale: PHYS_SCALE,
  letterScaleSource: "Not printed in the MATH 203 outline. Using the cut-offs from the PHYS 204 outline as an assumption — please confirm.",
  letterScaleStatus: "unverified",
  targetPct: 85,
  starterSpecies: "anthurium-crystallinum",
  docs: [
    { key: "outline", title: "MATH 203 Course Outline (Section 01)", kind: "outline", path: M3.outline },
    { key: "meta", title: "MATH 203 Course Outline (Meta site)", kind: "outline", path: "MATH203/01_Course_Info/Course_Outline_(Meta_site).pdf" },
    { key: "readme", title: "MATH203 README", kind: "readme", path: M3.readme },
  ],
  chapters: [
    {
      key: "ch1",
      code: "Ch. 1",
      title: "Functions (review)",
      source: `${M3.outline} — Chapter 1 review; ${M3.readme} (mock-final coverage: "Ch. 1–2 (functions, limits, continuity)")`,
      topics: [
        t3("1.1", "Functions and their graphs", 1, null, [], {
          source: "MATH203/02_Lecture_Notes_and_Slides/Wk01_Review_Chapter_1_slides.pdf — Section 1.1; MATH203/README.md — Week 1 review",
        }),
        t3("1.2", "Combining functions; shifting and scaling graphs", 1, "p.18", ["1", "3", "5", "7", "9", "15", "17", "19", "21", "23", "25"]),
        t3("1.3", "Trigonometric functions", 1, "p.27", ["7", "9", "11", "15", "19", "25", "29", "37", "47", "49"]),
        t3("1.5", "Exponential functions", 1, "p.37", ["3", "7", "9", "11", "13", "15", "21", "25", "27", "33"]),
        t3("1.6", "Inverse functions and logarithms", 2, "p.49", ["9", "17", "21", "29", "31", "41", "47", "53", "63", "71"]),
      ],
    },
    {
      key: "ch2",
      code: "Ch. 2",
      title: "Limits and continuity",
      source: `${M3.outline}; ${M3.readme}`,
      topics: [
        t3("2.1", "Rates of change and tangent lines", 2, "p.106", ["1", "3", "5", "23", "25"]),
        t3("2.2", "Limit of a function and limit laws", 3, "p.71", ["3", "5", "13", "15", "19", "25", "27", "37", "55", "65"]),
        t3("2.3", "The precise definition of a limit", 3, null, [], {
          status: "unverified", examinable: false,
          source: "MATH203/02_Lecture_Notes_and_Slides/Wk02_Slides_Chapter_2.pdf — Section 2.3. Present in lecture slides; not listed in the Section 01 outline. Confirm exam scope.",
        }),
        t3("2.4", "One-sided limits", 3, "p.88", ["3", "7", "9", "15", "17", "19", "33", "37"]),
        t3("2.6", "Limits involving infinity; asymptotes", 3, "p.112", ["1", "9", "11", "21", "27", "35", "41", "71", "87", "89"]),
        t3("2.5", "Continuity", 4, "p.100", ["5", "13", "19", "29", "31", "41", "45", "49", "61"]),
      ],
    },
    {
      key: "ch3",
      code: "Ch. 3",
      title: "Derivatives",
      source: `${M3.outline}; ${M3.readme}`,
      topics: [
        t3("3.1", "Tangent lines and the derivative", 4, "p.123", ["5", "11", "17", "21", "25", "31", "33"]),
        t3("3.2", "The derivative as a function", 4, "p.130", ["3", "9", "11", "17", "23", "25", "55", "59"]),
        t3("3.3", "Differentiation rules", 5, "p.142", ["5", "7", "11", "15", "21", "23", "29", "43", "47", "61"]),
        t3("3.5", "Derivatives of trigonometric functions", 5, "p.158", ["3", "7", "11", "13", "19", "23", "31", "37"]),
        t3("3.6", "The chain rule", 6, "p.166", ["5", "7", "13", "21", "23", "31", "35", "37", "45", "63", "77"]),
        t3("3.7", "Implicit differentiation", 6, "p.172", ["1", "5", "11", "15", "25", "27", "37", "39", "41"]),
        t3("3.8", "Derivatives of inverse functions and logarithms", 7, "p.183", ["7", "11", "27", "31", "33", "37", "39", "53", "89", "95"]),
        t3("3.9", "Inverse trigonometric functions (incl. review of arcsin and arccos)", 7, "p.189", ["5", "9", "11", "17", "25", "29", "39", "43", "45"]),
        t3("3.10", "Related rates", 8, "p.196", ["7", "11", "13", "15", "17", "21", "23", "27", "33", "39"]),
        t3("3.11", "Linearization and differentials", 8, "p.209", ["5", "11", "17", "19", "23", "33", "39", "45", "49", "59"]),
      ],
    },
    {
      key: "ch4",
      code: "Ch. 4",
      title: "Applications of derivatives",
      source: `${M3.outline}; ${M3.readme}`,
      topics: [
        t3("4.5", "Indeterminate forms and L'Hôpital's rule", 9, "p.262", ["9", "11", "15", "17", "21", "43", "47", "53", "61", "63"]),
        t3("4.1", "Extreme values of functions", 9, "p.227", ["5", "17", "23", "31", "37", "39", "53", "63", "69", "89"]),
        t3("4.2", "Mean Value Theorem (Rolle's theorem)", 9, null, [], {
          status: "unverified",
          examinable: false,
          source: "MATH203/02_Lecture_Notes_and_Slides/Wk09_Slides_Chapter_4.pdf — Section 4.2. Present in lecture slides; not listed in the Section 01 outline. Confirm exam scope.",
        }),
        t3("4.3", "Monotonic functions", 10, "p.241", ["5", "7", "19", "27", "29", "54", "57", "61"]),
        t3("4.4", "Concavity and curve sketching", 10, "p.251", ["5", "9", "13", "17", "31", "37", "43", "81", "85", "99"]),
        t3("4.6", "Applied optimization", 11, "p.269", ["3", "5", "7", "9", "11", "13", "15", "19", "29", "37", "41"]),
      ],
    },
  ],
  assessments: [
    ...Array.from({ length: 10 }, (_, i): AssessmentDef => {
      const n = i + 1;
      const due = n === 6 ? at("2026-11-06") : n === 7 ? at("2026-11-13") : null;
      return {
        key: `W${n}`,
        categoryKey: "assignments",
        title: `WeBWorK Assignment ${n}`,
        kind: "assignment",
        dueAt: due,
        dateNote: due ? undefined : n <= 5 ? "Closed (due date not in the files)" : "Due date not in the files yet",
        maxPoints: 100,
        source: `${M3.readme} — WeBWorK section (Assignments 1–10 listed)`,
      };
    }),
    {
      key: "MID",
      categoryKey: "midterm",
      title: "Midterm test",
      kind: "midterm",
      dueAt: at("2026-11-01", "17:30"),
      dateNote: "Written Sun Nov 1, 17:30–19:00 (weeks 1–6). Enter your score when you have it.",
      maxPoints: 100,
      source: `${M3.outline} — Midterm Test`,
      coversWeeks: [1, 6],
    },
    {
      key: "FIN",
      categoryKey: "final",
      title: "Final exam",
      kind: "final",
      dueAt: null,
      dateNote: "Set by the Exams Office — not published yet. 3 hours, all course material.",
      maxPoints: 100,
      source: `${M3.outline} — Final Exam; ${M3.readme}`,
      coversWeeks: [1, 12],
    },
  ],
  schemes: [
    {
      name: "(a) 10% assignments + 30% midterm + 60% final",
      source: `${M3.outline} — Grading Scheme (higher of the two options)`,
      components: [
        { categoryKey: "assignments", name: "WeBWorK assignments", weight: 10, expectedCount: 10, source: `${M3.outline} — "Assignments contribute 10%". Equal weighting per assignment is assumed (not stated).` },
        { categoryKey: "midterm", name: "Midterm test", weight: 30, expectedCount: 1, source: M3.outline },
        { categoryKey: "final", name: "Final exam", weight: 60, expectedCount: 1, source: M3.outline },
      ],
    },
    {
      name: "(b) 10% assignments + 90% final",
      source: `${M3.outline} — Grading Scheme (higher of the two options)`,
      components: [
        { categoryKey: "assignments", name: "WeBWorK assignments", weight: 10, expectedCount: 10, source: M3.outline },
        { categoryKey: "midterm", name: "Midterm test", weight: 0, expectedCount: 1, source: M3.outline },
        { categoryKey: "final", name: "Final exam", weight: 90, expectedCount: 1, source: M3.outline },
      ],
    },
  ],
  prerequisites: [
    ["2.2", "1.2"], ["2.4", "2.2"], ["2.6", "2.2"], ["2.5", "2.2"], ["3.1", "2.2"], ["3.2", "3.1"], ["3.3", "3.2"],
    ["3.5", "1.3"], ["3.6", "3.3"], ["3.7", "3.6"], ["3.8", "3.6"], ["3.8", "1.6"], ["3.9", "3.8"], ["3.9", "1.3"],
    ["3.10", "3.7"], ["3.11", "3.2"], ["4.5", "3.3"], ["4.1", "3.3"], ["4.3", "4.1"], ["4.4", "4.3"], ["4.6", "4.1"],
  ].map(([topic, requires]) => ({ topic, requires, status: "ai_proposed" as const, source: "Proposed by NOTIA (not in course files)" })),
};

/* ───────────────────────────── MATH 204 ───────────────────────────── */

const M4 = { outline: "MATH204/01_Course_Info/Course_Syllabus_(SecH).pdf", readme: "MATH204/README.md" };
const anton = "Anton, Rorres & Kaul, Elementary Linear Algebra 12e";
const t4 = (code: string, title: string, week: number, items: string[], extra?: Partial<TopicDef>): TopicDef => ({
  key: code,
  code,
  title,
  week,
  status: "confirmed",
  source: `${M4.outline} — schedule of topics (approximate), week ${week}`,
  ...(items.length ? { problems: { items, book: anton, source: `${M4.outline} — Recommended problems, ${code}` } } : {}),
  ...extra,
});

const MATH204: CourseDef = {
  code: "MATH204",
  title: "Vectors and Matrices",
  section: "H",
  instructor: "Michael Weinzierl",
  color: "gold",
  source: `${M4.outline}; ${M4.readme}`,
  letterScale: PHYS_SCALE,
  letterScaleSource: "Not printed in the MATH 204 syllabus. Using the cut-offs from the PHYS 204 outline as an assumption — please confirm.",
  letterScaleStatus: "unverified",
  targetPct: 85,
  starterSpecies: "anthurium-clarinervium",
  docs: [
    { key: "outline", title: "MATH 204 Syllabus (Section H)", kind: "outline", path: M4.outline },
    { key: "meta", title: "MATH 204 Course Outline (Meta site)", kind: "outline", path: "MATH204/01_Course_Info/Course_Outline_(Meta_site).pdf" },
    { key: "readme", title: "MATH204 README", kind: "readme", path: M4.readme },
  ],
  chapters: [
    {
      key: "ch1",
      code: "Ch. 1",
      title: "Systems of linear equations and matrices",
      source: `${M4.outline} (sections 1.1–1.8); ${M4.readme}`,
      topics: [
        t4("1.1", "Systems of linear equations", 1, ["12", "15b", "20", "21"]),
        t4("1.2", "Gaussian elimination", 1, ["3", "6", "8", "17", "18", "22", "23", "25", "26", "28", "33", "37"]),
        t4("1.3", "Matrices and matrix operations", 2, ["3fj", "6de", "7d"]),
        t4("1.4", "Inverses; algebraic properties of matrices", 2, ["1b", "2c", "17", "22", "29"]),
        t4("1.5", "Elementary matrices; a method for finding A⁻¹", 3, ["4cd", "15", "17"]),
        t4("1.6", "Linear systems and invertible matrices", 3, ["5", "12", "16", "19"]),
        t4("1.7", "Diagonal, triangular and symmetric matrices", 3, [], {
          source: `${M4.readme} — Meta-site weekly topics (Sep 27–Oct 3); not in the Section H schedule table`,
        }),
        t4("1.8", "Linear (matrix) transformations", 10, ["13abc", "27", "29", "32", "36", "37", "46"]),
      ],
    },
    {
      key: "ch2",
      code: "Ch. 2",
      title: "Determinants",
      source: M4.outline,
      topics: [
        t4("2.1", "Determinants by cofactor expansion", 4, ["3c", "25"]),
        t4("2.2", "Evaluating determinants by row reduction", 4, ["11"]),
        t4("2.3", "Properties of determinants; Cramer's rule", 5, ["22", "27", "34", "35"]),
      ],
    },
    {
      key: "ch3",
      code: "Ch. 3",
      title: "Vectors in 2-space, 3-space and n-space",
      source: M4.outline,
      topics: [
        t4("3.1", "Vectors in 2-space and 3-space", 5, ["10d", "20", "21", "27"]),
        t4("3.2", "Norm, dot product, distance", 6, ["9", "11a"]),
        t4("3.3", "Orthogonality", 6, ["4", "8", "13", "21", "25", "27"]),
        t4("3.4", "Geometry of linear systems", 7, ["4", "10", "13", "16"]),
        t4("3.5", "Cross product", 8, ["7", "16", "18"]),
      ],
    },
    {
      key: "ch4",
      code: "Ch. 4",
      title: "Vector spaces",
      source: M4.outline,
      topics: [
        t4("4.1", "Real vector spaces (subspaces of Rⁿ only)", 8, ["17", "b18 (as printed)"]),
        t4("4.2", "Subspaces", 9, ["1", "6", "8a", "11"]),
        t4("4.3", "Spanning sets", 9, ["2", "3", "6", "8abcd"]),
        t4("4.4", "Linear independence", 9, ["1", "2", "7"]),
        t4("4.5", "Coordinates and basis", 10, ["3", "7", "13"]),
        t4("4.6", "Dimension", 10, ["1", "5", "8", "18"]),
        t4("4.9", "Matrix transformations from Rⁿ to Rᵐ", 10, [], {
          source: `${M4.readme} — Meta-site weekly topics (Nov 22–28); not in the Section H schedule table`,
        }),
      ],
    },
    {
      key: "ch5",
      code: "Ch. 5",
      title: "Eigenvalues and eigenvectors",
      source: M4.outline,
      topics: [
        t4("5.1", "Eigenvalues and eigenvectors", 11, ["5ab", "7", "8", "14", "19", "20", "21", "22", "24", "25ab", "32", "33"]),
        t4("5.2", "Diagonalization", 11, ["6", "7", "8", "19", "20c"]),
      ],
    },
  ],
  assessments: [
    ...Array.from({ length: 10 }, (_, i): AssessmentDef => {
      const n = i + 1;
      const due = n === 6 ? at("2026-11-06") : n === 7 ? at("2026-11-13") : null;
      return {
        key: `W${n}`,
        categoryKey: "assignments",
        title: `WeBWorK Assignment ${n}`,
        kind: "assignment",
        dueAt: due,
        dateNote: due ? undefined : n <= 5 ? "Closed (due date not in the files)" : "Due date not in the files yet",
        maxPoints: 100,
        source: `${M4.readme} — WeBWorK section (Assignments 1–10 listed)`,
      };
    }),
    {
      key: "MID",
      categoryKey: "midterm",
      title: "Midterm test",
      kind: "midterm",
      dueAt: at("2026-11-01", "10:00"),
      dateNote: "Written Sun Nov 1, 10:00–11:30 (lectures 1–6; 80% MC / 20% long answer). Enter your score when you have it.",
      maxPoints: 100,
      source: `${M4.outline} — Midterm Test; ${M4.readme}`,
      coversWeeks: [1, 6],
    },
    {
      key: "FIN",
      categoryKey: "final",
      title: "Final exam",
      kind: "final",
      dueAt: null,
      dateNote: "Set by the Exams Office — not published yet. 3 hours, all course material.",
      maxPoints: 100,
      source: `${M4.outline} — Final Exam; ${M4.readme}`,
      coversWeeks: [1, 12],
    },
  ],
  schemes: [
    {
      name: "(a) 10% assignments + 30% midterm + 60% final",
      source: `${M4.outline} — Grading Scheme (higher of the two options)`,
      components: [
        { categoryKey: "assignments", name: "WeBWorK assignments", weight: 10, expectedCount: 10, source: `${M4.outline} — "Assignments contribute 10%". Equal weighting per assignment is assumed (not stated).` },
        { categoryKey: "midterm", name: "Midterm test", weight: 30, expectedCount: 1, source: M4.outline },
        { categoryKey: "final", name: "Final exam", weight: 60, expectedCount: 1, source: M4.outline },
      ],
    },
    {
      name: "(b) 10% assignments + 90% final",
      source: `${M4.outline} — Grading Scheme (higher of the two options)`,
      components: [
        { categoryKey: "assignments", name: "WeBWorK assignments", weight: 10, expectedCount: 10, source: M4.outline },
        { categoryKey: "midterm", name: "Midterm test", weight: 0, expectedCount: 1, source: M4.outline },
        { categoryKey: "final", name: "Final exam", weight: 90, expectedCount: 1, source: M4.outline },
      ],
    },
  ],
  prerequisites: [
    ["1.2", "1.1"], ["1.3", "1.2"], ["1.4", "1.3"], ["1.5", "1.4"], ["1.6", "1.5"], ["1.7", "1.3"], ["2.1", "1.3"], ["2.2", "2.1"], ["2.2", "1.2"],
    ["2.3", "2.1"], ["3.2", "3.1"], ["3.3", "3.2"], ["3.4", "3.3"], ["3.5", "3.2"], ["4.2", "4.1"], ["4.3", "4.2"], ["4.4", "4.3"],
    ["4.5", "4.4"], ["4.6", "4.5"], ["1.8", "1.3"], ["4.9", "1.8"], ["5.1", "2.1"], ["5.2", "5.1"],
  ].map(([topic, requires]) => ({ topic, requires, status: "ai_proposed" as const, source: "Proposed by NOTIA (not in course files)" })),
};

export const FALL_2026_COURSES: CourseDef[] = [PHYS204, MATH203, MATH204];

/** Cross-course links. PHYS 204 lists MATH 203 as a (co-)prerequisite; the topic mapping is NOTIA's suggestion. */
export const CROSS_COURSE_PREREQS = [
  { topic: ["PHYS204", "L1.2"], requires: ["MATH203", "3.1"], status: "suggested_prerequisite" as const, source: "PHYS 204 outline: prerequisite MATH 203 (topic mapping suggested by NOTIA)" },
  { topic: ["PHYS204", "L1.3"], requires: ["MATH203", "3.2"], status: "suggested_prerequisite" as const, source: "PHYS 204 outline: prerequisite MATH 203 (topic mapping suggested by NOTIA)" },
  { topic: ["PHYS204", "L3.1"], requires: ["MATH204", "3.1"], status: "suggested_prerequisite" as const, source: "Suggested by NOTIA (vector skills overlap; not in course files)" },
  { topic: ["PHYS204", "L7.3"], requires: ["MATH204", "3.2"], status: "suggested_prerequisite" as const, source: "Suggested by NOTIA (dot product; not in course files)" },
];
