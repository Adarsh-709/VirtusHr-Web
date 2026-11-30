import type { User } from "@supabase/supabase-js";
import {
  isAuthorizedAdminUser,
  isSuperAdminUser,
  resolveAdminRole,
  type AdminRole,
} from "@/lib/supabase/adminAllowlist";
import { createClient } from "@/lib/supabase/server";

export {
  isAuthorizedAdminUser,
  isSuperAdminUser,
  resolveAdminRole,
  type AdminRole,
};

/**
 * Verifies the logged-in user via `supabase.auth.getUser()` and checks admin
 * authorization (`app_metadata.role === 'admin'` or `ADMIN_ALLOWED_EMAILS`).
 * Fails closed and returns `null` if unauthenticated or unauthorized.
 */
export async function requireAdminUser(): Promise<User | null> {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !isAuthorizedAdminUser(user)) {
    return null;
  }

  return user;
}
