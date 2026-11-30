import type { User } from "@supabase/supabase-js";

export type AdminRole = "super_admin" | "admin";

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
 * Checks whether the authenticated Supabase user holds the `super_admin` role
 * in server-controlled `app_metadata`.
 */
export function isSuperAdminUser(
  user:
    | Pick<User, "email" | "app_metadata" | "email_confirmed_at">
    | null
    | undefined
): boolean {
  return user?.app_metadata?.role === "super_admin";
}

/**
 * Resolves the effective portal role for an authorized admin user.
 */
export function resolveAdminRole(
  user:
    | Pick<User, "email" | "app_metadata" | "email_confirmed_at">
    | null
    | undefined
): AdminRole {
  return isSuperAdminUser(user) ? "super_admin" : "admin";
}

/**
 * Pure Edge- and server-safe admin check.
 * Fails closed unless the authenticated Supabase user either holds
 * `app_metadata.role === 'super_admin' | 'admin'` or has a confirmed email in `ADMIN_ALLOWED_EMAILS`.
 */
export function isAuthorizedAdminUser(
  user:
    | Pick<User, "email" | "app_metadata" | "email_confirmed_at">
    | null
    | undefined
): boolean {
  if (!user) return false;

  const role = user.app_metadata?.role;
  if (role === "super_admin" || role === "admin") {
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
