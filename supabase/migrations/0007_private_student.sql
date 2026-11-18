-- Private, one-student Notia uses its own signed session, with no email account required.
-- Preserve all existing profiles and academic rows; allow a profile without a Supabase Auth identity.
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_auth_user_fk;
CREATE TABLE private_student (
 singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
 profile_id uuid NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE RESTRICT
);
ALTER TABLE private_student ENABLE ROW LEVEL SECURITY;
-- Only the server's database connection can read or choose this profile.
