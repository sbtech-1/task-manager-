import type { Client, ClientActivity } from "@/types";
import { endingSoon, hasStalled } from "@/lib/renewals";
export function needsAttention(client: Client, entries: ClientActivity[]) {
  const latest = entries
    .filter((item) => item.clientId === client.id)
    .reduce(
      (last, item) => (item.at > last ? item.at : last),
      client.createdAt,
    );
  return hasStalled(latest);
}
export function ClientSignals({
  client,
  entries,
}: {
  client: Client;
  entries: ClientActivity[];
}) {
  const ending = endingSoon(client);
  return (
    <div className="flex flex-wrap gap-1">
      {ending && (
        <span className="text-xs text-muted">
          Service ending soon · {ending}-day window
        </span>
      )}
      {needsAttention(client, entries) && (
        <span className="chip bg-overdue/10 text-overdue">Needs attention</span>
      )}
    </div>
  );
}
