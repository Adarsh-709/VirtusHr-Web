"use client";

import { useCallback, type Dispatch, type SetStateAction } from "react";
import { useAdminData } from "@/components/admin/AdminContext";
import {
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
  const { patchCandidate } = useAdminData();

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

      const result = await action();
      if (!result.success && previous) {
        setCandidates((prev) =>
          prev.map((c) => (c.id === id ? previous : c))
        );
        patchCandidate(id, previous);
      }
      return result;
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

  return { handleUpdateCandidateStatus, handleSaveCandidateNotes };
}

/** Optimistically updates requisition fields in local + context state and rolls back on failure. */
export function useRecruiterMutations(
  recruiters: RecruiterRequest[],
  setRecruiters: Dispatch<SetStateAction<RecruiterRequest[]>>
) {
  const { patchRecruiter } = useAdminData();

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

      const result = await action();
      if (!result.success && previous) {
        setRecruiters((prev) =>
          prev.map((r) => (r.id === id ? previous : r))
        );
        patchRecruiter(id, previous);
      }
      return result;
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

  return { handleUpdateRecruiterStatus, handleSaveRecruiterNotes };
}
