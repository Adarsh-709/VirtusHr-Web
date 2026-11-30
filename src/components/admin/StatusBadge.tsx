import {
  CANDIDATE_STATUS_STYLES,
  RECRUITER_STATUS_STYLES,
} from "@/components/admin/adminStyles";
import type { CandidateStatus, RecruiterRequestStatus } from "@/types/admin";

export function CandidateStatusBadge({ status }: { status: CandidateStatus }) {
  const style = CANDIDATE_STATUS_STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-[5px] px-[10px] py-[3px] rounded-full text-[11px] font-medium whitespace-nowrap ${style.pill}`}
    >
      <span className={`w-[5px] h-[5px] rounded-full shrink-0 ${style.dot}`} />
      {status}
    </span>
  );
}

export function RecruiterStatusBadge({
  status,
}: {
  status: RecruiterRequestStatus;
}) {
  const style = RECRUITER_STATUS_STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-[5px] px-[10px] py-[3px] rounded-full text-[11px] font-medium whitespace-nowrap ${style.pill}`}
    >
      <span className={`w-[5px] h-[5px] rounded-full shrink-0 ${style.dot}`} />
      {status}
    </span>
  );
}
