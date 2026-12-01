"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { AdminRole } from "@/lib/supabase/adminAllowlist";
import type { Candidate, RecruiterRequest } from "@/types/admin";

interface AdminContextValue {
  userRole: AdminRole;
  candidates: Candidate[];
  recruiters: RecruiterRequest[];
  patchCandidate: (id: string, patch: Partial<Candidate>) => void;
  removeCandidate: (id: string) => void;
  patchRecruiter: (id: string, patch: Partial<RecruiterRequest>) => void;
  removeRecruiter: (id: string) => void;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminProvider({
  children,
  userRole,
  initialCandidates,
  initialRequisitions,
}: {
  children: React.ReactNode;
  userRole: AdminRole;
  initialCandidates: Candidate[];
  initialRequisitions: RecruiterRequest[];
}) {
  const [candidates, setCandidates] = useState<Candidate[]>(initialCandidates);
  const [recruiters, setRecruiters] =
    useState<RecruiterRequest[]>(initialRequisitions);

  useEffect(() => {
    setCandidates(initialCandidates);
  }, [initialCandidates]);

  useEffect(() => {
    setRecruiters(initialRequisitions);
  }, [initialRequisitions]);

  const patchCandidate = useCallback(
    (id: string, patch: Partial<Candidate>) => {
      setCandidates((prev) =>
        prev.map((c) => (c.id === id ? { ...c, ...patch } : c))
      );
    },
    []
  );

  const removeCandidate = useCallback((id: string) => {
    setCandidates((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const patchRecruiter = useCallback(
    (id: string, patch: Partial<RecruiterRequest>) => {
      setRecruiters((prev) =>
        prev.map((r) => (r.id === id ? { ...r, ...patch } : r))
      );
    },
    []
  );

  const removeRecruiter = useCallback((id: string) => {
    setRecruiters((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const value = useMemo<AdminContextValue>(
    () => ({
      userRole,
      candidates,
      recruiters,
      patchCandidate,
      removeCandidate,
      patchRecruiter,
      removeRecruiter,
    }),
    [
      userRole,
      candidates,
      recruiters,
      patchCandidate,
      removeCandidate,
      patchRecruiter,
      removeRecruiter,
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
