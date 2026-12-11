"use client";

import { useState, type FormEvent } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { deliveryPriorities, deliveryStatuses, matchesTask, taskFilters, workplaceTime, type DeliveryDirectory, type DeliveryTask, type TaskComment } from "@/lib/delivery";
import { accessRequest } from "@/lib/serverAccess";
import { useWorkspace } from "@/lib/workspace";

export function DeliveryWorkspace({ mine = false }: { mine?: boolean }) {
  const { can, user } = useWorkspace();
  const params = useSearchParams();
  const router = useRouter();
  const cache = useQueryClient();
  const key = ["delivery", user.id];
  const query = useQuery({
    queryKey: [...key, mine],
    queryFn: () => accessRequest<DeliveryDirectory | null>("/api/delivery" + (mine ? "?view=mine" : "")),
  });
  const mutation = useMutation({
    mutationFn: (body: Record<string, unknown>) => accessRequest("/api/delivery", "POST", body),
    onSuccess: () => cache.invalidateQueries({ queryKey: key }),
  });
  const [adding, setAdding] = useState<string>();
  const [thread, setThread] = useState<{ id: string; route: string }>();
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("deadline");
  const [notice, setNotice] = useState("");
  const [cancelQuick, setCancelQuick] = useState<string>();
  const [copy, setCopy] = useState<DeliveryTask>();
  const filter = params.get("filter") ?? "all";
  const taskRoute = params.toString();
  const activeForm = adding || (mine && params.get("create") === "1" && cancelQuick !== taskRoute ? "new" : undefined);
  const openTask = thread?.route === taskRoute ? thread.id : params.get("task") ?? undefined;
  const [reply, setReply] = useState<TaskComment>();
  const comments = useQuery({
    queryKey: [...key, "discussion", openTask],
    queryFn: () => accessRequest<TaskComment[]>("/api/delivery?taskId=" + openTask),
    enabled: !!openTask && !!query.data?.tasks.some(task => task.id === openTask),
  });
  const history = useQuery({
    queryKey: [...key, "history", openTask],
    queryFn: () => accessRequest<{ event: string; createdAt: string }[]>("/api/delivery?view=history&taskId=" + openTask),
    enabled: !!openTask && !!query.data?.tasks.some(task => task.id === openTask),
  });
  const directory = query.data;
  const clock = workplaceTime();
  const canCreate = can("Tasks:Create") && can("Tasks:Assign") && !!directory?.projects.length && !!directory.employees.length;

  function assign(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    const fields = new FormData(event.currentTarget);
    mutation.mutate({
      action: "task", projectId: fields.get("projectId"), title: fields.get("title"),
      assigneeId: fields.get("assigneeId"), dueOn: fields.get("dueOn"),
      description: fields.get("description"), notes: fields.get("notes"), priority: fields.get("priority"),
      status: fields.get("status"), dueTime: fields.get("dueTime"), driveUrl: fields.get("driveUrl"),
    }, { onSuccess: () => { setAdding(undefined); setCancelQuick(taskRoute); setCopy(undefined); setNotice("Task saved."); } });
  }

  function taskList(tasks: DeliveryTask[]) {
    if (!tasks.length) return <p className="text-sm text-muted">No tasks assigned yet.</p>;
    return <ul className="divide-y divide-line">{tasks.map(task => (
      <li key={task.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
        <div>
          <button type="button" className="text-left font-medium hover:underline" onClick={() => {
            setThread({ id: openTask === task.id ? "" : task.id, route: taskRoute }); setReply(undefined);
          }}>{task.title}</button>
          <p className="mt-1 text-xs text-muted">{task.clientName} · {task.service} ·
            <span className={task.priority === "Urgent" || task.priority === "High" ? "ml-1 font-semibold text-red-700" : "ml-1"}>{task.priority} priority</span></p>
          <p className="mt-1 text-xs text-muted">Created by {task.creatorName} · Assigned to {task.assigneeName} · <span className={
            task.status !== "Complete" && (task.dueOn < clock.day || (task.dueOn === clock.day && task.dueTime && task.dueTime < clock.time))
              ? "font-semibold text-red-700" : undefined}>Due {task.dueOn}{task.dueTime && " at " + task.dueTime + " IST"}</span></p>
        </div>
        {task.assignedToMe || (!mine && can("Tasks:Edit")) ? (
          <select aria-label={"Status for " + task.title} value={task.status} disabled={mutation.isPending}
            className={task.status === "Complete" ? "font-semibold !text-emerald-700" : task.status === "In Progress" ? "font-semibold !text-blue-700" : undefined}
            onChange={event => mutation.mutate({ action: "status", taskId: task.id, previous: task.status, status: event.target.value })}>
            {deliveryStatuses.map(status => <option key={status}>{status}</option>)}
          </select>
        ) : <span className={`chip ${task.status === "Complete" ? "!text-emerald-700" : task.status === "In Progress" ? "!text-blue-700" : ""}`}>{task.status}</span>}
        <Button type="button" onClick={() => { setThread({ id: openTask === task.id ? "" : task.id, route: taskRoute }); setReply(undefined); }}>Task details</Button>
        {openTask === task.id && <div className="w-full space-y-3">
          {task.description && <p className="whitespace-pre-wrap break-words">{task.description}</p>}
          {task.notes && <p className="whitespace-pre-wrap break-words text-sm">Notes · {task.notes}</p>}
          {task.driveUrl && <a href={task.driveUrl} target="_blank" rel="noopener noreferrer" className="text-sm underline">Open task attachment</a>}
          {!!task.createdByMe && canCreate && <form className="flex flex-wrap items-end gap-2" onSubmit={event => {
            event.preventDefault();
            const fields = new FormData(event.currentTarget);
            mutation.mutate({ action: "reassign", taskId: task.id, assigneeId: fields.get("assigneeId") });
          }}>
            <label>Reassign to<select name="assigneeId" defaultValue="" required><option value="" disabled>Select assignee</option>
              {directory?.employees.map(employee => <option key={employee.id} value={employee.id}>{employee.name} · {employee.role} · {employee.employeeId}</option>)}
            </select></label>
            <Button type="submit" disabled={mutation.isPending}>Save assignee</Button>
          </form>}
          {canCreate && directory?.projects.some(project => project.id === task.projectId) && <Button type="button" onClick={() => {
            setCopy(task); setAdding(task.projectId);
          }}>Copy task</Button>}
          {mine && <Button type="button" onClick={event => {
            const url = new URL("/my-tasks", window.location.origin);
            url.searchParams.set("task", task.id);
            const button = event.currentTarget;
            void navigator.clipboard.writeText(url.href).then(() => { button.textContent = "Link copied"; }).catch(() => { button.textContent = "Could not copy link"; });
          }}>Copy internal link</Button>}
          {comments.isError && <p role="alert">Discussion could not be loaded.</p>}
          {!!history.data?.length && <details><summary>Activity history</summary><ul className="text-sm text-muted">
            {history.data.map(item => <li key={item.createdAt + item.event}>{item.event} · {new Date(item.createdAt).toLocaleString()}</li>)}
          </ul></details>}
          <ul className="space-y-2">{comments.data?.map(comment => <li key={comment.id} className={comment.parentId ? "pl-4" : undefined}>
            <p className="text-sm font-semibold">{comment.author}</p>
            <p className="whitespace-pre-wrap break-words text-sm">{comment.body}</p>
            {comment.driveUrl && <a href={comment.driveUrl} target="_blank" rel="noopener noreferrer" className="text-sm underline">Open Drive attachment</a>}
            <button className="ml-2 text-sm underline" type="button" onClick={() => setReply(comment)}>Reply</button>
          </li>)}</ul>
          <form className="space-y-2" onSubmit={event => {
            event.preventDefault();
            const form = event.currentTarget;
            const fields = new FormData(form);
            mutation.mutate({ action: "comment", taskId: task.id, body: fields.get("body"),
              parentId: reply?.id, driveUrl: fields.get("driveUrl") },
            { onSuccess: () => { form.reset(); setReply(undefined); } });
          }}>
            {reply && <p>Replying to {reply.author} <button className="underline" type="button" onClick={() => setReply(undefined)}>Cancel</button></p>}
            <label>Comment<textarea name="body" required maxLength={4000} /></label>
            <label>Drive attachment link<input name="driveUrl" type="url" maxLength={2048} /></label>
            <Button type="submit" disabled={mutation.isPending}>Post {reply ? "reply" : "comment"}</Button>
          </form>
        </div>}
      </li>
    ))}</ul>;
  }

  return (
    <div className="space-y-5">
      <header className="rounded-[1.25rem] bg-[#142039] p-6 text-white">
        <h1 className="text-3xl font-semibold !text-white">{mine ? "My Tasks" : "Projects"}</h1>
        <p className="mt-2 text-sm text-slate-200">{mine ? "Review your deadlines and update your progress." : "Assign work and track delivery for activated services."}</p>
      </header>
      {query.isPending && <p role="status">Loading work…</p>}
      {(query.isError || directory === null) && <p role="alert">Work could not be loaded. <Button onClick={() => query.refetch()}>Retry</Button></p>}
      {mutation.error && <p role="alert" className="text-sm text-overdue">{mutation.error.message}. <Button onClick={() => query.refetch()}>Refresh</Button></p>}
      {notice && <p role="status" className="text-emerald-700">{notice}</p>}
      {!mine && !!directory?.unplanned?.length && <section className="surface space-y-2 p-5">
        <h2>Activated services ready for a project</h2>
        {directory.unplanned.map(item => <div key={item.activationId} className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2">
          <span>{item.clientName} · {item.service}</span>
          <Button className="primary" disabled={mutation.isPending} onClick={() => mutation.mutate(
            { action: "project", activationId: item.activationId }, { onSuccess: () => setNotice("Project created.") }
          )}>Create project</Button>
        </div>)}
      </section>}
      {canCreate && !activeForm && <Button className="primary" type="button" onClick={() => { setNotice(""); setCopy(undefined); setAdding("new"); }}>Create Task</Button>}
      {canCreate && activeForm && directory && <form key={copy?.id ?? activeForm} onSubmit={assign} className="surface grid items-end gap-3 p-5 sm:grid-cols-2">
        <p className="text-sm text-muted sm:col-span-2">* Required fields</p>
        <label>Task title *<input name="title" required minLength={2} maxLength={140} defaultValue={copy?.title} /></label>
        <label>Project *<select name="projectId" required defaultValue={activeForm === "new" ? "" : activeForm}>
          <option value="" disabled>Select project</option>
          {directory.projects.map(project => <option key={project.id} value={project.id}>{project.clientName} · {project.service}</option>)}
        </select></label>
        <label>Task description<textarea name="description" maxLength={4000} defaultValue={copy?.description} /></label>
        <label>Assign To *<select name="assigneeId" required defaultValue="">
          <option value="" disabled>Select assignee</option>
          {directory.employees.map(employee => <option key={employee.id} value={employee.id}>{employee.name} · {employee.role} · {employee.employeeId}</option>)}
        </select></label>
        <label>Priority<select name="priority" defaultValue={copy?.priority ?? "Medium"}>{deliveryPriorities.map(priority => <option key={priority}>{priority}</option>)}</select></label>
        <label>Status<select name="status">{deliveryStatuses.map(status => <option key={status}>{status}</option>)}</select></label>
        <label>Due date *<input name="dueOn" type="date" required defaultValue={copy?.dueOn} /></label>
        <label>Due time (IST)<input name="dueTime" type="time" defaultValue={copy?.dueTime} /></label>
        <label>Additional notes<textarea name="notes" maxLength={4000} defaultValue={copy?.notes} /></label>
        <label>Manual Drive attachment link<input name="driveUrl" type="url" maxLength={2048} defaultValue={copy?.driveUrl} /></label>
        <div className="flex gap-2">
          <Button className="primary" type="submit" disabled={mutation.isPending}>Save task</Button>
          <Button type="button" onClick={() => { setAdding(undefined); setCancelQuick(taskRoute); setCopy(undefined); }}>Cancel</Button>
        </div>
      </form>}
      {directory && (mine ? <section className="surface space-y-3 p-5">
        <label>Search tasks<input type="search" value={search} onChange={event => setSearch(event.target.value)} /></label>
        <label>Sort tasks<select value={sort} onChange={event => setSort(event.target.value)}>
          <option value="deadline">Deadline</option><option value="priority">Priority</option><option value="created">Creation date</option>
        </select></label>
        <div className="flex flex-wrap gap-2">{taskFilters.map(item => <Button key={item.id} type="button" aria-pressed={filter === item.id}
          className={filter === item.id ? "!border-[#B74916] !bg-[#FFF4EB]" : undefined}
          onClick={() => { router.replace("/my-tasks?filter=" + item.id, { scroll: false }); setThread(undefined); }}>{item.label} ({directory.tasks.filter(task => matchesTask(task, item.id, clock)).length})</Button>)}</div>
        {taskList(directory.tasks.filter(task => (task.id === openTask || matchesTask(task, filter, clock)) &&
          [task.title, task.clientName, task.service, task.assigneeName, task.creatorName].join(" ").toLowerCase().includes(search.trim().toLowerCase()))
          .sort((a, b) => sort === "priority" ? deliveryPriorities.indexOf(b.priority) - deliveryPriorities.indexOf(a.priority) :
            sort === "created" ? (b.createdAt ?? "").localeCompare(a.createdAt ?? "") :
              (a.dueOn + a.dueTime).localeCompare(b.dueOn + b.dueTime)))}
      </section> :
        directory.projects.length ? directory.projects.map(project => {
          const tasks = directory.tasks.filter(task => task.projectId === project.id);
          const completed = tasks.filter(task => task.status === "Complete").length;
          const team = [...new Set([...(project.team ?? []).map(member => member.name),
            ...tasks.flatMap(task => [task.creatorName, task.assigneeName])])];
          return <section key={project.id} id={project.id} className="surface space-y-4 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><h2>{project.clientName} · {project.service}</h2><p className="text-xs text-muted">Project status · {project.status}{project.deadline && " · Due " + project.deadline}</p>
                <p className="text-xs text-muted">{completed} of {tasks.length} visible tasks completed · {tasks.length - completed} pending</p></div>
              {can("Tasks:View") && can("Tasks:Create") && can("Tasks:Assign") && directory.employees.length > 0 &&
                <Button className="primary" onClick={() => setAdding(adding === project.id ? undefined : project.id)}>
                  {adding === project.id ? "Cancel" : "Create Task"}
                </Button>}
            </div>
            <div className="space-y-2 text-sm text-muted">
              <label className="block">Progress for tasks you can view
                <progress className="block w-full accent-[#287449]" max={tasks.length || 1} value={completed} />
              </label>
              <p>Team on visible tasks · {team.join(", ") || "No team members listed"}</p>
              {!!project.canManage && can("Projects:Edit") && can("Tasks:Assign") && <form className="flex flex-wrap items-end gap-2" onSubmit={event => {
                event.preventDefault();
                const form = event.currentTarget;
                mutation.mutate({ action: "team", projectId: project.id, employeeId: new FormData(form).get("employeeId") },
                  { onSuccess: () => form.reset() });
              }}>
                <label>Add project teammate<select name="employeeId" defaultValue="" required>
                  <option value="" disabled>Select teammate</option>
                  {directory.employees.filter(employee => !(project.team ?? []).some(member => member.id === employee.id)).map(employee =>
                    <option key={employee.id} value={employee.id}>{employee.name} · {employee.role}</option>)}
                </select></label>
                <Button type="submit" disabled={mutation.isPending}>Add to team</Button>
              </form>}
              {project.driveUrl && /^https:\/\/(drive|docs)\.google\.com\//.test(project.driveUrl) &&
                <a href={project.driveUrl} target="_blank" rel="noopener noreferrer" className="underline">Open project Drive link</a>}
              {!!project.canManage && can("Projects:Edit") && <form className="flex flex-wrap items-end gap-2" onSubmit={event => {
                event.preventDefault();
                const fields = new FormData(event.currentTarget);
                mutation.mutate({ action: "project-link", projectId: project.id, driveUrl: fields.get("driveUrl") });
              }}>
                <label>Project Drive link<input name="driveUrl" type="url" maxLength={2048} defaultValue={project.driveUrl ?? ""} /></label>
                <Button type="submit" disabled={mutation.isPending}>Save link</Button>
              </form>}
            </div>
            {can("Tasks:View") && taskList(tasks)}
          </section>;
        }) : <p className="surface p-5 text-sm text-muted">No projects yet. Create a project from an active service in Billing &amp; Activation.</p>)}
    </div>
  );
}
