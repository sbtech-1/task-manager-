import type { Task } from "@/types";
import { EmptyState } from "@/components/common/EmptyState";
export function TasksByProjectChart({
  title,
  items,
  tasks,
  groupBy,
}: {
  title: string;
  items: { id: string; name: string }[];
  tasks: Task[];
  groupBy: (task: Task) => string | undefined;
}) {
  const totals = items.map((item) => ({
    ...item,
    count: tasks.filter((task) => groupBy(task) === item.id).length,
  }));
  const max = Math.max(1, ...totals.map((item) => item.count));
  return (
    <section className="dashboard-section">
      <h2>{title}</h2>
      {!tasks.length ? (
        <EmptyState title="No tasks in this scope" />
      ) : (
        <ul className="mt-5 grid gap-4">
          {totals.map((item) => (
            <li key={item.id}>
              <div className="mb-1.5 flex justify-between gap-2 text-sm">
                <span>{item.name}</span>
                <strong>{item.count}</strong>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-canvas">
                <div
                  className="h-full rounded-full bg-secondary"
                  style={{ width: `${(item.count / max) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
