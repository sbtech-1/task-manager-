import Link from "next/link";
import type { Activity, Task, User } from "@/types";
import { Avatar } from "@/components/common/Avatar";
import { EmptyState } from "@/components/common/EmptyState";
import { displayDate } from "@/lib/dates";
export function RecentActivityFeed({
  entries,
  tasks,
  users,
  title = "Recent activity",
}: {
  entries: Activity[];
  tasks: Task[];
  users: User[];
  title?: string;
}) {
  return (
    <section className="dashboard-section">
      <h2>{title}</h2>
      {!entries.length ? (
        <EmptyState title="No activity yet" />
      ) : (
        <ul className="mt-3 divide-y divide-line">
          {entries.map((entry) => {
            const user = users.find((item) => item.id === entry.authorId);
            const task = tasks.find((item) => item.id === entry.taskId);
            return (
              <li key={entry.id} className="flex gap-3 py-3 text-sm">
                <Avatar user={user} />
                <div className="flex-1">
                  <p>
                    <strong>{user?.name ?? "Workspace user"}</strong> ·{" "}
                    {entry.description}
                  </p>
                  {task && (
                    <Link
                      href={"/tasks/" + task.id}
                      className="text-muted hover:underline"
                    >
                      {task.title}
                    </Link>
                  )}
                </div>
                <time
                  className="shrink-0 text-xs text-muted"
                  dateTime={entry.at}
                >
                  {displayDate(entry.at)}
                </time>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
