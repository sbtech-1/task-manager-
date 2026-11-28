"use client";
import { useState } from "react";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import type { Task } from "@/types";
import { priorities, statuses } from "@/lib/constants";
import { useWorkspace } from "@/lib/workspace";
import { EmptyState } from "@/components/common/EmptyState";
import { TaskRow } from "./TaskRow";
const columns = [
  ["title", "Task"],
  ["assignee", "Assignee"],
  ["status", "Status"],
  ["start", "Start"],
  ["due", "Due"],
  ["progress", "% complete"],
  ["priority", "Priority"],
  ["project", "Project"],
] as const;
type Column = (typeof columns)[number][0];
export function TaskListTable({
  tasks,
  onOpen,
}: {
  tasks: Task[];
  onOpen?: (id: string) => void;
}) {
  const { data } = useWorkspace();
  const [sort, setSort] = useState<{ by: Column; asc: boolean }>();
  if (!tasks.length)
    return (
      <div className="surface">
        <EmptyState
          title="No tasks found"
          description="Tasks matching this view will appear here."
        />
      </div>
    );
  const value = (task: Task, by: Column) => {
    switch (by) {
      case "assignee":
        return task.assigneeIds
          .map((id) => data.users.find((user) => user.id === id)?.name)
          .join(", ");
      case "project":
        return (
          data.projects.find((project) => project.id === task.projectId)
            ?.name ?? ""
        );
      case "status":
        return statuses.indexOf(task.status);
      case "priority":
        return priorities.indexOf(task.priority);
      default:
        return task[by];
    }
  };
  const sorted = sort
    ? [...tasks].sort(
        (a, b) =>
          String(value(a, sort.by)).localeCompare(
            String(value(b, sort.by)),
            undefined,
            { numeric: true },
          ) * (sort.asc ? 1 : -1),
      )
    : tasks;
  return (
    <div
      className="min-w-0 overflow-auto border-y border-line bg-paper"
      tabIndex={0}
      aria-label="Task table scroll area"
    >
      <table className="w-full text-sm">
        <thead>
          <tr>
            {columns.map(([key, label]) => {
              const active = sort?.by === key;
              const direction = active
                ? sort.asc
                  ? "ascending"
                  : "descending"
                : "none";
              const Icon = active
                ? sort.asc
                  ? ArrowUp
                  : ArrowDown
                : ChevronsUpDown;
              return (
                <th scope="col" aria-sort={direction} key={key} className={["start","due","progress"].includes(key)?"text-right":undefined}>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 whitespace-nowrap"
                    onClick={() =>
                      setSort({ by: key, asc: !active || !sort.asc })
                    }
                  >
                    {label}
                    <Icon size={15} />
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sorted.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              users={data.users}
              project={data.projects.find(
                (project) => project.id === task.projectId,
              )}
              onOpen={onOpen}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
