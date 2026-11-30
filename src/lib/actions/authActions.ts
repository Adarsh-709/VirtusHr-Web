"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { isAuthorizedAdminUser } from "@/lib/supabase/adminAuth";
import { createClient } from "@/lib/supabase/server";

const LOGIN_IP_RATE_LIMIT = { limit: 15, windowMs: 15 * 60 * 1000 };
const LOGIN_EMAIL_RATE_LIMIT = { limit: 5, windowMs: 15 * 60 * 1000 };

export type AuthActionState = {
  error?: string;
} | null;

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const clientIp = await getClientIp();
  const ipRate = checkRateLimit(
    `admin-login-ip:${clientIp}`,
    LOGIN_IP_RATE_LIMIT
  );
  if (!ipRate.allowed) {
    return {
      error: `Too many login attempts. Please wait ${Math.max(1, Math.ceil(ipRate.retryAfterSeconds / 60))} minute(s) and try again.`,
    };
  }

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Please enter both email and password." };
  }

  const normalizedEmail = email.toLowerCase();
  const emailRate = checkRateLimit(
    `admin-login-email:${normalizedEmail}`,
    LOGIN_EMAIL_RATE_LIMIT
  );
  if (!emailRate.allowed) {
    return {
      error: `Too many login attempts for this account. Please wait ${Math.max(1, Math.ceil(emailRate.retryAfterSeconds / 60))} minute(s) and try again.`,
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: "Invalid email or password. Please try again." };
  }

  if (!isAuthorizedAdminUser(data.user)) {
    await supabase.auth.signOut();
    return {
      error: "This account is not authorized to access the admin portal.",
    };
  }

  revalidatePath("/admin", "layout");
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/admin", "layout");
  redirect("/admin/login");
}
