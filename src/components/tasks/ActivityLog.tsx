import type { Activity, User } from "@/types";
import { displayDate } from "@/lib/dates";
import { EmptyState } from "@/components/common/EmptyState";
export function ActivityLog({
  entries,
  users,
}: {
  entries: Activity[];
  users: User[];
}) {
  return entries.length ? (
    <ul className="divide-y divide-line">
      {entries.map((entry) => (
        <li key={entry.id} className="flex justify-between gap-3 py-3 text-sm">
          <p>
            <strong>
              {users.find((user) => user.id === entry.authorId)?.name ??
                "Workspace user"}
            </strong>{" "}
            · {entry.description}
          </p>
          <time className="shrink-0 text-xs text-muted" dateTime={entry.at}>
            {displayDate(entry.at, "MMM d · h:mm a")}
          </time>
        </li>
      ))}
    </ul>
  ) : (
    <EmptyState title="No activity yet" />
  );
}
