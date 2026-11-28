import type { User } from "@/types";
export function StatusPill({ status }: { status: User["status"] }) {
  return (
    <span
      className={`status-dot ${status === "Active" ? "text-success" : "text-muted"}`}
    >

      {status}
    </span>
  );
}
