"use client";
import { DeliveryWorkspace } from "@/components/projects/DeliveryWorkspace";
import { serverAccessEnabled } from "@/lib/serverAccess";
import { useState } from "react";
import { isToday } from "date-fns";
import { CalendarCheck, ClipboardList } from "lucide-react";
import { useWorkspace } from "@/lib/workspace";
import { asDate, isOverdue } from "@/lib/dates";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { TaskListTable } from "./TaskListTable";
import { TaskDetailPanel } from "./TaskDetailPanel";
type View = "day" | "created" | "assigned" | "shared" | "overdue";

const emptyCopy: Record<View, [string, string]> = {
  day: ["Nothing due today", "Tasks assigned to you with a due date of today will appear here."],
  created: ["No tasks created by you", "Tasks you create in this workspace will appear here."],
  assigned: ["No assigned tasks", "Tasks assigned to you will appear here."],
  shared: ["No shared tasks", "Tasks shared with you will appear here."],
  overdue: ["No overdue tasks", "You’re up to date with your assigned deadlines."],
};
export function MyTasks() {
  return serverAccessEnabled ? <DeliveryWorkspace mine /> : <PreviewTasks />;
}
function PreviewTasks() {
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
      <header className="mb-6 flex items-start gap-4 rounded-[1.25rem] border border-line bg-paper px-5 py-6 sm:items-center sm:px-7">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#142039] text-[#f0ac89]" aria-hidden="true">
          <ClipboardList size={24} strokeWidth={1.75} />
        </span>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">My Tasks</h1>
          <p className="mt-1 text-sm text-secondary">Review your assignments, deadlines, and shared work.</p>
        </div>
      </header>
      <section className="overflow-hidden rounded-[1.25rem] border border-line bg-paper" aria-label="Tasks">
        <Tabs
          items={tabs.map(item => ({ ...item, count: lists[item.id].length }))}
          value={view}
          onChange={setView}
          label="My task views"
          appearance="segmented"
        >
          {lists[view].length > 0 ? <TaskListTable tasks={lists[view]} onOpen={setTaskId} /> : (
            <div className="flex min-h-56 flex-col items-center justify-center px-5 py-10 text-center">
              <span className="mb-4 grid size-14 place-items-center rounded-2xl border border-line bg-canvas text-secondary" aria-hidden="true">
                <CalendarCheck size={26} strokeWidth={1.55} />
              </span>
              <h2 className="text-base font-semibold">{emptyCopy[view][0]}</h2>
              <p className="mt-1 max-w-sm text-sm leading-relaxed text-muted">{emptyCopy[view][1]}</p>
              {view === "day" && lists.assigned.length > 0 && (
                <Button className="mt-4" onClick={() => setView("assigned")}>See assigned tasks</Button>
              )}
            </div>
          )}
        </Tabs>
      </section>
      {taskId && (
        <TaskDetailPanel id={taskId} onClose={() => setTaskId(undefined)} />
      )}
    </>
  );
}
