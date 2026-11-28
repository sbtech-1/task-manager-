"use client";
import { useState } from "react";
import { Download } from "lucide-react";
import { useWorkspace } from "@/lib/workspace";
import { isOverdue } from "@/lib/dates";
import { departments } from "@/lib/constants";
import { filterTasks, initialFilters } from "@/lib/filters";
import { exportCsv } from "@/lib/csv";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { TaskFilters } from "@/components/tasks/TaskFilters";
import {
  ReportTable,
  reportColumns,
  reportValues,
  type ReportRow,
} from "./ReportTable";
export function ReportsPage() {
  const { data } = useWorkspace();
  const [filters, setFilters] = useState(initialFilters);
  const [project, setProject] = useState("");
  const [department, setDepartment] = useState("");
  const [group, setGroup] = useState<"Project" | "Client">("Project");
  const tasks = filterTasks(data.tasks, data.projects, filters).filter(
    (task) =>
      (!project || task.projectId === project) &&
      (!department || task.department === department),
  );
  const rows: ReportRow[] = (group === "Project" ? data.projects : data.clients)
    .map((item) => {
      const matching = tasks.filter((task) =>
        group === "Project"
          ? task.projectId === item.id
          : data.projects.some(
              (project) =>
                project.id === task.projectId && project.clientId === item.id,
            ),
      );
      return {
        id: item.id,
        name: item.name,
        total: matching.length,
        todo: matching.filter((task) => task.status === "To Do").length,
        progress: matching.filter((task) => task.status === "In Progress")
          .length,
        review: matching.filter((task) => task.status === "Review").length,
        complete: matching.filter((task) => task.status === "Complete").length,
        overdue: matching.filter((task) => isOverdue(task)).length,
      };
    })
    .filter((row) => row.total);
  return (
    <>
      <PageHeader
        title="Reports"
        description="Summarize task delivery by project or client."
      >
        <Button
          disabled={!rows.length}
          onClick={() =>
            exportCsv("sellers-buddy-task-report.csv", [
              [group, ...reportColumns],
              ...rows.map((row) => [row.name, ...reportValues(row)]),
            ])
          }
        >
          <Download size={21} /> Export CSV
        </Button>
      </PageHeader>
      <div className="surface mb-5 flex flex-wrap items-end gap-3 p-4">
        <TaskFilters value={filters} onChange={setFilters} report />
        <label>
          Project
          <select
            value={project}
            onChange={(event) => setProject(event.target.value)}
          >
            <option value="">All projects</option>
            {data.projects.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Department
          <select
            value={department}
            onChange={(event) => setDepartment(event.target.value)}
          >
            <option value="">All departments</option>
            {departments.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label>
          Group by
          <select
            value={group}
            onChange={(event) =>
              setGroup(event.target.value === "Client" ? "Client" : "Project")
            }
          >
            <option>Project</option>
            <option>Client</option>
          </select>
        </label>
        <Button
          onClick={() => {
            setFilters(initialFilters);
            setProject("");
            setDepartment("");
          }}
        >
          Clear filters
        </Button>
      </div>
      <ReportTable group={group} rows={rows} />
    </>
  );
}
