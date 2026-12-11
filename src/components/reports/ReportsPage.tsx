"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { useWorkspace } from "@/lib/workspace";
import { isOverdue } from "@/lib/dates";
import { departments } from "@/lib/constants";
import { filterTasks, initialFilters } from "@/lib/filters";
import { exportCsv } from "@/lib/csv";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { accessRequest, serverAccessEnabled } from "@/lib/serverAccess";
import type { WorkspaceReport } from "@/lib/reports";
import { TaskFilters } from "@/components/tasks/TaskFilters";
import {
  ReportTable,
  reportColumns,
  reportValues,
  type ReportRow,
} from "./ReportTable";
export function ReportsPage() {
  return serverAccessEnabled ? <DatabaseReports /> : <WorkspaceTaskReports />;
}

const reportGroups = ["Project", "Client", "Employee"] as const;
const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

function DatabaseReports() {
  const { user } = useWorkspace();
  const [group, setGroup] = useState<(typeof reportGroups)[number]>("Project");
  const report = useQuery({
    queryKey: ["reports", user.id, group],
    queryFn: () => accessRequest<WorkspaceReport>(`/api/reports?group=${group}`),
    staleTime: 30_000,
  });
  const data = report.data;
  const billing = data?.billing;
  return (
    <>
      <PageHeader title="Reports" description="Review sales, delivery and billing across the workspace.">
        <Button disabled={!data?.tasks.length} onClick={() => data && exportCsv("sellers-buddy-task-report.csv", [
          [group, ...reportColumns],
          ...data.tasks.map(row => [row.name, ...reportValues(row)]),
        ])}>
          <Download size={21} /> Export tasks CSV
        </Button>
      </PageHeader>
      <label className="mb-4 block">
        Group tasks by
        <select value={group} onChange={event => {
          const selected = reportGroups.find(value => value === event.target.value);
          if (selected) setGroup(selected);
        }}>
          {reportGroups.map(value => <option key={value}>{value}</option>)}
        </select>
      </label>
      {report.isPending ? <p role="status">Loading reports…</p> : !data || report.isError ? (
        <div className="surface p-4">
          <p role="alert">{report.error?.message ?? "Sign in to view reports."}</p>
          <Button onClick={() => report.refetch()}>Try again</Button>
        </div>
      ) : (
        <div className="grid gap-4">
          <section className="surface p-4">
            <h2>Workspace totals</h2>
            <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div><dt>Leads</dt><dd>{data.leads.reduce((total, item) => total + item.count, 0)}</dd></div>
              <div><dt>Clients</dt><dd>{data.totals.clients}</dd></div>
              <div><dt>Projects</dt><dd>{data.totals.projects}</dd></div>
              <div><dt>Tasks</dt><dd>{data.totals.tasks}</dd></div>
            </dl>
          </section>
          <section className="surface p-4">
            <h2>Leads by status</h2>
            {data.leads.length ? <dl className="mt-3 flex flex-wrap gap-6">
              {data.leads.map(row => <div key={row.status}><dt>{row.status}</dt><dd>{row.count}</dd></div>)}
            </dl> : <EmptyState title="No leads recorded yet" />}
          </section>
          {billing && <section className="surface p-4">
            <h2>Billing summary</h2>
            <dl className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-5">
              <div><dt>Received</dt><dd>{currency.format(billing.received / 100)}</dd></div>
              <div><dt>Outstanding</dt><dd>{currency.format(billing.outstanding / 100)}</dd></div>
              <div><dt>Overdue</dt><dd>{currency.format(billing.overdue / 100)}</dd></div>
              <div><dt>Payments</dt><dd>{billing.payments}</dd></div>
              <div><dt>Invoices</dt><dd>{billing.invoices}</dd></div>
            </dl>
          </section>}
          <ReportTable group={group} rows={data.tasks} />
        </div>
      )}
    </>
  );
}

function WorkspaceTaskReports() {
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
