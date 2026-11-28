export function BlockedBadge({ blockers }: { blockers: string[] }) {
  return blockers.length ? (
    <span className="text-xs text-muted">
      
      Blocked by: {blockers.join(", ")}
    </span>
  ) : null;
}
