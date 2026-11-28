import type { Project, Task } from "@/types";
import { displayDate } from "./dates";
export const initialFilters = {
  assignee: "",
  status: "",
  client: "",
  from: "",
  to: "",
};
export type Filters = typeof initialFilters;
export function filterTasks(
  tasks: Task[],
  projects: Project[],
  filters: Filters,
) {
  return tasks.filter((task) => {
    const due = displayDate(task.due, "yyyy-MM-dd");
    return (
      (!filters.assignee || task.assigneeIds.includes(filters.assignee)) &&
      (!filters.status || task.status === filters.status) &&
      (!filters.client ||
        projects.some(
          (project) =>
            project.id === task.projectId &&
            project.clientId === filters.client,
        )) &&
      (!filters.from || due >= filters.from) &&
      (!filters.to || due <= filters.to)
    );
  });
}
