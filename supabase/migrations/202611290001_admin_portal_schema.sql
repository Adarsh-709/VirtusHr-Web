-- Admin portal schema extensions for `public.candidates` and full provisioning
-- of `public.recruiter_requests` with strict service_role RLS.
-- Idempotent migration: safe to re-run against an existing Supabase project.

-- 1. Extend `public.candidates` with admin workflow & file metadata columns.
ALTER TABLE public.candidates
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'New',
  ADD COLUMN IF NOT EXISTS admin_notes text DEFAULT '',
  ADD COLUMN IF NOT EXISTS resume_file_size bigint;

CREATE INDEX IF NOT EXISTS candidates_status_idx
  ON public.candidates (status);

CREATE INDEX IF NOT EXISTS candidates_created_at_idx
  ON public.candidates (created_at DESC);

-- 2. Provision `public.recruiter_requests` matching `portalActions.ts` & `src/types/admin.ts`.
CREATE TABLE IF NOT EXISTS public.recruiter_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name text NOT NULL,
  contact_person text NOT NULL,
  business_email text NOT NULL,
  phone text NOT NULL,
  website_url text,
  job_title text NOT NULL,
  industry text NOT NULL,
  openings_count text NOT NULL DEFAULT '1',
  work_mode text NOT NULL DEFAULT 'On-site',
  location text NOT NULL,
  experience_range text NOT NULL,
  budget_range text,
  mandatory_skills text[] NOT NULL DEFAULT '{}'::text[],
  education_qualification text NOT NULL,
  job_description text NOT NULL,
  jd_file_name text,
  jd_file_url text,
  hiring_timeline text NOT NULL,
  consent_confirmed boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'New',
  admin_notes text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

ALTER TABLE public.recruiter_requests
  ADD COLUMN IF NOT EXISTS website_url text,
  ADD COLUMN IF NOT EXISTS openings_count text NOT NULL DEFAULT '1',
  ADD COLUMN IF NOT EXISTS work_mode text NOT NULL DEFAULT 'On-site',
  ADD COLUMN IF NOT EXISTS budget_range text,
  ADD COLUMN IF NOT EXISTS mandatory_skills text[] NOT NULL DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS jd_file_name text,
  ADD COLUMN IF NOT EXISTS jd_file_url text,
  ADD COLUMN IF NOT EXISTS consent_confirmed boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'New',
  ADD COLUMN IF NOT EXISTS admin_notes text DEFAULT '',
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT timezone('utc', now());

CREATE INDEX IF NOT EXISTS recruiter_requests_status_idx
  ON public.recruiter_requests (status);

CREATE INDEX IF NOT EXISTS recruiter_requests_created_at_idx
  ON public.recruiter_requests (created_at DESC);

CREATE OR REPLACE FUNCTION public.set_recruiter_requests_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    NEW.updated_at := timezone('utc', now());
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_recruiter_requests_set_updated_at ON public.recruiter_requests;
CREATE TRIGGER trg_recruiter_requests_set_updated_at
  BEFORE UPDATE ON public.recruiter_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.set_recruiter_requests_updated_at();

-- Lock down `public.recruiter_requests`: all reads/writes run through authorized
-- admin server actions using the server-only `service_role` client.
ALTER TABLE public.recruiter_requests ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.recruiter_requests FROM anon, authenticated;
GRANT ALL ON TABLE public.recruiter_requests TO service_role;

DROP POLICY IF EXISTS "recruiter_requests_service_role_all" ON public.recruiter_requests;
CREATE POLICY "recruiter_requests_service_role_all"
  ON public.recruiter_requests
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Ensure `service_role` can also sign/manage JD documents stored under `documents/jds/...`.
DROP POLICY IF EXISTS "documents_jds_service_role_all" ON storage.objects;
CREATE POLICY "documents_jds_service_role_all"
  ON storage.objects
  FOR ALL
  TO service_role
  USING (
    bucket_id = 'documents'
    AND name LIKE 'jds/%'
  )
  WITH CHECK (
    bucket_id = 'documents'
    AND name ~ '^jds/(?:[a-zA-Z0-9_-]+/)*[a-zA-Z0-9._-]+$'
    AND lower(name) ~ '\.(pdf|doc|docx)$'
  );
