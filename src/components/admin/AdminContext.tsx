"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Candidate, RecruiterRequest } from "@/types/admin";

interface AdminContextValue {
  candidates: Candidate[];
  recruiters: RecruiterRequest[];
  patchCandidate: (id: string, patch: Partial<Candidate>) => void;
  patchRecruiter: (id: string, patch: Partial<RecruiterRequest>) => void;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminProvider({
  children,
  initialCandidates,
  initialRequisitions,
}: {
  children: React.ReactNode;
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

  const patchRecruiter = useCallback(
    (id: string, patch: Partial<RecruiterRequest>) => {
      setRecruiters((prev) =>
        prev.map((r) => (r.id === id ? { ...r, ...patch } : r))
      );
    },
    []
  );

  const value = useMemo<AdminContextValue>(
    () => ({
      candidates,
      recruiters,
      patchCandidate,
      patchRecruiter,
    }),
    [candidates, recruiters, patchCandidate, patchRecruiter]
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
