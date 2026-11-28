import type { Status, Task } from "@/types";
export function statusPatch(task: Task, status: Status): Partial<Task> {
  const progress =
    status === "Complete"
      ? 100
      : status === "To Do"
        ? 0
        : status === "Review"
          ? Math.max(80, Math.min(task.progress, 99))
          : task.progress > 0 && task.progress < 80
            ? task.progress
            : 40;
  return { status, progress };
}
