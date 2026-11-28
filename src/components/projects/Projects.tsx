"use client";
import { useWorkspace } from "@/lib/workspace";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/common/EmptyState";
import { ProjectCard } from "./ProjectCard";
export function Projects() {
  const { data } = useWorkspace();
  return (
    <>
      <PageHeader
        title="Projects"
        description="Track client work across departments."
      />
      {!data.projects.length ? (
        <EmptyState title="No projects yet" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data.projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              client={
                data.clients.find((client) => client.id === project.clientId)
                  ?.name
              }
              tasks={data.tasks.filter((task) => task.projectId === project.id)}
            />
          ))}
        </div>
      )}
    </>
  );
}
