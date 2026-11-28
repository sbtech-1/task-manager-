"use client";
import Link from "next/link";
import { useState } from "react";
import { useWorkspace } from "@/lib/workspace";
import { filterTasks, initialFilters } from "@/lib/filters";
import { EmptyState } from "@/components/common/EmptyState";
import { ProgressBar } from "@/components/common/ProgressBar";
import { TaskFilters } from "@/components/tasks/TaskFilters";
import { TaskListTable } from "@/components/tasks/TaskListTable";
import { TaskBoard } from "@/components/tasks/TaskBoard";
import { TaskDetailPanel } from "@/components/tasks/TaskDetailPanel";
import { TaskCalendar } from "@/components/tasks/TaskCalendar";
import { ProjectHeader } from "./ProjectHeader";
import { ProjectTabs, type ProjectView } from "./ProjectTabs";
export function ProjectDetail({ id }: { id: string }) {
  const { data } = useWorkspace();
  const [taskId, setTaskId] = useState<string>();
  const [view, setView] = useState<ProjectView>("list");
  const [filters, setFilters] = useState(initialFilters);
  const project = data.projects.find((item) => item.id === id);
  if (!project)
    return (
      <>
        <EmptyState title="Project not found" />
        <Link href="/projects" className="button">
          Back to projects
        </Link>
      </>
    );
  const all = data.tasks.filter((task) => task.projectId === id);
  const tasks = filterTasks(all, data.projects, filters);
  const completed = all.filter((task) => task.status === "Complete").length;
  return (
    <>
      <ProjectHeader
        project={project}
        client={
          data.clients.find((client) => client.id === project.clientId)?.name
        }
      />
      <ProjectTabs view={view} onChange={setView}>
        {view !== "overview" && (
          <div className="surface mb-4 flex flex-wrap items-end gap-3 p-4">
            <TaskFilters value={filters} onChange={setFilters} />
          </div>
        )}
        {view === "list" && <TaskListTable tasks={tasks} onOpen={setTaskId} />}
        {view === "board" && <TaskBoard tasks={tasks} onOpen={setTaskId} />}
        {view === "calendar" && (
          <TaskCalendar tasks={tasks} onOpen={setTaskId} />
        )}
        {view === "overview" && (
          <section className="surface max-w-2xl space-y-4 p-5">
            <h2>About this project</h2>
            <p className="text-sm text-muted">{project.description}</p>
            <p className="text-sm font-medium">
              {completed} of {all.length} tasks complete
            </p>
            <ProgressBar
              value={
                all.length ? Math.round((completed / all.length) * 100) : 0
              }
            />
          </section>
        )}
      </ProjectTabs>
      {taskId && (
        <TaskDetailPanel id={taskId} onClose={() => setTaskId(undefined)} />
      )}
    </>
  );
}
