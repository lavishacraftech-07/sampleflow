import type { SampleRequestStatus } from "../data/mockSampleRequests";

export function getStatusBadgeClass(status: SampleRequestStatus): string {
  switch (status) {
    case "Pending":
      return "sf-badge sf-badge-pending";
    case "Approved":
      return "sf-badge sf-badge-approved";
    case "Rejected":
      return "sf-badge sf-badge-rejected";
    case "Shipped":
      return "sf-badge sf-badge-shipped";
    case "Completed":
      return "sf-badge sf-badge-completed";
  }
}

export function StatusBadge({ status }: { status: SampleRequestStatus }) {
  return <span className={getStatusBadgeClass(status)}>{status}</span>;
}
