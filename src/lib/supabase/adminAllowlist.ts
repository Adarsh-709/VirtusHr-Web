import type { User } from "@supabase/supabase-js";

function parseAllowedAdminEmails(raw: string | undefined): Set<string> {
  if (!raw) return new Set();
  return new Set(
    raw
      .split(",")
      .map((entry) => entry.trim().toLowerCase())
      .filter(Boolean)
  );
}

/**
 * Pure Edge- and server-safe admin check.
 * Fails closed unless the authenticated Supabase user either holds
 * `app_metadata.role === 'admin'` or has a confirmed email in `ADMIN_ALLOWED_EMAILS`.
 */
export function isAuthorizedAdminUser(
  user:
    | Pick<User, "email" | "app_metadata" | "email_confirmed_at">
    | null
    | undefined
): boolean {
  if (!user) return false;

  if (user.app_metadata?.role === "admin") {
    return true;
  }

  if (!Boolean(user.email_confirmed_at)) {
    return false;
  }

  const email = user.email?.trim().toLowerCase();
  if (!email) return false;

  const allowedEmails = parseAllowedAdminEmails(
    process.env.ADMIN_ALLOWED_EMAILS
  );
  return allowedEmails.has(email);
}
