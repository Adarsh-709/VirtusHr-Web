"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Check,
  KeyRound,
  Loader2,
  Mail,
  ShieldCheck,
  Trash2,
  UserPlus,
  UsersRound,
  X,
} from "lucide-react";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import { formatAdminDate, getInitials } from "@/components/admin/adminStyles";
import {
  inviteTeamMemberAction,
  removeTeamMemberAction,
  sendPasswordResetAction,
} from "@/lib/actions/teamActions";
import type { TeamMember } from "@/types/admin";

interface TeamManagementClientProps {
  initialMembers: TeamMember[];
  currentUserId: string;
  isSuperAdmin: boolean;
}

export default function TeamManagementClient({
  initialMembers,
  currentUserId,
  isSuperAdmin,
}: TeamManagementClientProps) {
  const [members, setMembers] = useState<TeamMember[]>(initialMembers);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviting, setInviting] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);

  const [memberPendingRevoke, setMemberPendingRevoke] =
    useState<TeamMember | null>(null);
  const [revoking, setRevoking] = useState(false);
  const [revokeError, setRevokeError] = useState<string | null>(null);

  const [resettingUserId, setResettingUserId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    setMembers(initialMembers);
  }, [initialMembers]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    if (!inviteOpen && !memberPendingRevoke) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (inviteOpen && !inviting) {
        setInviteOpen(false);
      }
      if (memberPendingRevoke && !revoking) {
        setMemberPendingRevoke(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [inviteOpen, inviting, memberPendingRevoke, revoking]);

  const stats = useMemo(
    () => [
      { label: "Total Team", value: members.length },
      {
        label: "Active Members",
        value: members.filter((m) => m.status === "Active").length,
      },
      {
        label: "Pending Invites",
        value: members.filter((m) => m.status === "Invited").length,
      },
    ],
    [members]
  );

  const handleOpenInvite = () => {
    setInviteEmail("");
    setInviteError(null);
    setInviteOpen(true);
  };

  const handleInviteSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (inviting) return;

    const trimmed = inviteEmail.trim().toLowerCase();
    if (!trimmed) {
      setInviteError("Please enter a valid work email address.");
      return;
    }

    setInviting(true);
    setInviteError(null);

    try {
      const result = await inviteTeamMemberAction(trimmed);
      if (!result.success) {
        setInviteError(result.error);
        return;
      }

      setMembers((prev) => [
        result.member,
        ...prev.filter((m) => m.id !== result.member.id),
      ]);
      setInviteOpen(false);
      setInviteEmail("");
      setToastMessage(`Invitation sent to ${result.member.email}`);
    } catch {
      setInviteError("Unable to send invitation right now. Please try again.");
    } finally {
      setInviting(false);
    }
  };

  const handleConfirmRevoke = async () => {
    if (!memberPendingRevoke || revoking) return;
    setRevoking(true);
    setRevokeError(null);

    try {
      const result = await removeTeamMemberAction(memberPendingRevoke.id);
      if (!result.success) {
        setRevokeError(result.error ?? "Could not revoke access.");
        return;
      }

      const revokedEmail = memberPendingRevoke.email;
      setMembers((prev) => prev.filter((m) => m.id !== memberPendingRevoke.id));
      setMemberPendingRevoke(null);
      setToastMessage(`Access revoked for ${revokedEmail}`);
    } catch {
      setRevokeError("Could not revoke access. Please try again.");
    } finally {
      setRevoking(false);
    }
  };

  const handleSendResetLink = async (member: TeamMember) => {
    if (resettingUserId || member.status !== "Active") return;
    setActionError(null);
    setResettingUserId(member.id);

    try {
      await sendPasswordResetAction(member.email);
      setToastMessage(`Password reset link sent to ${member.email}`);
    } catch (err) {
      setActionError(
        err instanceof Error && err.message
          ? err.message
          : "Unable to send password reset link right now."
      );
    } finally {
      setResettingUserId(null);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Team Management"
        sectionLabel="Team"
        stats={stats}
      />

      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-[15px] font-semibold text-zinc-950 dark:text-white">
            HR Portal Staff &amp; Access
          </h2>
          <p className="text-[12.5px] text-zinc-500 dark:text-zinc-400 mt-0.5">
            {isSuperAdmin
              ? "Invite recruiters by email or revoke portal access. Standard admins cannot delete candidate or requisition records."
              : "View VirtusHR Admin Portal team members and their assigned roles."}
          </p>
        </div>

        {isSuperAdmin ? (
          <button
            type="button"
            onClick={handleOpenInvite}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#4B4AEF] hover:bg-[#3F3EE0] text-white text-[13px] font-semibold px-4 py-2.5 shadow-sm transition-colors shrink-0 cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Invite Member</span>
          </button>
        ) : (
          <span className="inline-flex items-center rounded-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 px-3 py-1 text-[12px] font-medium text-zinc-600 dark:text-zinc-300 shrink-0">
            Directory View (Read-Only)
          </span>
        )}
      </div>

      {actionError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl bg-red-50 dark:bg-rose-500/10 border border-red-200 dark:border-rose-500/30 px-4 py-3 text-[12.5px] text-red-700 dark:text-rose-300"
        >
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{actionError}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionError(null)}
            aria-label="Dismiss error"
            className="p-1 rounded-lg hover:bg-red-100 dark:hover:bg-rose-500/20 transition-colors shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Team Members Table */}
      <section className="rounded-xl border border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-[#141417] overflow-hidden">
        {members.length === 0 ? (
          <div className="py-16 px-6 text-center">
            <UsersRound className="w-8 h-8 mx-auto text-zinc-400 dark:text-zinc-500" />
            <p className="mt-3 text-[14px] font-semibold text-zinc-900 dark:text-zinc-100">
              No team members found
            </p>
            <p className="mt-1 text-[12.5px] text-zinc-500 dark:text-zinc-400">
              Invite your first HR recruiter to grant access to the portal.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/50 text-[11px] font-semibold uppercase tracking-[0.06em] text-zinc-500 dark:text-zinc-400">
                    <th className="py-3 px-5">Member</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Added</th>
                    <th className="py-3 px-4">Last Sign In</th>
                    {isSuperAdmin && (
                      <th className="py-3 px-5 text-right">Actions</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200/80 dark:divide-zinc-800/80 text-[13px]">
                  {members.map((member) => {
                    const isSelf = member.id === currentUserId;
                    const isSuper = member.role === "super_admin";

                    return (
                      <tr
                        key={member.id}
                        className="hover:bg-zinc-50/80 dark:hover:bg-white/[0.02] transition-colors"
                      >
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-8 h-8 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-[#4B4AEF] dark:text-indigo-300 text-[11.5px] font-semibold flex items-center justify-center shrink-0">
                              {getInitials(member.email.split("@")[0] ?? "HR")}
                            </span>
                            <div className="min-w-0">
                              <p className="font-medium text-zinc-950 dark:text-zinc-100 truncate">
                                {member.email}
                                {isSelf && (
                                  <span className="ml-2 text-[11px] font-semibold text-zinc-400 dark:text-zinc-500">
                                    (You)
                                  </span>
                                )}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          {isSuper ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3F4FF] dark:bg-indigo-500/15 text-[#4B4AEF] dark:text-indigo-300 px-2.5 py-0.5 text-[11.5px] font-semibold">
                              <ShieldCheck className="w-3.5 h-3.5" />
                              Super Admin
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 px-2.5 py-0.5 text-[11.5px] font-medium">
                              Admin
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          {member.status === "Active" ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECF9F2] dark:bg-emerald-500/15 text-[#1F7A4D] dark:text-emerald-300 px-2.5 py-0.5 text-[11.5px] font-semibold">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#2EA66B] dark:bg-emerald-400" />
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF8EB] dark:bg-amber-500/15 text-[#B4690E] dark:text-amber-300 px-2.5 py-0.5 text-[11.5px] font-semibold">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#D99B26] dark:bg-amber-400" />
                              Invited
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-zinc-600 dark:text-zinc-400 tabular-nums">
                          {formatAdminDate(member.createdAt)}
                        </td>
                        <td className="py-3.5 px-4 text-zinc-600 dark:text-zinc-400 tabular-nums">
                          {member.lastSignInAt
                            ? formatAdminDate(member.lastSignInAt)
                            : "Never"}
                        </td>
                        {isSuperAdmin && (
                          <td className="py-3.5 px-5 text-right">
                            <div className="inline-flex items-center justify-end gap-2">
                              <button
                                type="button"
                                disabled={
                                  member.status !== "Active" ||
                                  resettingUserId !== null
                                }
                                title={
                                  member.status !== "Active"
                                    ? "Available after the member accepts their invitation"
                                    : `Send password reset link to ${member.email}`
                                }
                                onClick={() => void handleSendResetLink(member)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 px-2.5 py-1.5 text-[12px] font-medium transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                              >
                                {resettingUserId === member.id ? (
                                  <>
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    <span>Sending...</span>
                                  </>
                                ) : (
                                  <>
                                    <KeyRound className="w-3.5 h-3.5" />
                                    <span>Send Reset Link</span>
                                  </>
                                )}
                              </button>

                              {!isSuper && !isSelf && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setRevokeError(null);
                                    setMemberPendingRevoke(member);
                                  }}
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 dark:border-rose-500/30 bg-red-50/70 dark:bg-rose-500/10 hover:bg-red-100 dark:hover:bg-rose-500/20 text-red-700 dark:text-rose-300 px-2.5 py-1.5 text-[12px] font-medium transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Revoke</span>
                                </button>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-zinc-200 dark:divide-zinc-800">
              {members.map((member) => {
                const isSelf = member.id === currentUserId;
                const isSuper = member.role === "super_admin";

                return (
                  <div key={member.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-semibold text-zinc-950 dark:text-zinc-100 truncate">
                          {member.email}
                          {isSelf && " (You)"}
                        </p>
                        <p className="text-[11.5px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                          Added {formatAdminDate(member.createdAt)}
                        </p>
                      </div>
                      {member.status === "Active" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#ECF9F2] dark:bg-emerald-500/15 text-[#1F7A4D] dark:text-emerald-300 px-2 py-0.5 text-[11px] font-semibold shrink-0">
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF8EB] dark:bg-amber-500/15 text-[#B4690E] dark:text-amber-300 px-2 py-0.5 text-[11px] font-semibold shrink-0">
                          Invited
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      {isSuper ? (
                        <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#4B4AEF] dark:text-indigo-300">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Super Admin
                        </span>
                      ) : (
                        <span className="text-[11.5px] font-medium text-zinc-600 dark:text-zinc-400">
                          Admin
                        </span>
                      )}

                      {isSuperAdmin && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={
                              member.status !== "Active" ||
                              resettingUserId !== null
                            }
                            onClick={() => void handleSendResetLink(member)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 px-2.5 py-1 text-[12px] font-medium disabled:opacity-45 disabled:cursor-not-allowed"
                          >
                            {resettingUserId === member.id ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                <span>Sending...</span>
                              </>
                            ) : (
                              <>
                                <KeyRound className="w-3.5 h-3.5" />
                                <span>Send Reset Link</span>
                              </>
                            )}
                          </button>

                          {!isSuper && !isSelf && (
                            <button
                              type="button"
                              onClick={() => {
                                setRevokeError(null);
                                setMemberPendingRevoke(member);
                              }}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 dark:border-rose-500/30 bg-red-50/70 dark:bg-rose-500/10 text-red-700 dark:text-rose-300 px-2.5 py-1 text-[12px] font-medium"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Revoke</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>

      {/* Invite Modal */}
      {isSuperAdmin && inviteOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="invite-member-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !inviting) {
              setInviteOpen(false);
            }
          }}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-xl border border-slate-200 dark:border-zinc-800 max-w-md w-full p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="invite-member-title"
                  className="font-heading text-base font-semibold text-zinc-950 dark:text-white"
                >
                  Invite Member
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                  Send an email invitation to join the VirtusHR Admin Portal as
                  an Admin.
                </p>
              </div>
              <button
                type="button"
                disabled={inviting}
                onClick={() => setInviteOpen(false)}
                aria-label="Close invite modal"
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleInviteSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="invite-member-email"
                  className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5"
                >
                  Work Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="invite-member-email"
                    type="email"
                    required
                    autoFocus
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="recruiter@virtushrsolutions.com"
                    className="w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 pl-10 pr-3.5 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:border-[#4B4AEF] focus:ring-2 focus:ring-[#4B4AEF]/15 outline-none"
                  />
                </div>
              </div>

              {inviteError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl bg-red-50 dark:bg-rose-500/10 border border-red-200 dark:border-rose-500/30 px-3 py-2 text-xs text-red-700 dark:text-rose-300"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{inviteError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={inviting}
                  onClick={() => setInviteOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-medium border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={inviting}
                  className="inline-flex items-center justify-center gap-2 bg-[#4B4AEF] hover:bg-[#3F3EE0] text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors disabled:opacity-70 cursor-pointer"
                >
                  {inviting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Sending Invite...</span>
                    </>
                  ) : (
                    <span>Send Invitation</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Revoke Access Confirmation Modal */}
      {isSuperAdmin && memberPendingRevoke && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="revoke-member-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !revoking) {
              setMemberPendingRevoke(null);
            }
          }}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-xl border border-slate-200 dark:border-zinc-800 max-w-sm w-full p-6 space-y-4">
            <div className="space-y-1.5">
              <h2
                id="revoke-member-title"
                className="font-heading text-base font-semibold text-zinc-950 dark:text-white"
              >
                Revoke portal access?
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                  {memberPendingRevoke.email}
                </span>{" "}
                will immediately lose access to the VirtusHR Admin Portal.
              </p>
            </div>

            {revokeError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl bg-red-50 dark:bg-rose-500/10 border border-red-200 dark:border-rose-500/30 px-3 py-2 text-xs text-red-700 dark:text-rose-300"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{revokeError}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                disabled={revoking}
                onClick={() => setMemberPendingRevoke(null)}
                className="px-4 py-2 rounded-xl text-sm font-medium border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={revoking}
                onClick={() => void handleConfirmRevoke()}
                className="inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors disabled:opacity-70 cursor-pointer"
              >
                {revoking ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Revoking...</span>
                  </>
                ) : (
                  <span>Revoke Access</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#18181B] px-3.5 py-2 text-[12.5px] font-medium text-zinc-800 dark:text-zinc-100 shadow-lg"
        >
          <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
