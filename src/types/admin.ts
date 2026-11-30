export type CandidateStatus =
  | "New"
  | "Reviewing"
  | "Shortlisted"
  | "Interviewing"
  | "Placed"
  | "Rejected";

export type CandidateAvailability =
  | "Immediate"
  | "15 Days Notice"
  | "30 Days Notice"
  | "60 Days Notice"
  | "90 Days Notice"
  | "Available After Graduation";

export type RecruiterRequestStatus =
  | "New"
  | "Contacted"
  | "Sourcing"
  | "Shortlist Sent"
  | "Closed";

export type WorkMode = "On-site" | "Hybrid" | "Remote";

export interface Candidate {
  id: string;
  // Personal Information
  fullName: string;
  email: string;
  phone: string;
  currentCityState: string;
  currentCity?: string | null;
  currentState?: string | null;
  nationality: string;
  // Professional Details
  highestQualification: string;
  totalExperience: string;
  currentJobTitle: string;
  industry: string;
  keySkills: string[];
  // Job Preferences
  preferredIndustry: string;
  availability: string;
  // Resume & Consent
  resumeFileName?: string | null;
  resumeUrl?: string | null;
  resumeFileSize?: string;
  consentConfirmed: boolean;
  // Admin Workflow
  status: CandidateStatus;
  appliedDate: string;
  createdAt?: string;
  adminNotes: string;
}

export interface RecruiterRequest {
  id: string;
  companyName: string;
  contactPerson: string;
  businessEmail: string;
  phone: string;
  websiteUrl?: string;
  jobTitle: string;
  industry: string;
  openingsCount: string;
  workMode: WorkMode;
  location: string;
  experienceRange: string;
  budgetRange?: string;
  mandatorySkills: string[];
  educationQualification: string;
  jobDescription: string;
  jdFileName?: string | null;
  jdFileUrl?: string | null;
  hiringTimeline: string;
  consentConfirmed: boolean;
  status: RecruiterRequestStatus;
  adminNotes?: string;
  submittedDate: string;
  createdAt?: string;
}

export interface AdminStatItem {
  label: string;
  value: number;
}

export interface AdminActivityItem {
  id: string;
  timeLabel: string;
  description: string;
  category: "candidate" | "requisition" | "placement";
  createdAt: string;
}

export interface PortalMutationResult {
  success: boolean;
  error?: string;
}

export interface TeamMember {
  id: string;
  email: string;
  role: "super_admin" | "admin";
  status: "Active" | "Invited";
  createdAt: string;
  lastSignInAt: string | null;
}
