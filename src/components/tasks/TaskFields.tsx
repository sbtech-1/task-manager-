import type { ReactNode } from "react";
import Link from "next/link";
import type { Task } from "@/types";
import { displayDate } from "@/lib/dates";
import { useWorkspace } from "@/lib/workspace";
import { AvatarGroup } from "@/components/common/AvatarGroup";
import { DueDate } from "@/components/common/DueDate";
import { StatusBadge } from "@/components/common/StatusBadge";
import { PriorityBadge } from "@/components/common/PriorityBadge";
import { ProgressBar } from "@/components/common/ProgressBar";
function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="mb-1 text-xs font-semibold text-muted">{label}</dt>
      <dd className="text-sm">{children}</dd>
    </div>
  );
}
export function TaskFields({ task }: { task: Task }) {
  const { data } = useWorkspace();
  const project = data.projects.find((item) => item.id === task.projectId);
  const client = data.clients.find(
    (item) => item.id === (task.clientId ?? project?.clientId),
  );
  return (
    <dl className="grid grid-cols-2 gap-4 rounded-lg border border-line bg-canvas p-4 md:grid-cols-3">
      <Field label="Assigned to">
        <AvatarGroup ids={task.assigneeIds} users={data.users} />
        <p className="mt-1 text-xs">
          {task.assigneeIds
            .map((id) => data.users.find((user) => user.id === id)?.name)
            .filter(Boolean)
            .join(", ")}
        </p>
      </Field>
      <Field label="Assigned by">
        {data.users.find((user) => user.id === task.creatorId)?.name ?? "—"}
      </Field>
      <Field label="Project">
        {project ? (
          <Link href={"/projects/" + project.id} className="hover:underline">
            {project.name}
          </Link>
        ) : (
          "—"
        )}
      </Field>
      <Field label="Client">
        {client ? (
          <Link href={"/clients/" + client.id} className="hover:underline">
            {client.name}
          </Link>
        ) : (
          "—"
        )}
      </Field>
      <Field label="Start date">{displayDate(task.start, "MMM d, yyyy")}</Field>
      <Field label="Due date and time">
        <DueDate task={task} full />
      </Field>
      <Field label="Status">
        <StatusBadge status={task.status} />
      </Field>
      <Field label="Priority">
        <PriorityBadge priority={task.priority} />
      </Field>
      <Field label="Progress">
        <ProgressBar value={task.progress} />
      </Field>
      <Field label="Remaining work">
        {task.status === "Complete" ? "None" : task.remaining || "—"}
      </Field>
    </dl>
  );
}
