import type { ClientStatus } from "@/types";
export function ClientStatusBadge({ status }: { status: ClientStatus }) {
  const color =
    status === "Live"
      ? "bg-success/10 text-success"
      : status === "In onboarding"
        ? "bg-soft text-sidebar"
        : "bg-canvas text-muted";
  return (
    <span className={"chip gap-1.5 " + color}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {status}
    </span>
  );
}
