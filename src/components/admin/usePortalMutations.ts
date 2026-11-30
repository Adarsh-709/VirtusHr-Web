"use client";

import { useCallback, type Dispatch, type SetStateAction } from "react";
import { useAdminData } from "@/components/admin/AdminContext";
import {
  deleteCandidateAction,
  deleteRecruiterRequestAction,
  updateCandidateNotesAction,
  updateCandidateStatusAction,
  updateRecruiterNotesAction,
  updateRecruiterStatusAction,
} from "@/lib/actions/portalActions";
import type {
  Candidate,
  CandidateStatus,
  PortalMutationResult,
  RecruiterRequest,
  RecruiterRequestStatus,
} from "@/types/admin";

/** Optimistically updates candidate fields in local + context state and rolls back on failure. */
export function useCandidateMutations(
  candidates: Candidate[],
  setCandidates: Dispatch<SetStateAction<Candidate[]>>
) {
  const { patchCandidate, removeCandidate } = useAdminData();

  const applyPatch = useCallback(
    async (
      id: string,
      patch: Partial<Candidate>,
      action: () => Promise<PortalMutationResult>
    ): Promise<PortalMutationResult> => {
      const previous = candidates.find((c) => c.id === id);
      setCandidates((prev) =>
        prev.map((c) => (c.id === id ? { ...c, ...patch } : c))
      );
      patchCandidate(id, patch);

      try {
        const result = await action();
        if (!result.success && previous) {
          setCandidates((prev) =>
            prev.map((c) => (c.id === id ? previous : c))
          );
          patchCandidate(id, previous);
        }
        return result;
      } catch (err) {
        if (previous) {
          setCandidates((prev) =>
            prev.map((c) => (c.id === id ? previous : c))
          );
          patchCandidate(id, previous);
        }
        return {
          success: false,
          error:
            err instanceof Error && err.message
              ? err.message
              : "Request failed. Please try again.",
        };
      }
    },
    [candidates, setCandidates, patchCandidate]
  );

  const handleUpdateCandidateStatus = useCallback(
    (id: string, status: CandidateStatus) =>
      applyPatch(id, { status }, () => updateCandidateStatusAction(id, status)),
    [applyPatch]
  );

  const handleSaveCandidateNotes = useCallback(
    (id: string, adminNotes: string) =>
      applyPatch(id, { adminNotes }, () =>
        updateCandidateNotesAction(id, adminNotes)
      ),
    [applyPatch]
  );

  const handleDeleteCandidate = useCallback(
    async (id: string): Promise<PortalMutationResult> => {
      try {
        const result = await deleteCandidateAction(id);
        if (result.success) {
          setCandidates((prev) => prev.filter((c) => c.id !== id));
          removeCandidate(id);
        }
        return result;
      } catch (err) {
        return {
          success: false,
          error:
            err instanceof Error && err.message
              ? err.message
              : "Could not delete candidate. Please try again.",
        };
      }
    },
    [setCandidates, removeCandidate]
  );

  return {
    handleUpdateCandidateStatus,
    handleSaveCandidateNotes,
    handleDeleteCandidate,
  };
}

/** Optimistically updates requisition fields in local + context state and rolls back on failure. */
export function useRecruiterMutations(
  recruiters: RecruiterRequest[],
  setRecruiters: Dispatch<SetStateAction<RecruiterRequest[]>>
) {
  const { patchRecruiter, removeRecruiter } = useAdminData();

  const applyPatch = useCallback(
    async (
      id: string,
      patch: Partial<RecruiterRequest>,
      action: () => Promise<PortalMutationResult>
    ): Promise<PortalMutationResult> => {
      const previous = recruiters.find((r) => r.id === id);
      setRecruiters((prev) =>
        prev.map((r) => (r.id === id ? { ...r, ...patch } : r))
      );
      patchRecruiter(id, patch);

      try {
        const result = await action();
        if (!result.success && previous) {
          setRecruiters((prev) =>
            prev.map((r) => (r.id === id ? previous : r))
          );
          patchRecruiter(id, previous);
        }
        return result;
      } catch (err) {
        if (previous) {
          setRecruiters((prev) =>
            prev.map((r) => (r.id === id ? previous : r))
          );
          patchRecruiter(id, previous);
        }
        return {
          success: false,
          error:
            err instanceof Error && err.message
              ? err.message
              : "Request failed. Please try again.",
        };
      }
    },
    [recruiters, setRecruiters, patchRecruiter]
  );

  const handleUpdateRecruiterStatus = useCallback(
    (id: string, status: RecruiterRequestStatus) =>
      applyPatch(id, { status }, () => updateRecruiterStatusAction(id, status)),
    [applyPatch]
  );

  const handleSaveRecruiterNotes = useCallback(
    (id: string, adminNotes: string) =>
      applyPatch(id, { adminNotes }, () =>
        updateRecruiterNotesAction(id, adminNotes)
      ),
    [applyPatch]
  );

  const handleDeleteRecruiter = useCallback(
    async (id: string): Promise<PortalMutationResult> => {
      try {
        const result = await deleteRecruiterRequestAction(id);
        if (result.success) {
          setRecruiters((prev) => prev.filter((r) => r.id !== id));
          removeRecruiter(id);
        }
        return result;
      } catch (err) {
        return {
          success: false,
          error:
            err instanceof Error && err.message
              ? err.message
              : "Could not delete requisition. Please try again.",
        };
      }
    },
    [setRecruiters, removeRecruiter]
  );

  return {
    handleUpdateRecruiterStatus,
    handleSaveRecruiterNotes,
    handleDeleteRecruiter,
  };
}
