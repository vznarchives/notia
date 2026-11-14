-- NOTIA: dual-mode display preferences, plant-care resources, quick notes.
ALTER TABLE "profiles" ADD COLUMN IF NOT EXISTS "ui_prefs" jsonb DEFAULT '{}'::jsonb NOT NULL;
--> statement-breakpoint
CREATE TABLE "care_resource_transactions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL REFERENCES "profiles"("id") ON DELETE CASCADE,
	"resource" text NOT NULL,
	"amount" integer NOT NULL,
	"rule" text NOT NULL,
	"reason" text NOT NULL,
	"source_type" text NOT NULL,
	"source_id" uuid,
	"idempotency_key" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "care_tx_resource_ck" CHECK ("resource" in ('water','light','nutrients'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX "care_tx_idem_uq" ON "care_resource_transactions" ("user_id","idempotency_key");
--> statement-breakpoint
CREATE TABLE "quick_notes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL REFERENCES "profiles"("id") ON DELETE CASCADE,
	"body" text DEFAULT '' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "care_resource_transactions" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY "care_read" ON "care_resource_transactions" FOR SELECT TO authenticated USING (user_id = auth.uid());
--> statement-breakpoint
ALTER TABLE "quick_notes" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY "quick_notes_owner" ON "quick_notes" FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
--> statement-breakpoint
CREATE TRIGGER care_append_only BEFORE UPDATE OR DELETE ON "care_resource_transactions"
  FOR EACH ROW WHEN (pg_trigger_depth() = 0) EXECUTE FUNCTION public.ledger_append_only();
--> statement-breakpoint
-- A resource balance can never go negative (care must be earned first).
CREATE OR REPLACE FUNCTION public.care_balance_non_negative() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE bal integer;
BEGIN
  SELECT coalesce(sum(amount), 0) INTO bal FROM public.care_resource_transactions
   WHERE user_id = NEW.user_id AND resource = NEW.resource;
  IF bal < 0 THEN
    RAISE EXCEPTION 'Not enough % — earn it through study first', NEW.resource USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
CREATE CONSTRAINT TRIGGER care_non_negative AFTER INSERT ON "care_resource_transactions"
  FOR EACH ROW EXECUTE FUNCTION public.care_balance_non_negative();
