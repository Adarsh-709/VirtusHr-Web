export type CandidateStatus =
  | "New"
  | "Reviewing"
  | "Shortlisted"
  | "Interviewing"
  | "Placed"
  | "Rejected";

export type RecruiterRequestStatus =
  | "New"
  | "Contacted"
  | "Sourcing"
  | "Closed";

export type WorkMode = "On-site" | "Hybrid" | "Remote";

export interface Candidate {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  currentLocation: string;
  targetRole: string;
  industry: string;
  experienceYears: number;
  education: string;
  resumeFileName: string;
  status: CandidateStatus;
  appliedDate: string;
  adminNotes: string;
  summary?: string;
}

export interface RecruiterRequest {
  id: string;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  industry: string;
  requiredRole: string;
  skillsNeeded: string[];
  educationPreference: string;
  experienceRange: string;
  workMode: WorkMode;
  location: string;
  jobDescription: string;
  jdFileName: string;
  status: RecruiterRequestStatus;
  submittedDate: string;
}

export interface AdminMetric {
  label: string;
  value: number;
  change: string;
  trend: "up" | "down" | "neutral";
}

export interface AdminActivityItem {
  id: string;
  timeLabel: string;
  description: string;
  category: "candidate" | "requisition" | "placement";
}
