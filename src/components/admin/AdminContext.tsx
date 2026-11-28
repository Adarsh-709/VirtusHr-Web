"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import {
  MOCK_CANDIDATES,
  MOCK_RECRUITER_REQUESTS,
} from "@/data/mockAdminData";
import type {
  Candidate,
  CandidateStatus,
  RecruiterRequest,
  RecruiterRequestStatus,
} from "@/types/admin";

interface AdminContextValue {
  candidates: Candidate[];
  recruiters: RecruiterRequest[];
  updateCandidateStatus: (id: string, status: CandidateStatus) => void;
  updateCandidateNotes: (id: string, adminNotes: string) => void;
  updateRecruiterStatus: (id: string, status: RecruiterRequestStatus) => void;
  updateRecruiterNotes: (id: string, adminNotes: string) => void;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [candidates, setCandidates] = useState<Candidate[]>(MOCK_CANDIDATES);
  const [recruiters, setRecruiters] = useState<RecruiterRequest[]>(
    MOCK_RECRUITER_REQUESTS
  );

  const updateCandidateStatus = useCallback(
    (id: string, status: CandidateStatus) => {
      setCandidates((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status } : c))
      );
    },
    []
  );

  const updateCandidateNotes = useCallback((id: string, adminNotes: string) => {
    setCandidates((prev) =>
      prev.map((c) => (c.id === id ? { ...c, adminNotes } : c))
    );
  }, []);

  const updateRecruiterStatus = useCallback(
    (id: string, status: RecruiterRequestStatus) => {
      setRecruiters((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status } : r))
      );
    },
    []
  );

  const updateRecruiterNotes = useCallback((id: string, adminNotes: string) => {
    setRecruiters((prev) =>
      prev.map((r) => (r.id === id ? { ...r, adminNotes } : r))
    );
  }, []);

  const value = useMemo<AdminContextValue>(
    () => ({
      candidates,
      recruiters,
      updateCandidateStatus,
      updateCandidateNotes,
      updateRecruiterStatus,
      updateRecruiterNotes,
    }),
    [
      candidates,
      recruiters,
      updateCandidateStatus,
      updateCandidateNotes,
      updateRecruiterStatus,
      updateRecruiterNotes,
    ]
  );

  return (
    <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
  );
}

export function useAdminData(): AdminContextValue {
  const ctx = useContext(AdminContext);
  if (!ctx) {
    throw new Error("useAdminData must be used inside <AdminProvider>");
  }
  return ctx;
}
