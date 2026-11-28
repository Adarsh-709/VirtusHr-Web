# Virtus HR Solutions

Web application for **Virtus HR Solutions**, built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Lenis** smooth scrolling, and **Supabase**.

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env.local` from [`.env.example`](.env.example) and fill in your Supabase credentials:

```bash
cp .env.example .env.local
```

3. Apply the Supabase database and storage migration (see [Supabase Setup](#supabase-setup) below).

4. Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

| Variable | Visibility | Required | Purpose |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public (`NEXT_PUBLIC_`) | Yes | Supabase project URL (`https://<project-ref>.supabase.co`). |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public (`NEXT_PUBLIC_`) | Yes* | Supabase publishable key used by browser/SSR clients (`NEXT_PUBLIC_SUPABASE_ANON_KEY` is also supported as a fallback). |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-only** | Yes | Service-role key used by `createAdminClient()` and HMAC-SHA256 signing of signed resume upload paths. Never expose to the browser. |
| `CONTACT_WEBHOOK_URL` | Server-only | Optional | Webhook endpoint for `/api/contact` form submissions. |
| `RESEND_API_KEY` | Server-only | Optional | Resend API key used by `/api/contact` when `CONTACT_WEBHOOK_URL` is unset. |
| `CONTACT_TO_EMAIL` | Server-only | Optional | Recipient override for Resend contact emails. |
| `CONTACT_FROM_EMAIL` | Server-only | Optional | Sender override for Resend contact emails. |

\* Provide either `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` or `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

## Supabase Setup

The candidate registration flow (`/candidate-registration`) requires the `public.candidates` table, a private `documents` storage bucket, and strict Row Level Security (RLS) policies defined in [`supabase/migrations/202611280001_candidate_registration.sql`](supabase/migrations/202611280001_candidate_registration.sql).

### Applying the Migration

**Option A — Supabase CLI:**

```bash
supabase link --project-ref <your-project-ref>
supabase db push
```

**Option B — Supabase Dashboard SQL Editor:**

Copy and execute the entire contents of [`supabase/migrations/202611280001_candidate_registration.sql`](supabase/migrations/202611280001_candidate_registration.sql) in **SQL Editor → New query**. The script is idempotent and safe to re-run.

### Database Schema (`public.candidates`)

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | Primary key (`gen_random_uuid()`). |
| `full_name` | `text` | Required. |
| `email` | `text` | Required; stored lowercase with unique index on `lower(email)`. |
| `phone` | `text` | Required. |
| `current_city_state` | `text` | Required. |
| `nationality` | `text` | Required. |
| `highest_qualification` | `text` | Required. |
| `total_experience` | `text` | Required. |
| `current_job_title` | `text` | Required. |
| `industry` | `text` | Required. |
| `key_skills` | `text[]` | Required non-empty skill list. |
| `preferred_industry` | `text` | Required. |
| `availability` | `text` | Required. |
| `resume_file_name` | `text` | Nullable original filename for recruiter display. |
| `resume_url` | `text` | Nullable **private storage object path** (`resumes/<timestamp>-<uuid>-<sanitized-filename>`), never a client-supplied external URL. |
| `consent_confirmed` | `boolean` | Required `true`. |
| `created_at` | `timestamptz` | UTC creation timestamp. |
| `updated_at` | `timestamptz` | Automatically updated on upsert via trigger. |

### Private Storage Bucket (`documents`) & Security Model

- **Private bucket (`public = false`)**: Candidate resumes are never world-readable. When building an admin portal, generate short-lived signed download URLs on the server via `adminSupabase.storage.from("documents").createSignedUrl(candidate.resume_url, 60)`.
- **Bucket limits**: `file_size_limit = 5242880` (5 MB) and `allowed_mime_types` restricted to `application/pdf`, `application/msword`, and `application/vnd.openxmlformats-officedocument.wordprocessingml.document`.
- **RLS policies**:
  - `public.candidates` enables RLS, revokes direct `anon` and `authenticated` privileges, and allows writes exclusively from validated Next.js Server Actions using `SUPABASE_SERVICE_ROLE_KEY`.
  - `storage.objects` enforces a `RESTRICTIVE` policy blocking direct `anon` and `authenticated` access to `bucket_id = 'documents'`. If you previously created ad-hoc permissive policies for `documents` in the Supabase Dashboard, remove them.
- **Upload & submission flow**:
  1. `createResumeUploadUrlAction` rate-limits per IP, validates extension/MIME/size, sanitizes the filename, mints a signed upload token via `createSignedUploadUrl`, and signs the object path with HMAC-SHA256.
  2. The browser uploads directly using `supabase.storage.from("documents").uploadToSignedUrl(path, token, file)`.
  3. `submitCandidateRegistrationAction` checks the honeypot field, rate-limits per IP, verifies the HMAC signature and stored file metadata (`info`), upserts on `lower(email)`, removes superseded/orphaned files on replacement or DB failure, and revalidates `/admin`.

## Verification

```bash
npx tsc --noEmit
npm run lint
npm run build
```
