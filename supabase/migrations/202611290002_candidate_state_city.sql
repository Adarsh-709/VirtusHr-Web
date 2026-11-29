-- Non-breaking candidate location split: add `current_city` and `current_state`
-- alongside existing `current_city_state` so current registrations continue working.
-- Idempotent migration: safe to re-run against an existing Supabase project.

ALTER TABLE public.candidates
  ADD COLUMN IF NOT EXISTS current_city text,
  ADD COLUMN IF NOT EXISTS current_state text;

CREATE INDEX IF NOT EXISTS candidates_current_state_idx
  ON public.candidates (current_state);
