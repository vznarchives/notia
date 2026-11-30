-- Completion marks are separate from academic results. Closed is computed from the deadline.
CREATE TABLE assessment_completion (
 assessment_id uuid PRIMARY KEY REFERENCES assessments(id) ON DELETE CASCADE,
 user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
 status text NOT NULL CONSTRAINT assessment_completion_status_ck CHECK (status IN ('done','missed')),
 updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE assessment_completion ENABLE ROW LEVEL SECURITY;
CREATE POLICY assessment_completion_owner ON assessment_completion FOR ALL TO authenticated
 USING (user_id = auth.uid())
 WITH CHECK (user_id = auth.uid() AND EXISTS (SELECT 1 FROM assessments a WHERE a.id = assessment_id AND a.user_id = auth.uid()));
