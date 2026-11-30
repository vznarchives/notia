CREATE TABLE exam_papers (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
 course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
 title text NOT NULL,
 status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','graded')),
 duration_min integer NOT NULL CHECK (duration_min > 0),
 total_marks integer NOT NULL CHECK (total_marks > 0),
 instructions text NOT NULL,
 questions jsonb NOT NULL,
 draft_answers jsonb NOT NULL DEFAULT '{}',
 graded_answers jsonb NOT NULL DEFAULT '{}',
 practice_exam_id uuid REFERENCES practice_exams(id) ON DELETE SET NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 submitted_at timestamptz
);
CREATE INDEX exam_papers_owner_created ON exam_papers(user_id,created_at DESC);
ALTER TABLE exam_papers ENABLE ROW LEVEL SECURITY;
CREATE POLICY exam_papers_owner ON exam_papers FOR ALL TO authenticated
 USING (user_id=auth.uid())
 WITH CHECK (user_id=auth.uid() AND EXISTS (SELECT 1 FROM courses c WHERE c.id=course_id AND c.user_id=auth.uid()));
