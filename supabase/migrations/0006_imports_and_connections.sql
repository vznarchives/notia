CREATE TABLE course_imports (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
 draft jsonb NOT NULL, course_id uuid REFERENCES courses(id) ON DELETE SET NULL,
 created_at timestamptz NOT NULL DEFAULT now(), confirmed_at timestamptz
);
CREATE TABLE learning_events (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
 event_key text NOT NULL, course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
 payload jsonb NOT NULL, result jsonb, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX learning_events_user_key_uq ON learning_events(user_id,event_key);
CREATE TABLE connection_clients (
 id text PRIMARY KEY, name text NOT NULL, redirect_uris jsonb NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE connection_grants (
 hash text PRIMARY KEY, client_id text NOT NULL REFERENCES connection_clients(id),
 user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
 redirect_uri text NOT NULL, challenge text NOT NULL, resource text NOT NULL, expires_at timestamptz NOT NULL
);
CREATE TABLE connection_tokens (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
 client_id text NOT NULL REFERENCES connection_clients(id), access_hash text UNIQUE NOT NULL,
 refresh_hash text UNIQUE NOT NULL, resource text NOT NULL, expires_at timestamptz NOT NULL,
 refresh_expires_at timestamptz NOT NULL, revoked_at timestamptz, created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE course_imports ENABLE ROW LEVEL SECURITY;
CREATE POLICY imports_owner ON course_imports FOR ALL TO authenticated USING (user_id=auth.uid()) WITH CHECK (user_id=auth.uid());
ALTER TABLE learning_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY events_owner_read ON learning_events FOR SELECT TO authenticated USING (user_id=auth.uid());
ALTER TABLE connection_clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE connection_grants ENABLE ROW LEVEL SECURITY;
ALTER TABLE connection_tokens ENABLE ROW LEVEL SECURITY;
-- OAuth credentials are accessible only through the server, never the browser database API.
DO $$ BEGIN
 IF to_regclass('storage.buckets') IS NOT NULL THEN
  INSERT INTO storage.buckets(id,name,public,file_size_limit) VALUES ('course-materials','course-materials',false,16777216) ON CONFLICT(id) DO NOTHING;
  EXECUTE 'CREATE POLICY notia_materials_owner ON storage.objects FOR ALL TO authenticated USING (bucket_id = ''course-materials'' AND (storage.foldername(name))[1] = auth.uid()::text) WITH CHECK (bucket_id = ''course-materials'' AND (storage.foldername(name))[1] = auth.uid()::text)';
 END IF;
END $$;
CREATE TABLE connection_rate_limits (key text PRIMARY KEY, window_start timestamptz NOT NULL, hits integer NOT NULL);
ALTER TABLE connection_rate_limits ENABLE ROW LEVEL SECURITY;
