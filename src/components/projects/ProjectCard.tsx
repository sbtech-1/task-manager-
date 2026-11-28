import Link from "next/link";
import { ArrowUpRight, FolderKanban } from "lucide-react";
import type { Project, Task } from "@/types";
import { ProgressBar } from "@/components/common/ProgressBar";
export function ProjectCard({
  project,
  client,
  tasks,
}: {
  project: Project;
  client?: string;
  tasks: Task[];
}) {
  const completed = tasks.filter((task) => task.status === "Complete").length;
  return (
    <Link
      href={"/projects/" + project.id}
      className="surface block p-5 hover:border-muted"
    >
      <div className="mb-4 flex justify-between">
        <span className="rounded-lg bg-soft p-2.5 text-sidebar">
          <FolderKanban size={22} />
        </span>
        <ArrowUpRight size={21} className="text-muted" />
      </div>
      <h2>{project.name}</h2>
      <p className="mt-1 text-xs text-muted">
        {client} · {project.department}
      </p>
      <p className="my-4 text-sm text-muted">{project.description}</p>
      <p className="mb-2 text-xs font-semibold">
        {completed} of {tasks.length} tasks complete
      </p>
      <ProgressBar
        value={tasks.length ? Math.round((completed / tasks.length) * 100) : 0}
      />
    </Link>
  );
}
