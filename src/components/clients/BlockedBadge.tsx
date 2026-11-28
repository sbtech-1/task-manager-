import { LockKeyhole } from "lucide-react";
export function BlockedBadge({ blockers }: { blockers: string[] }) {
  return blockers.length ? (
    <span className="inline-flex items-start gap-1 rounded-md bg-soft px-2 py-1 text-xs font-medium text-sidebar">
      <LockKeyhole size={15} className="shrink-0" />
      Blocked by: {blockers.join(", ")}
    </span>
  ) : null;
}
