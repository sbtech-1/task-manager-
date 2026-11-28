import Link from "next/link";
import type { Project, Task, User } from "@/types";
import { AvatarGroup } from "@/components/common/AvatarGroup";
import { DueDate } from "@/components/common/DueDate";
import { PriorityBadge } from "@/components/common/PriorityBadge";
import { ProgressBar } from "@/components/common/ProgressBar";
import { StatusBadge } from "@/components/common/StatusBadge";
import { displayDate } from "@/lib/dates";
export function TaskRow({
  task,
  users,
  project,
  onOpen,
}: {
  task: Task;
  users: User[];
  project?: Project;
  onOpen?: (id: string) => void;
}) {
  const title = onOpen ? (
    <button
      className="text-left font-semibold hover:underline"
      onClick={() => onOpen(task.id)}
    >
      {task.title}
    </button>
  ) : (
    <Link className="font-semibold hover:underline" href={"/tasks/" + task.id}>
      {task.title}
    </Link>
  );
  return (
    <tr className="last:[&>td]:border-b-0 hover:bg-canvas/70">
      <td className="min-w-56">{title}</td>
      <td>
        <AvatarGroup ids={task.assigneeIds} users={users} />
      </td>
      <td>
        <StatusBadge status={task.status} />
      </td>
      <td className="whitespace-nowrap text-right text-muted">
        {displayDate(task.start)}
      </td>
      <td className="whitespace-nowrap text-right">
        <DueDate task={task} />
      </td>
      <td className="min-w-28">
        <ProgressBar value={task.progress} />
      </td>
      <td>
        <PriorityBadge priority={task.priority} />
      </td>
      <td className="min-w-40 text-muted">{project?.name ?? "—"}</td>
    </tr>
  );
}
