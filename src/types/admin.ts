export type CandidateStatus =
  | "New"
  | "Reviewing"
  | "Shortlisted"
  | "Interviewing"
  | "Placed"
  | "Rejected";

export type CandidateAvailability =
  | "Immediate"
  | "15 Days"
  | "30 Days"
  | "60 Days";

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
  nationality: string;
  // Professional Details
  totalExperience: string;
  currentJobTitle: string;
  industry: string;
  keySkills: string[];
  // Job Preferences
  preferredIndustry: string;
  availability: CandidateAvailability;
  // Resume & Consent
  resumeFileName: string;
  resumeFileSize: string;
  consentConfirmed: boolean;
  // Admin Workflow
  status: CandidateStatus;
  appliedDate: string;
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
  jdFileName?: string;
  hiringTimeline: string;
  consentConfirmed: boolean;
  status: RecruiterRequestStatus;
  adminNotes?: string;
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
