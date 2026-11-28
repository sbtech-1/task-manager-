"use client";
import { useDroppable } from "@dnd-kit/core";
import type { Status, Task, User } from "@/types";
import { StatusBadge } from "@/components/common/StatusBadge";
import { TaskCard } from "./TaskCard";
export function BoardColumn({
  status,
  tasks,
  users,
  onMove,
  onOpen,
}: {
  status: Status;
  tasks: Task[];
  users: User[];
  onMove: (id: string, status: Status) => void;
  onOpen?: (id: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <section
      ref={setNodeRef}
      aria-label={status}
      className={`min-h-48 rounded-lg border p-3 ${isOver ? "border-secondary bg-soft" : "border-line bg-line/40"}`}
    >
      <div className="mb-3 flex items-center gap-2">
        <StatusBadge status={status} />
        <span className="text-xs text-muted">{tasks.length}</span>
      </div>
      <div className="grid gap-3">
        {tasks.length ? (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              users={users}
              onMove={onMove}
              onOpen={onOpen}
            />
          ))
        ) : (
          <p className="px-2 py-5 text-sm text-muted">No tasks</p>
        )}
      </div>
    </section>
  );
}
