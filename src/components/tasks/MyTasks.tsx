"use client";
import { useState } from "react";
import { isToday } from "date-fns";
import { useWorkspace } from "@/lib/workspace";
import { asDate, isOverdue } from "@/lib/dates";
import { PageHeader } from "@/components/layout/PageHeader";
import { Tabs } from "@/components/ui/Tabs";
import { TaskListTable } from "./TaskListTable";
import { TaskDetailPanel } from "./TaskDetailPanel";
type View = "day" | "created" | "assigned" | "shared" | "overdue";
export function MyTasks() {
  const [taskId, setTaskId] = useState<string>();
  const [view, setView] = useState<View>("day");
  const { data, user } = useWorkspace();
  const assigned = data.tasks.filter((task) =>
    task.assigneeIds.includes(user.id),
  );
  const lists = {
    day: assigned.filter((task) => isToday(asDate(task.due))),
    created: data.tasks.filter((task) => task.creatorId === user.id),
    assigned,
    shared: data.tasks.filter((task) => task.sharedWith.includes(user.id)),
    overdue: assigned.filter((task) => isOverdue(task)),
  };
  const tabs: { id: View; label: string }[] = [
    { id: "day", label: "My Day" },
    { id: "created", label: "Created by me" },
    { id: "assigned", label: "Assigned to me" },
    { id: "shared", label: "Shared with me" },
    { id: "overdue", label: "Overdue" },
  ];
  return (
    <>
      <PageHeader
        title="My Tasks"
        description="Review your assignments, deadlines, and shared work."
      />
      <Tabs
        items={tabs.map((item) => ({ ...item, count: lists[item.id].length }))}
        value={view}
        onChange={setView}
        label="My task views"
      >
        <TaskListTable tasks={lists[view]} onOpen={setTaskId} />
      </Tabs>
      {taskId && (
        <TaskDetailPanel id={taskId} onClose={() => setTaskId(undefined)} />
      )}
    </>
  );
}
