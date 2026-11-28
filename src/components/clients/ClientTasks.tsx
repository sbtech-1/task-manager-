"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import type { Client } from "@/types";
import { useWorkspace } from "@/lib/workspace";
import { AvatarGroup } from "@/components/common/AvatarGroup";
import { DueDate } from "@/components/common/DueDate";
import { StatusBadge } from "@/components/common/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { WorkspaceLink } from "@/components/layout/WorkspaceLink";
import { TaskForm } from "@/components/tasks/TaskForm";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
export function ClientTasks({ client }: { client: Client }) {
  const [open, setOpen] = useState(false);
  const { data } = useWorkspace();
  const tasks = data.tasks.filter((task) => client.tasks.includes(task.id));
  return (
    <section className="min-w-0 border-y border-line bg-paper">
      <div className="flex items-center justify-between gap-2 border-b border-line py-3 px-3">
        <h2>Tasks</h2>
        <Button onClick={() => setOpen(true)}>
          <Plus size={21} /> Add task
        </Button>
      </div>
      {tasks.length ? (
        <div
          className="overflow-x-auto"
          tabIndex={0}
          aria-label="Onboarding tasks"
        >
          <table className="w-full text-sm">
            <thead>
              <tr>
                {["Task", "Assignee", "Due", "Status"].map((item) => (
                  <th key={item} scope="col" className={item==="Due"?"text-right":undefined}>
                    {item}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr className="last:[&>td]:border-b-0" key={task.id}>
                  <td className="min-w-40">
                    <WorkspaceLink
                      href={"/tasks/" + task.id}
                      className="font-semibold hover:underline"
                    >
                      {task.title}
                    </WorkspaceLink>
                  </td>
                  <td>
                    <AvatarGroup ids={task.assigneeIds} users={data.users} />
                  </td>
                  <td className="whitespace-nowrap text-right">
                    <DueDate task={task} />
                  </td>
                  <td>
                    <StatusBadge status={task.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          title="No onboarding tasks yet"
          description="Add a task to assign the next step."
        />
      )}
      <Dialog title="Add onboarding task" open={open} onOpenChange={setOpen}>
        <TaskForm
          clientId={client.id}
          onSaved={() => setOpen(false)}
          onCancel={() => setOpen(false)}
        />
      </Dialog>
    </section>
  );
}
