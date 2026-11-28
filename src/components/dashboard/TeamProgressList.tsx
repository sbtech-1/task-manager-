import type { Task, User } from "@/types";
import { Avatar } from "@/components/common/Avatar";
import { EmptyState } from "@/components/common/EmptyState";
import { ProgressBar } from "@/components/common/ProgressBar";
export function TeamProgressList({
  users,
  tasks,
}: {
  users: User[];
  tasks: Task[];
}) {
  return (
    <section className="dashboard-section">
      <h2>Team progress</h2>
      {!users.length ? (
        <EmptyState title="No direct reports" />
      ) : (
        <ul className="mt-4 space-y-4">
          {users.map((user) => {
            const assigned = tasks.filter((task) =>
              task.assigneeIds.includes(user.id),
            );
            const completed = assigned.filter(
              (task) => task.status === "Complete",
            ).length;
            return (
              <li
                key={user.id}
                className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1"
              >
                <Avatar user={user} />
                <div>
                  <p className="text-sm font-semibold">{user.name}</p>
                  <p className="text-xs text-muted">
                    {completed} of {assigned.length} complete
                  </p>
                  <ProgressBar
                    value={
                      assigned.length
                        ? Math.round((completed / assigned.length) * 100)
                        : 0
                    }
                    label={user.name + " completion"}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
