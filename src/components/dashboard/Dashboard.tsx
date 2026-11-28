"use client";
import Link from "next/link";
import { CircleAlert, CircleCheck, Clock, ListTodo } from "lucide-react";
import { useWorkspace } from "@/lib/workspace";
import { displayDate, isOverdue } from "@/lib/dates";
import { PageHeader } from "@/components/layout/PageHeader";
import { DueDate } from "@/components/common/DueDate";
import { EmptyState } from "@/components/common/EmptyState";
import { StatCard } from "./StatCard";
import { TasksByProjectChart } from "./TasksByProjectChart";
import { RecentActivityFeed } from "./RecentActivityFeed";
import { TeamProgressList } from "./TeamProgressList";
export function Dashboard() {
  const { data, user, role } = useWorkspace();
  const admin = role === "Admin";
  const tasks = admin
    ? data.tasks
    : data.tasks.filter((task) => task.assigneeIds.includes(user.id));
  const overdue = tasks
    .filter((task) => isOverdue(task))
    .sort((a, b) => a.due.localeCompare(b.due));
  return (
    <>
      <PageHeader
        title={
          admin ? "Workspace overview" : `Welcome, ${user.name.split(" ")[0]}`
        }
        description={
          admin
            ? "Track task delivery across teams, projects, and clients."
            : "Review your assignments and upcoming work."
        }
      >
        <time
          className="chip border border-line bg-paper"
          dateTime={new Date().toISOString()}
        >
          {displayDate(new Date().toISOString(), "EEEE, MMM d")}
        </time>
      </PageHeader>
      <div className="figure-band mb-6">
        <StatCard label="Total tasks" value={tasks.length} icon={ListTodo} />
        <StatCard
          label="In progress"
          value={tasks.filter((task) => task.status === "In Progress").length}
          icon={Clock}
        />
        <StatCard
          label="Completed"
          value={tasks.filter((task) => task.status === "Complete").length}
          icon={CircleCheck}
          variant="success"
        />
        <StatCard
          label="Overdue"
          value={overdue.length}
          icon={CircleAlert}
          variant="overdue"
        />
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        {admin && (
          <>
            <TasksByProjectChart
              title="Tasks by project"
              items={data.projects}
              tasks={tasks}
              groupBy={(task) => task.projectId}
            />
            <TasksByProjectChart
              title="Tasks by client"
              items={data.clients}
              tasks={tasks}
              groupBy={(task) =>
                data.projects.find((item) => item.id === task.projectId)
                  ?.clientId
              }
            />
          </>
        )}
        {role === "Manager" && (
          <TeamProgressList
            users={data.users.filter((item) => item.managerId === user.id)}
            tasks={data.tasks}
          />
        )}
        <section className="dashboard-section">
          <h2>Needs attention</h2>
          {!overdue.length ? (
            <EmptyState title="No overdue tasks" />
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {overdue.slice(0, 5).map((task) => (
                <li
                  key={task.id}
                  className="flex justify-between gap-4 py-3 text-sm"
                >
                  <Link
                    className="font-medium hover:underline"
                    href={"/tasks/" + task.id}
                  >
                    {task.title}
                  </Link>
                  <DueDate task={task} />
                </li>
              ))}
            </ul>
          )}
        </section>
        <RecentActivityFeed
          entries={data.activity
            .filter((item) => tasks.some((task) => task.id === item.taskId))
            .slice(0, 5)}
          tasks={tasks}
          users={data.users}
        />
      </div>
    </>
  );
}
