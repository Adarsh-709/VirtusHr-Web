-- Candidate registration schema, private storage bucket, and RLS policies.
-- Idempotent migration: safe to re-run against an existing Supabase project.

CREATE TABLE IF NOT EXISTS public.candidates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  current_city_state text NOT NULL,
  nationality text NOT NULL,
  highest_qualification text NOT NULL,
  total_experience text NOT NULL,
  current_job_title text NOT NULL,
  industry text NOT NULL,
  key_skills text[] NOT NULL DEFAULT '{}'::text[],
  preferred_industry text NOT NULL,
  availability text NOT NULL,
  resume_file_name text,
  resume_url text,
  consent_confirmed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

ALTER TABLE public.candidates
  ADD COLUMN IF NOT EXISTS resume_file_name text,
  ADD COLUMN IF NOT EXISTS resume_url text,
  ADD COLUMN IF NOT EXISTS consent_confirmed boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT timezone('utc', now());

-- Deduplicate any existing rows that share lower(trim(email)), keeping the newest row.
WITH ranked AS (
  SELECT
    id,
    ROW_NUMBER() OVER (
      PARTITION BY lower(trim(email))
      ORDER BY updated_at DESC NULLS LAST, created_at DESC NULLS LAST, id DESC
    ) AS rn
  FROM public.candidates
  WHERE email IS NOT NULL
)
DELETE FROM public.candidates AS c
USING ranked
WHERE c.id = ranked.id
  AND ranked.rn > 1;

-- Normalize all remaining emails to lowercase trimmed form before enforcing lower(email) uniqueness.
UPDATE public.candidates
SET email = lower(trim(email))
WHERE email <> lower(trim(email));

-- Enforce case-insensitive email uniqueness for deduplicated candidate profiles,
-- plus a btree index on normalized `email` for exact-equality lookups.
CREATE UNIQUE INDEX IF NOT EXISTS candidates_email_lower_uidx
  ON public.candidates (lower(email));

CREATE INDEX IF NOT EXISTS candidates_email_idx
  ON public.candidates (email);

-- Ensure resume_url stores only verified private storage object paths, never external/javascript URLs.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'candidates_resume_path_format_chk'
      AND conrelid = 'public.candidates'::regclass
  ) THEN
    ALTER TABLE public.candidates
      ADD CONSTRAINT candidates_resume_path_format_chk
      CHECK (
        resume_url IS NULL
        OR resume_url ~ '^resumes/[0-9]+-[0-9a-fA-F-]+-[a-zA-Z0-9._-]+$'
      ) NOT VALID;
  END IF;
END
$$;

CREATE OR REPLACE FUNCTION public.set_candidates_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.email := lower(trim(NEW.email));
  IF TG_OP = 'UPDATE' THEN
    NEW.updated_at := timezone('utc', now());
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_candidates_set_updated_at ON public.candidates;
CREATE TRIGGER trg_candidates_set_updated_at
  BEFORE INSERT OR UPDATE ON public.candidates
  FOR EACH ROW
  EXECUTE FUNCTION public.set_candidates_updated_at();

-- Lock down public.candidates: all writes go through validated server actions using service_role.
ALTER TABLE public.candidates ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.candidates FROM anon, authenticated;
GRANT ALL ON TABLE public.candidates TO service_role;

DROP POLICY IF EXISTS "Allow anonymous candidate inserts" ON public.candidates;
DROP POLICY IF EXISTS "candidates_service_role_all" ON public.candidates;
CREATE POLICY "candidates_service_role_all"
  ON public.candidates
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Provision private `documents` bucket (5 MB limit, PDF/DOC/DOCX MIME whitelist).
INSERT INTO storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
VALUES (
  'documents',
  'documents',
  false,
  5242880,
  ARRAY[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
ON CONFLICT (id) DO UPDATE
SET
  name = EXCLUDED.name,
  public = false,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Strict Storage RLS on `storage.objects` for `documents`:
-- Direct anon/authenticated reads, uploads, updates, and deletes are blocked.
-- Client uploads only succeed with server-minted signed upload tokens (`uploadToSignedUrl`).
DROP POLICY IF EXISTS "Allow public uploads to documents" ON storage.objects;
DROP POLICY IF EXISTS "Allow public reads from documents" ON storage.objects;
DROP POLICY IF EXISTS "documents_block_anon_and_auth" ON storage.objects;
CREATE POLICY "documents_block_anon_and_auth"
  ON storage.objects
  AS RESTRICTIVE
  FOR ALL
  TO anon, authenticated
  USING (bucket_id <> 'documents')
  WITH CHECK (bucket_id <> 'documents');

DROP POLICY IF EXISTS "documents_service_role_all" ON storage.objects;
CREATE POLICY "documents_service_role_all"
  ON storage.objects
  FOR ALL
  TO service_role
  USING (
    bucket_id = 'documents'
    AND name LIKE 'resumes/%'
  )
  WITH CHECK (
    bucket_id = 'documents'
    AND name ~ '^resumes/[0-9]+-[0-9a-fA-F-]+-[a-zA-Z0-9._-]+$'
    AND lower(name) ~ '\.(pdf|doc|docx)$'
  );
