"use server";

import { revalidatePath } from "next/cache";
import type { User } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  isSuperAdminUser,
  requireAdminUser,
  resolveAdminRole,
} from "@/lib/supabase/adminAuth";
import type { PortalMutationResult, TeamMember } from "@/types/admin";

const EMAIL_RE = /^[^\s@*%\\]+@[^\s@*%\\]+\.[^\s@*%\\]+$/;
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function mapUserToTeamMember(user: User): TeamMember {
  const isActive = Boolean(user.email_confirmed_at || user.last_sign_in_at);
  return {
    id: user.id,
    email: user.email ?? "unknown@virtushrsolutions.com",
    role: resolveAdminRole(user),
    status: isActive ? "Active" : "Invited",
    createdAt: user.created_at,
    lastSignInAt: user.last_sign_in_at ?? null,
  };
}

function getSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000")
  );
}

async function assertSuperAdmin(): Promise<User> {
  const adminUser = await requireAdminUser();
  if (!adminUser || !isSuperAdminUser(adminUser)) {
    throw new Error("Unauthorized: Super Admin access required.");
  }
  return adminUser;
}

export async function fetchTeamMembersAction(): Promise<TeamMember[]> {
  const adminUser = await requireAdminUser();
  if (!adminUser) {
    throw new Error("Unauthorized");
  }
  const adminSupabase = createAdminClient();
  const allUsers: User[] = [];

  let page = 1;
  const perPage = 100;

  for (;;) {
    const { data, error } = await adminSupabase.auth.admin.listUsers({
      page,
      perPage,
    });

    if (error) {
      console.error("[fetchTeamMembersAction] Failed to list users:", error.message);
      throw new Error("Unable to load team members.");
    }

    const users = data?.users ?? [];
    allUsers.push(...users);
    if (users.length < perPage) break;
    page += 1;
  }

  return allUsers
    .map(mapUserToTeamMember)
    .sort((a, b) => {
      if (a.role !== b.role) {
        return a.role === "super_admin" ? -1 : 1;
      }
      return (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0);
    });
}

export type InviteTeamMemberResult =
  | { success: true; member: TeamMember }
  | { success: false; error: string };

export async function inviteTeamMemberAction(
  email: string
): Promise<InviteTeamMemberResult> {
  await assertSuperAdmin();

  const normalizedEmail = String(email ?? "").trim().toLowerCase();
  if (!EMAIL_RE.test(normalizedEmail) || normalizedEmail.length > 254) {
    return {
      success: false,
      error: "Please enter a valid work email address.",
    };
  }

  const siteUrl = getSiteUrl();

  const adminSupabase = createAdminClient();
  const { data: inviteData, error: inviteError } =
    await adminSupabase.auth.admin.inviteUserByEmail(normalizedEmail, {
      data: { role: "admin" },
      redirectTo: `${siteUrl}/admin/set-password`,
    });

  if (inviteError || !inviteData?.user) {
    console.error(
      "[inviteTeamMemberAction] Invite failed:",
      inviteError?.message ?? "No user returned"
    );
    const message = inviteError?.message ?? "";
    if (/already.*registered|already.*exists/i.test(message)) {
      return {
        success: false,
        error: "An account with this email already exists in the team.",
      };
    }
    return {
      success: false,
      error: "Unable to send invitation right now. Please try again.",
    };
  }

  // Ensure server-controlled app_metadata.role is set to "admin" for RBAC authorization.
  const { data: updatedData, error: updateError } =
    await adminSupabase.auth.admin.updateUserById(inviteData.user.id, {
      app_metadata: {
        ...inviteData.user.app_metadata,
        role: "admin",
      },
    });

  if (updateError) {
    console.error(
      "[inviteTeamMemberAction] Failed to assign app_metadata.role:",
      updateError.message
    );
  }

  revalidatePath("/admin/team");
  return {
    success: true,
    member: mapUserToTeamMember(updatedData?.user ?? inviteData.user),
  };
}

export async function removeTeamMemberAction(
  userId: string
): Promise<PortalMutationResult> {
  const currentSuperAdmin = await assertSuperAdmin();

  const trimmedId = String(userId ?? "").trim();
  if (!UUID_RE.test(trimmedId)) {
    return { success: false, error: "Invalid team member identifier." };
  }

  if (trimmedId === currentSuperAdmin.id) {
    return {
      success: false,
      error: "You cannot revoke your own Super Admin access.",
    };
  }

  const adminSupabase = createAdminClient();
  const { data: targetData, error: lookupError } =
    await adminSupabase.auth.admin.getUserById(trimmedId);

  if (lookupError || !targetData?.user) {
    return { success: false, error: "Team member not found." };
  }

  if (isSuperAdminUser(targetData.user)) {
    return {
      success: false,
      error: "Super Admin accounts cannot be revoked from this panel.",
    };
  }

  const { error: deleteError } =
    await adminSupabase.auth.admin.deleteUser(trimmedId);

  if (deleteError) {
    console.error(
      "[removeTeamMemberAction] Failed to delete user:",
      deleteError.message
    );
    return {
      success: false,
      error: "Could not revoke access. Please try again.",
    };
  }

  revalidatePath("/admin/team");
  return { success: true };
}

export async function sendPasswordResetAction(
  email: string
): Promise<{ success: true }> {
  await assertSuperAdmin();

  const cleanEmail = String(email ?? "").trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes("@") || !EMAIL_RE.test(cleanEmail)) {
    throw new Error("Please provide a valid email address.");
  }

  const adminSupabase = createAdminClient();
  const { error } = await adminSupabase.auth.resetPasswordForEmail(cleanEmail, {
    redirectTo: `${getSiteUrl()}/admin/set-password`,
  });

  if (error) {
    console.error("[sendPasswordResetAction] Reset email failed:", error.message);
    throw new Error(error.message);
  }

  return { success: true };
}
