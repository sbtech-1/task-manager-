import type { ClientStatus } from "@/types";
export function ClientStatusBadge({ status }: { status: ClientStatus }) {
  const color =
    status === "Live"
      ? "text-success"
      : status === "In onboarding"
        ? "text-info"
        : "text-muted";
  return (
    <span className={"status-dot " + color}>

      {status}
    </span>
  );
}
