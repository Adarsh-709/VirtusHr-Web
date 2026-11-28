"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAuthorizedAdminUser } from "@/lib/supabase/adminAuth";
import { createClient } from "@/lib/supabase/server";

export type AuthActionState = {
  error?: string;
} | null;

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "").trim();

  if (!email || !password) {
    return { error: "Please enter both email and password." };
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
