import { format, formatDistanceToNow, parseISO } from "date-fns";
import type { ClientActivity, User } from "@/types";
import { Avatar } from "@/components/common/Avatar";
export function ActivityItem({
  entry,
  user,
}: {
  entry: ClientActivity;
  user?: User;
}) {
  const date = parseISO(entry.at);
  return (
    <li className="flex items-start gap-3 py-3">
      <Avatar user={user} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{entry.kind}</p>
        <p className="mt-1 whitespace-pre-wrap break-words text-sm">
          {entry.detail}
        </p>
        <p className="mt-1 text-xs text-muted">
          {user?.name ?? "Workspace user"} ·{" "}
          <time dateTime={entry.at} title={format(date, "PPpp")}>
            {formatDistanceToNow(date, { addSuffix: true })}
          </time>
        </p>
      </div>
    </li>
  );
}
