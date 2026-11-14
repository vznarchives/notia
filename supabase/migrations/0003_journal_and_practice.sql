-- Mistake journal fields (question, both answers, explanation, spaced review) and
-- practice exams, kept in their own table so they can never feed the official grade calculator.
ALTER TABLE "mistake_records" ADD COLUMN IF NOT EXISTS "question" text;
--> statement-breakpoint
ALTER TABLE "mistake_records" ADD COLUMN IF NOT EXISTS "student_answer" text;
--> statement-breakpoint
ALTER TABLE "mistake_records" ADD COLUMN IF NOT EXISTS "correct_answer" text;
--> statement-breakpoint
ALTER TABLE "mistake_records" ADD COLUMN IF NOT EXISTS "explanation" text;
--> statement-breakpoint
ALTER TABLE "mistake_records" ADD COLUMN IF NOT EXISTS "review_step" smallint NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE "mistake_records" ADD COLUMN IF NOT EXISTS "next_review_on" date;
--> statement-breakpoint
ALTER TABLE "mistake_records" ADD COLUMN IF NOT EXISTS "last_reviewed_at" timestamp with time zone;
--> statement-breakpoint
ALTER TABLE "mistake_records" ADD COLUMN IF NOT EXISTS "resolved_at" timestamp with time zone;
--> statement-breakpoint
ALTER TABLE "mistake_records" ADD COLUMN IF NOT EXISTS "resolved_by_attempt_id" uuid REFERENCES "question_attempts"("id") ON DELETE SET NULL;
--> statement-breakpoint
UPDATE "mistake_records" SET "next_review_on" = ("created_at" AT TIME ZONE 'America/Montreal')::date + 1 WHERE "next_review_on" IS NULL AND NOT "resolved";
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "practice_exams" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "profiles"("id") ON DELETE CASCADE,
  "course_id" uuid NOT NULL REFERENCES "courses"("id") ON DELETE CASCADE,
  "name" text NOT NULL,
  "taken_on" date NOT NULL,
  "total_marks" numeric NOT NULL,
  "marks" numeric NOT NULL,
  "difficulty" smallint NOT NULL DEFAULT 2,
  "duration_min" integer,
  "topic_ids" uuid[] NOT NULL DEFAULT '{}',
  "notes" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "practice_exams_marks_ck" CHECK ("total_marks" > 0 AND "marks" >= 0 AND "marks" <= "total_marks"),
  CONSTRAINT "practice_exams_difficulty_ck" CHECK ("difficulty" BETWEEN 1 AND 3)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "practice_exams_course_idx" ON "practice_exams" ("course_id");
--> statement-breakpoint
ALTER TABLE "practice_exams" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY "practice_exams_owner" ON "practice_exams" FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
--> statement-breakpoint
-- Courses can be archived (hidden from planning, kept with all their records) instead of deleted.
ALTER TABLE "courses" ADD COLUMN IF NOT EXISTS "archived_at" timestamp with time zone;
--> statement-breakpoint
ALTER TABLE "courses" ADD COLUMN IF NOT EXISTS "semester" text;
