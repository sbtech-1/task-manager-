import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { Project } from "@/types";
import { CreateTaskButton } from "@/components/tasks/CreateTaskButton";
import { PageHeader } from "@/components/layout/PageHeader";
export function ProjectHeader({
  project,
  client,
}: {
  project: Project;
  client?: string;
}) {
  return (
    <>
      <Link
        href="/projects"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:underline"
      >
        <ChevronLeft size={20} /> All projects
      </Link>
      <PageHeader
        title={project.name}
        description={[client, project.department].filter(Boolean).join(" · ")}
      >
        <CreateTaskButton projectId={project.id} />
      </PageHeader>
    </>
  );
}
