import type { Priority } from "@/types";
export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span
      className={`status-dot ${priority === "Urgent" ? "bg-overdue/10 text-overdue" : priority === "High" ? "text-warning" : "text-muted"}`}
    >
      {priority}
    </span>
  );
}
