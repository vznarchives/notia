/**
 * NOTIA database schema (Postgres / Supabase).
 *
 * Every user-owned table carries `user_id` and is protected by row-level
 * security in supabase/migrations/0002_rls.sql (auth.uid() = user_id).
 * The server additionally scopes every query by user id.
 *
 * Provenance rules (never fabricate records):
 *  - `status` on syllabus rows: confirmed | suggested_prerequisite | ai_proposed | unverified
 *  - `source_ref` says exactly where a fact came from (file path / page / "entered by Nadia").
 *  - assessment results carry `provenance` + `verified`.
 */
import { sql } from "drizzle-orm";
import {
  pgTable,
  uuid,
  text,
  integer,
  smallint,
  numeric,
  boolean,
  timestamp,
  date,
  jsonb,
  uniqueIndex,
  index,
  check,
  primaryKey,
} from "drizzle-orm/pg-core";

const id = () => uuid("id").primaryKey().defaultRandom();
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const userId = () =>
  uuid("user_id")
    .notNull()
    .references(() => profiles.id, { onDelete: "cascade" });
// numeric columns come back as strings from pg; we map them at the edges.
const num = (name: string) => numeric(name, { mode: "number" });

/* ───────────────────────────── Users ───────────────────────────── */

/** User. In Supabase `id` = auth.users.id; locally the shim auth schema mirrors it. */
export const profiles = pgTable("profiles", {
  id: uuid("id").primaryKey(),
  displayName: text("display_name").notNull().default("Nadia"),
  email: text("email").notNull(),
  timezone: text("timezone").notNull().default("America/Montreal"),
  dailyStudyMinutes: integer("daily_study_minutes").notNull().default(120),
  theme: text("theme").notNull().default("system"), // system | light | dark
  reducedMotion: boolean("reduced_motion").notNull().default(false),
  onboardedAt: timestamp("onboarded_at", { withTimezone: true }),
  /** Display mode + sensory settings (see src/domain/prefs.ts). Presentation only — never academic data. */
  uiPrefs: jsonb("ui_prefs").$type<Record<string, unknown>>().notNull().default({}),
  /** The day today's study plan was generated (once per day; done tasks are not refilled the same day). */
  planGeneratedOn: date("plan_generated_on"),
  createdAt: createdAt(),
});

/** Local-only credentials (used when Supabase Auth is not configured). Never exposed via RLS. */
export const localAuthCredentials = pgTable("local_auth_credentials", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => profiles.id, { onDelete: "cascade" }),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: createdAt(),
});

/* ─────────────────────────── Academics ─────────────────────────── */

export const academicTerms = pgTable("academic_terms", {
  id: id(),
  userId: userId(),
  name: text("name").notNull(),
  startsOn: date("starts_on"),
  endsOn: date("ends_on"),
  examPeriodStart: date("exam_period_start"),
  examPeriodEnd: date("exam_period_end"),
  /** Monday of the reading week (no classes); teaching weeks skip it. */
  readingWeekStart: date("reading_week_start"),
  sourceRef: text("source_ref"),
  createdAt: createdAt(),
});

export const courses = pgTable(
  "courses",
  {
    id: id(),
    userId: userId(),
    termId: uuid("term_id").references(() => academicTerms.id, { onDelete: "set null" }),
    code: text("code").notNull(),
    title: text("title").notNull(),
    section: text("section"),
    instructor: text("instructor"),
    color: text("color").notNull().default("sage"),
    targetPct: num("target_pct"),
    /** [{letter:"A", min:85}, …] */
    letterScale: jsonb("letter_scale").$type<{ letter: string; min: number }[]>(),
    letterScaleSource: text("letter_scale_source"),
    letterScaleStatus: text("letter_scale_status").notNull().default("unverified"),
    notes: text("notes"),
    sourceRef: text("source_ref"),
    createdAt: createdAt(),
    /** Archived courses keep every record but leave planning, dashboards and pickers (0003). */
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    semester: text("semester"),
  },
  (t) => [uniqueIndex("courses_user_code_uq").on(t.userId, t.code, t.termId)],
);

export const uploadedDocuments = pgTable("uploaded_documents", {
  id: id(),
  userId: userId(),
  courseId: uuid("course_id").references(() => courses.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  kind: text("kind").notNull().default("other"), // outline | notes | slides | past_exam | record | readme | other
  sourcePath: text("source_path"),
  storagePath: text("storage_path"),
  readAt: timestamp("read_at", { withTimezone: true }),
  createdAt: createdAt(),
});

export const syllabusTopics = pgTable(
  "syllabus_topics",
  {
    id: id(),
    userId: userId(),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    parentId: uuid("parent_id"),
    level: text("level").notNull(), // chapter | lesson | topic | subtopic | objective
    code: text("code"),
    title: text("title").notNull(),
    position: integer("position").notNull().default(0),
    week: integer("week"),
    status: text("status").notNull().default("unverified"),
    sourceRef: text("source_ref"),
    sourceDocumentId: uuid("source_document_id").references(() => uploadedDocuments.id, {
      onDelete: "set null",
    }),
    examinable: boolean("examinable").notNull().default(true),
    estMinutes: integer("est_minutes"),
    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("syllabus_topics_course_idx").on(t.courseId),
    index("syllabus_topics_parent_idx").on(t.parentId),
    check(
      "syllabus_topics_level_ck",
      sql`${t.level} in ('chapter','lesson','topic','subtopic','objective')`,
    ),
    check(
      "syllabus_topics_status_ck",
      sql`${t.status} in ('confirmed','suggested_prerequisite','ai_proposed','unverified')`,
    ),
  ],
);

export const topicPrerequisites = pgTable(
  "topic_prerequisites",
  {
    id: id(),
    userId: userId(),
    topicId: uuid("topic_id")
      .notNull()
      .references(() => syllabusTopics.id, { onDelete: "cascade" }),
    prerequisiteTopicId: uuid("prerequisite_topic_id")
      .notNull()
      .references(() => syllabusTopics.id, { onDelete: "cascade" }),
    status: text("status").notNull().default("ai_proposed"),
    sourceRef: text("source_ref"),
    createdAt: createdAt(),
  },
  (t) => [
    uniqueIndex("topic_prereq_uq").on(t.topicId, t.prerequisiteTopicId),
    check("topic_prereq_self_ck", sql`${t.topicId} <> ${t.prerequisiteTopicId}`),
  ],
);

/** Syllabus coverage (what has been taught/worked through) — separate from mastery. */
export const topicCoverage = pgTable(
  "topic_coverage",
  {
    id: id(),
    userId: userId(),
    topicId: uuid("topic_id")
      .notNull()
      .references(() => syllabusTopics.id, { onDelete: "cascade" }),
    state: text("state").notNull().default("not_started"),
    setBy: text("set_by").notNull().default("user"), // user | system
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("topic_coverage_topic_uq").on(t.topicId),
    check(
      "topic_coverage_state_ck",
      sql`${t.state} in ('not_started','introduced','learning','practised','independently_tested','completed')`,
    ),
  ],
);

/** Cached evidence-based mastery (recomputed from question_attempts). */
export const topicMastery = pgTable(
  "topic_mastery",
  {
    id: id(),
    userId: userId(),
    topicId: uuid("topic_id")
      .notNull()
      .references(() => syllabusTopics.id, { onDelete: "cascade" }),
    score: num("score"), // 0..1, null = not enough evidence
    band: text("band").notNull().default("not_enough_evidence"),
    attemptCount: integer("attempt_count").notNull().default(0),
    effectiveEvidence: num("effective_evidence").notNull().default(0),
    hasRetentionEvidence: boolean("has_retention_evidence").notNull().default(false),
    lastEvidenceAt: timestamp("last_evidence_at", { withTimezone: true }),
    computedAt: timestamp("computed_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("topic_mastery_topic_uq").on(t.topicId)],
);

/** Self-rated confidence 1–5, shown separately from mastery. History is kept. */
export const confidenceRatings = pgTable(
  "confidence_ratings",
  {
    id: id(),
    userId: userId(),
    topicId: uuid("topic_id")
      .notNull()
      .references(() => syllabusTopics.id, { onDelete: "cascade" }),
    rating: smallint("rating").notNull(),
    note: text("note"),
    createdAt: createdAt(),
  },
  (t) => [check("confidence_rating_ck", sql`${t.rating} between 1 and 5`)],
);

/* ───────────────────────── Assessments & grades ───────────────────────── */

export const gradingSchemes = pgTable("grading_schemes", {
  id: id(),
  userId: userId(),
  courseId: uuid("course_id")
    .notNull()
    .references(() => courses.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  position: integer("position").notNull().default(0),
  /** e.g. { categoryKey: "midterm", minPct: 30 } — scheme only applies if met */
  eligibility: jsonb("eligibility").$type<{ categoryKey: string; minPct: number } | null>(),
  sourceRef: text("source_ref"),
  status: text("status").notNull().default("confirmed"),
  createdAt: createdAt(),
});

export const gradeComponents = pgTable(
  "grade_components",
  {
    id: id(),
    userId: userId(),
    schemeId: uuid("scheme_id")
      .notNull()
      .references(() => gradingSchemes.id, { onDelete: "cascade" }),
    categoryKey: text("category_key").notNull(),
    name: text("name").notNull(),
    weight: num("weight").notNull(),
    expectedCount: integer("expected_count"),
    dropLowest: integer("drop_lowest").notNull().default(0),
    isBonus: boolean("is_bonus").notNull().default(false),
    minRequiredPct: num("min_required_pct"),
    sourceRef: text("source_ref"),
    createdAt: createdAt(),
  },
  (t) => [
    check("grade_components_weight_ck", sql`${t.weight} >= 0`),
    check("grade_components_drop_ck", sql`${t.dropLowest} >= 0`),
  ],
);

export const assessments = pgTable(
  "assessments",
  {
    id: id(),
    userId: userId(),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    categoryKey: text("category_key").notNull(),
    title: text("title").notNull(),
    kind: text("kind").notNull().default("other"), // quiz | assignment | midterm | final | other
    dueAt: timestamp("due_at", { withTimezone: true }),
    dateStatus: text("date_status").notNull().default("confirmed"), // confirmed | tba
    maxPoints: num("max_points").notNull().default(100),
    sourceRef: text("source_ref"),
    createdAt: createdAt(),
  },
  (t) => [index("assessments_course_idx").on(t.courseId)],
);

/** Completion tracking is independent of scores and the grade calculator. */
export const assessmentCompletion = pgTable("assessment_completion", {
  assessmentId: uuid("assessment_id").primaryKey().references(() => assessments.id, { onDelete: "cascade" }),
  userId: userId(),
  status: text("status").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, () => [check("assessment_completion_status_ck", sql`status in ('done','missed')`)]);

/** Which syllabus topics an assessment (usually an exam) covers. */
export const assessmentTopics = pgTable(
  "assessment_topics",
  {
    userId: userId(),
    assessmentId: uuid("assessment_id")
      .notNull()
      .references(() => assessments.id, { onDelete: "cascade" }),
    topicId: uuid("topic_id")
      .notNull()
      .references(() => syllabusTopics.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.assessmentId, t.topicId] })],
);

export const assessmentResults = pgTable(
  "assessment_results",
  {
    id: id(),
    userId: userId(),
    assessmentId: uuid("assessment_id")
      .notNull()
      .references(() => assessments.id, { onDelete: "cascade" }),
    score: num("score"),
    maxPoints: num("max_points").notNull(),
    /** graded | no_score_recorded | excused | missed_zero */
    status: text("status").notNull().default("graded"),
    provenance: text("provenance").notNull().default("manual"), // manual | imported
    verified: boolean("verified").notNull().default(true),
    sourceRef: text("source_ref"),
    recordedAt: timestamp("recorded_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("assessment_results_assessment_uq").on(t.assessmentId),
    check(
      "assessment_results_status_ck",
      sql`${t.status} in ('graded','no_score_recorded','excused','missed_zero')`,
    ),
    check("assessment_results_score_ck", sql`${t.score} is null or ${t.score} >= 0`),
  ],
);

export const roadmaps = pgTable("roadmaps", {
  id: id(),
  userId: userId(),
  assessmentId: uuid("assessment_id")
    .notNull()
    .references(() => assessments.id, { onDelete: "cascade" }),
  method: text("method").notNull().default("algorithmic_v1"),
  realistic: boolean("realistic").notNull(),
  requiredMinutes: integer("required_minutes").notNull(),
  availableMinutes: integer("available_minutes").notNull(),
  planningDate: date("planning_date").notNull(),
  planningDateAssumed: boolean("planning_date_assumed").notNull().default(false),
  milestones: jsonb("milestones").notNull(),
  summary: text("summary").notNull(),
  generatedAt: timestamp("generated_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ───────────────────────── Study activity ───────────────────────── */

export const studyTasks = pgTable(
  "study_tasks",
  {
    id: id(),
    userId: userId(),
    courseId: uuid("course_id").references(() => courses.id, { onDelete: "cascade" }),
    topicId: uuid("topic_id").references(() => syllabusTopics.id, { onDelete: "set null" }),
    assessmentId: uuid("assessment_id").references(() => assessments.id, { onDelete: "set null" }),
    kind: text("kind").notNull().default("practice"), // learn | practice | review | deadline | exam_prep | custom
    title: text("title").notNull(),
    reason: text("reason"),
    plannedFor: date("planned_for").notNull(),
    originalDate: date("original_date").notNull(),
    durationMin: integer("duration_min").notNull().default(25),
    priority: num("priority").notNull().default(0),
    status: text("status").notNull().default("planned"), // planned | done | skipped
    pinned: boolean("pinned").notNull().default(false),
    source: text("source").notNull().default("planner"), // planner | user
    rescheduledCount: integer("rescheduled_count").notNull().default(0),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [index("study_tasks_user_date_idx").on(t.userId, t.plannedFor)],
);

export const studySessions = pgTable("study_sessions", {
  id: id(),
  userId: userId(),
  taskId: uuid("task_id").references(() => studyTasks.id, { onDelete: "set null" }),
  courseId: uuid("course_id").references(() => courses.id, { onDelete: "set null" }),
  topicId: uuid("topic_id").references(() => syllabusTopics.id, { onDelete: "set null" }),
  mode: text("mode").notNull(), // 15 | 25 | 45 | custom | untimed
  plannedMinutes: integer("planned_minutes"),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
  endedAt: timestamp("ended_at", { withTimezone: true }),
  focusedMinutes: integer("focused_minutes").notNull().default(0),
  status: text("status").notNull().default("active"), // active | completed | abandoned
  notes: text("notes"),
});

export const reviewSchedules = pgTable(
  "review_schedules",
  {
    id: id(),
    userId: userId(),
    topicId: uuid("topic_id")
      .notNull()
      .references(() => syllabusTopics.id, { onDelete: "cascade" }),
    intervalDays: integer("interval_days").notNull().default(1),
    dueOn: date("due_on").notNull(),
    consecutiveSuccesses: integer("consecutive_successes").notNull().default(0),
    lastReviewedAt: timestamp("last_reviewed_at", { withTimezone: true }),
  },
  (t) => [uniqueIndex("review_schedules_topic_uq").on(t.topicId)],
);

export const practiceQuestions = pgTable("practice_questions", {
  id: id(),
  userId: userId(),
  courseId: uuid("course_id")
    .notNull()
    .references(() => courses.id, { onDelete: "cascade" }),
  topicId: uuid("topic_id")
    .notNull()
    .references(() => syllabusTopics.id, { onDelete: "cascade" }),
  prompt: text("prompt").notNull(),
  difficulty: smallint("difficulty").notNull().default(2), // 1 easy, 2 medium, 3 hard
  origin: text("origin").notNull().default("user"), // outline_recommended | user | ai_generated
  status: text("status").notNull().default("confirmed"),
  sourceRef: text("source_ref"),
  createdAt: createdAt(),
});

export const questionAttempts = pgTable(
  "question_attempts",
  {
    id: id(),
    userId: userId(),
    sessionId: uuid("session_id").references(() => studySessions.id, { onDelete: "set null" }),
    questionId: uuid("question_id").references(() => practiceQuestions.id, { onDelete: "set null" }),
    topicId: uuid("topic_id")
      .notNull()
      .references(() => syllabusTopics.id, { onDelete: "cascade" }),
    correct: boolean("correct").notNull(),
    difficulty: smallint("difficulty").notNull(),
    hintLevel: text("hint_level").notNull().default("none"), // none | hint | solution
    attemptedAt: timestamp("attempted_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("question_attempts_topic_idx").on(t.topicId),
    check("question_attempts_difficulty_ck", sql`${t.difficulty} between 1 and 3`),
    check("question_attempts_hint_ck", sql`${t.hintLevel} in ('none','hint','solution')`),
  ],
);

export const mistakeRecords = pgTable("mistake_records", {
  id: id(),
  userId: userId(),
  attemptId: uuid("attempt_id").references(() => questionAttempts.id, { onDelete: "set null" }),
  topicId: uuid("topic_id")
    .notNull()
    .references(() => syllabusTopics.id, { onDelete: "cascade" }),
  category: text("category").notNull().default("other"),
  description: text("description").notNull(),
  resolved: boolean("resolved").notNull().default(false),
  createdAt: createdAt(),
  // Mistake journal (0003)
  question: text("question"),
  studentAnswer: text("student_answer"),
  correctAnswer: text("correct_answer"),
  explanation: text("explanation"),
  reviewStep: smallint("review_step").notNull().default(0),
  nextReviewOn: date("next_review_on"),
  lastReviewedAt: timestamp("last_reviewed_at", { withTimezone: true }),
  resolvedAt: timestamp("resolved_at", { withTimezone: true }),
  resolvedByAttemptId: uuid("resolved_by_attempt_id").references(() => questionAttempts.id, { onDelete: "set null" }),
});

/** Practice exams: logged separately from official assessments. Never read by the grade calculator. */
export const practiceExams = pgTable(
  "practice_exams",
  {
    id: id(),
    userId: userId(),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    takenOn: date("taken_on").notNull(),
    totalMarks: num("total_marks").notNull(),
    marks: num("marks").notNull(),
    difficulty: smallint("difficulty").notNull().default(2),
    durationMin: integer("duration_min"),
    topicIds: uuid("topic_ids").array().notNull().default(sql`'{}'::uuid[]`),
    notes: text("notes"),
    createdAt: createdAt(),
  },
  (t) => [index("practice_exams_course_idx").on(t.courseId)],
);

/* ───────────────────────── Rewards (auditable) ───────────────────────── */

export const achievements = pgTable(
  "achievements",
  {
    id: id(),
    userId: userId(),
    key: text("key").notNull(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    unlockedAt: timestamp("unlocked_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("achievements_user_key_uq").on(t.userId, t.key)],
);

export const xpTransactions = pgTable(
  "xp_transactions",
  {
    id: id(),
    userId: userId(),
    amount: integer("amount").notNull(),
    rule: text("rule").notNull(),
    reason: text("reason").notNull(),
    sourceType: text("source_type").notNull(),
    sourceId: uuid("source_id"),
    courseId: uuid("course_id").references(() => courses.id, { onDelete: "set null" }),
    topicId: uuid("topic_id").references(() => syllabusTopics.id, { onDelete: "set null" }),
    idempotencyKey: text("idempotency_key").notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    uniqueIndex("xp_tx_idem_uq").on(t.userId, t.idempotencyKey),
    check("xp_tx_amount_ck", sql`${t.amount} >= 0`),
  ],
);

export const botanicalTokenTransactions = pgTable(
  "botanical_token_transactions",
  {
    id: id(),
    userId: userId(),
    amount: integer("amount").notNull(), // + earn, − spend
    rule: text("rule").notNull(),
    reason: text("reason").notNull(),
    sourceType: text("source_type").notNull(),
    sourceId: uuid("source_id"),
    idempotencyKey: text("idempotency_key").notNull(),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("token_tx_idem_uq").on(t.userId, t.idempotencyKey)],
);

/* ───────────────────────── Greenhouse ───────────────────────── */

/** Catalogue (global, read-only to users). Rarity tiers are fictional game tiers. */
export const plantSpecies = pgTable("plant_species", {
  id: id(),
  slug: text("slug").notNull().unique(),
  scientificName: text("scientific_name").notNull(),
  commonName: text("common_name").notNull(),
  genus: text("genus").notNull(),
  rarityTier: text("rarity_tier").notNull(),
  description: text("description").notNull(),
  isStarter: boolean("is_starter").notNull().default(false),
  costTokens: integer("cost_tokens").notNull().default(0),
  art: jsonb("art").notNull(),
  createdAt: createdAt(),
});

/** Species reserved for Nadia's separate habit system (DOPA). Never usable in NOTIA. */
export const excludedSpecies = pgTable("excluded_species", {
  id: id(),
  name: text("name").notNull().unique(),
  normalizedName: text("normalized_name").notNull().unique(),
  reason: text("reason").notNull(),
});

export const greenhouseZones = pgTable(
  "greenhouse_zones",
  {
    id: id(),
    userId: userId(),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    ambience: text("ambience").notNull().default("misty"),
    position: integer("position").notNull().default(0),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("greenhouse_zones_course_uq").on(t.courseId)],
);

export const ownedPlants = pgTable(
  "owned_plants",
  {
    id: id(),
    userId: userId(),
    speciesId: uuid("species_id")
      .notNull()
      .references(() => plantSpecies.id),
    zoneId: uuid("zone_id")
      .notNull()
      .references(() => greenhouseZones.id, { onDelete: "cascade" }),
    nickname: text("nickname"),
    growthPoints: integer("growth_points").notNull().default(0),
    stage: smallint("stage").notNull().default(0), // 0 Propagation … 4 Specimen
    isActive: boolean("is_active").notNull().default(true),
    acquiredVia: text("acquired_via").notNull().default("starter"),
    acquiredAt: timestamp("acquired_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("owned_plants_stage_ck", sql`${t.stage} between 0 and 4`),
    check("owned_plants_points_ck", sql`${t.growthPoints} >= 0`),
  ],
);

export const plantGrowthEvents = pgTable(
  "plant_growth_events",
  {
    id: id(),
    userId: userId(),
    plantId: uuid("plant_id")
      .notNull()
      .references(() => ownedPlants.id, { onDelete: "cascade" }),
    points: integer("points").notNull(),
    eventType: text("event_type").notNull(),
    reason: text("reason").notNull(),
    sourceType: text("source_type").notNull(),
    sourceId: uuid("source_id"),
    stageBefore: smallint("stage_before").notNull(),
    stageAfter: smallint("stage_after").notNull(),
    idempotencyKey: text("idempotency_key").notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    uniqueIndex("growth_idem_uq").on(t.userId, t.idempotencyKey),
    check("growth_points_ck", sql`${t.points} > 0`),
    check("growth_stage_ck", sql`${t.stageAfter} >= ${t.stageBefore}`),
  ],
);

export const decorations = pgTable("decorations", {
  id: id(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  kind: text("kind").notNull(), // pot | stone | light | label | moss
  description: text("description").notNull(),
  costTokens: integer("cost_tokens").notNull(),
  art: jsonb("art").notNull(),
});

export const inventoryItems = pgTable("inventory_items", {
  id: id(),
  userId: userId(),
  decorationId: uuid("decoration_id")
    .notNull()
    .references(() => decorations.id),
  tokenTransactionId: uuid("token_transaction_id").references(() => botanicalTokenTransactions.id),
  placedZoneId: uuid("placed_zone_id").references(() => greenhouseZones.id, { onDelete: "set null" }),
  acquiredAt: timestamp("acquired_at", { withTimezone: true }).notNull().defaultNow(),
});

export const greenhouseLayouts = pgTable(
  "greenhouse_layouts",
  {
    id: id(),
    userId: userId(),
    zoneId: uuid("zone_id")
      .notNull()
      .references(() => greenhouseZones.id, { onDelete: "cascade" }),
    layout: jsonb("layout").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("greenhouse_layouts_zone_uq").on(t.zoneId)],
);

/* ───────────────────────── Plant care resources ───────────────────────── */

/**
 * Water / light / nutrients earned from verified academic activity and spent
 * tending plants. Append-only ledger; balance = sum(amount) per resource.
 */
export const careResourceTransactions = pgTable(
  "care_resource_transactions",
  {
    id: id(),
    userId: userId(),
    resource: text("resource").notNull(), // water | light | nutrients
    amount: integer("amount").notNull(), // + earned, − applied to a plant
    rule: text("rule").notNull(),
    reason: text("reason").notNull(),
    sourceType: text("source_type").notNull(),
    sourceId: uuid("source_id"),
    idempotencyKey: text("idempotency_key").notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    uniqueIndex("care_tx_idem_uq").on(t.userId, t.idempotencyKey),
    check("care_tx_resource_ck", sql`${t.resource} in ('water','light','nutrients')`),
  ],
);

/** Quick Notes scratchpad (floating tool). One row per note. */
export const quickNotes = pgTable("quick_notes", {
  id: id(),
  userId: userId(),
  body: text("body").notNull().default(""),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  createdAt: createdAt(),
});

/** Private course imports and explicit external learning updates. */
export const courseImports = pgTable("course_imports", {
  id: id(), userId: userId(), draft: jsonb("draft").notNull(),
  courseId: uuid("course_id").references(() => courses.id, { onDelete: "set null" }),
  createdAt: createdAt(), confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
});
export const learningEvents = pgTable("learning_events", {
  id: id(), userId: userId(), eventKey: text("event_key").notNull(),
  courseId: uuid("course_id").notNull().references(() => courses.id, { onDelete: "cascade" }),
  payload: jsonb("payload").notNull(), result: jsonb("result"), createdAt: createdAt(),
}, t => [uniqueIndex("learning_events_user_key_uq").on(t.userId, t.eventKey)]);
export const connectionClients = pgTable("connection_clients", {
  id: text("id").primaryKey(), name: text("name").notNull(),
  redirectUris: jsonb("redirect_uris").$type<string[]>().notNull(), createdAt: createdAt(),
});
export const connectionGrants = pgTable("connection_grants", {
  hash: text("hash").primaryKey(), clientId: text("client_id").notNull(), userId: userId(),
  redirectUri: text("redirect_uri").notNull(), challenge: text("challenge").notNull(),
  resource: text("resource").notNull(), expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});
export const connectionTokens = pgTable("connection_tokens", {
  id: id(), userId: userId(), clientId: text("client_id").notNull(),
  accessHash: text("access_hash").notNull().unique(), refreshHash: text("refresh_hash").notNull().unique(),
  resource: text("resource").notNull(), expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  refreshExpiresAt: timestamp("refresh_expires_at", { withTimezone: true }).notNull(),
  revokedAt: timestamp("revoked_at", { withTimezone: true }), createdAt: createdAt(),
});

/** Generated mock papers, drafts and grading remain separate from official assessments. */
export const examPapers = pgTable("exam_papers", {
 id:id(),userId:userId(),courseId:uuid("course_id").notNull().references(()=>courses.id,{onDelete:"cascade"}),
 title:text("title").notNull(),status:text("status").notNull().default("draft"),durationMin:integer("duration_min").notNull(),totalMarks:integer("total_marks").notNull(),instructions:text("instructions").notNull(),
 questions:jsonb("questions").notNull(),draftAnswers:jsonb("draft_answers").notNull().default({}),gradedAnswers:jsonb("graded_answers").notNull().default({}),
 practiceExamId:uuid("practice_exam_id").references(()=>practiceExams.id,{onDelete:"set null"}),createdAt:createdAt(),submittedAt:timestamp("submitted_at",{withTimezone:true}),
});
