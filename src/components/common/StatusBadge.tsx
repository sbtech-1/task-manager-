import type { Status } from "@/types";
const styles: Record<Status, string> = {
  "To Do": "text-muted",
  "In Progress": "text-info",
  Review: "text-warning",
  Complete: "text-success",
};
export function StatusBadge({ status }: { status: Status }) {
  return <span className={`status-dot ${styles[status]}`}>{status}</span>;
}
