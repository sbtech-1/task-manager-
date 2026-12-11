"use client";

import { useQuery } from "@tanstack/react-query";
import { CalendarDays, CircleAlert, CircleCheck, ClipboardList, Loader, Plus, UserRoundCheck } from "lucide-react";
import { WorkspaceLink } from "@/components/layout/WorkspaceLink";
import { matchesTask, taskFilters, taskNoticeTime, workplaceTime, type DeliveryDirectory, type DeliveryTask, type TaskNotice } from "@/lib/delivery";
import { accessRequest } from "@/lib/serverAccess";
import { useWorkspace } from "@/lib/workspace";
import { TodayHeader } from "./TodayHeader";
const summaryIcons = { all: ClipboardList, assigned: UserRoundCheck, created: ClipboardList, day: CalendarDays,
  progress: Loader, completed: CircleCheck, overdue: CircleAlert };

export function EmployeeToday() {
  const { user } = useWorkspace();
  const tasks = useQuery({
    queryKey: ["delivery", user.id, true],
    queryFn: () => accessRequest<DeliveryDirectory>("/api/delivery?view=mine"),
    refetchInterval: 120_000,
  });
  const recent = useQuery({
    queryKey: ["task-inbox", user.id],
    queryFn: () => accessRequest<TaskNotice[]>("/api/inbox"),
    refetchInterval: 120_000,
  });
  const clock = workplaceTime();
  const items = tasks.data?.tasks ?? [];
  const overdue = items.filter(task => matchesTask(task, "overdue", clock));
  const upcoming = items.filter(task => task.assignedToMe && task.status !== "Complete" && !matchesTask(task, "overdue", clock)).slice(0, 6);
  const attention = items.filter(task => matchesTask(task, "overdue", clock) || matchesTask(task, "day", clock));
  const list = (rows: DeliveryTask[]) => <ul className="divide-y divide-line">{rows.slice(0, 6).map(task => <li key={task.id} className="py-3">
    <WorkspaceLink href={"/my-tasks?task=" + task.id} className="font-medium hover:underline">{task.title}</WorkspaceLink>
    <p className="text-sm text-muted">Due {task.dueOn}{task.dueTime && " at " + task.dueTime + " IST"}</p>
  </li>)}</ul>;
  return <>
    <TodayHeader count={attention.length} loading={tasks.isPending || tasks.isError} />
    {tasks.isPending && <p role="status">Loading your tasks…</p>}
    {tasks.isError && <p role="alert">Tasks could not be loaded. <button type="button" onClick={() => void tasks.refetch()}>Retry</button></p>}
    {tasks.data && <>
      {!!tasks.data.projects.length && <WorkspaceLink href="/my-tasks?create=1" className="button primary mb-4">
        <Plus size={16} aria-hidden="true" /> Quick Create Task
      </WorkspaceLink>}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {taskFilters.filter(item => item.id !== "all").map(item => {
          const Icon = summaryIcons[item.id];
          return <WorkspaceLink key={item.id} href={"/my-tasks?filter=" + item.id}
          className="surface grid gap-1 p-4 hover:border-accent focus-visible:outline focus-visible:outline-2">
          <Icon size={16} className={item.id === "overdue" ? "text-red-700" : item.id === "completed" ? "text-emerald-700" : "text-accent"} aria-hidden="true" />
          <span className="text-sm text-secondary">{item.label}</span>
          <strong className="text-2xl">{items.filter(task => matchesTask(task, item.id, clock)).length}</strong>
        </WorkspaceLink>;})}
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        <section className="surface p-5"><h2>Overdue tasks</h2>{overdue.length ? list(overdue) : <p className="mt-3 text-sm text-muted">No overdue tasks.</p>}</section>
        <section className="surface p-5"><h2>Upcoming deadlines</h2>{upcoming.length ? list(upcoming) : <p className="mt-3 text-sm text-muted">No upcoming deadlines.</p>}</section>
        <section className="surface p-5"><h2>Recent activity</h2>
          {recent.isError ? <p>Activity could not be loaded.</p> : recent.isPending ? <p>Loading activity…</p> :
            recent.data?.length ? <ul className="divide-y divide-line">{recent.data.slice(0, 6).map(item => <li key={item.id} className="py-3">
              <WorkspaceLink href={"/my-tasks?task=" + item.taskId} className="font-medium hover:underline">{item.title}</WorkspaceLink>
              <p className="text-sm text-muted">{item.event} · {item.sender ?? "Sender unavailable"} · {taskNoticeTime.format(new Date(item.createdAt))} IST</p>
            </li>)}</ul> : <p className="mt-3 text-sm text-muted">No recent activity.</p>}
        </section>
      </div>
    </>}
  </>;
}
