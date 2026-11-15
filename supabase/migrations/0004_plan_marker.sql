-- The day today's plan was last generated. Generation happens once per day: marking a task done or
-- setting it aside never refills the freed time on the same day (it is planned again tomorrow).
ALTER TABLE "profiles" ADD COLUMN IF NOT EXISTS "plan_generated_on" date;
