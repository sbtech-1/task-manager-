"use client";
import { Building2, ClipboardList, Clock, PackageCheck } from "lucide-react";
import { useWorkspace } from "@/lib/workspace";
import { inSection } from "@/lib/sectionData";
import { sectionById, type OperatingSection } from "@/lib/sections";
import { displayDate, isOverdue } from "@/lib/dates";
import { PageHeader } from "@/components/layout/PageHeader";
import { WorkspaceLink } from "@/components/layout/WorkspaceLink";
import { StatCard } from "@/components/dashboard/StatCard";
import { DueDate } from "@/components/common/DueDate";
import { EmptyState } from "@/components/common/EmptyState";
import { PaymentsRenewals } from "./PaymentsRenewals";
import { needsAttention } from "@/components/clients/ClientSignals";
import { daysRemaining } from "@/lib/renewals";
import { PaymentAlerts } from "@/components/inbox/PaymentAlerts";
import { ServiceOverview } from "./ServiceOverview";
import { serverAccessEnabled } from "@/lib/serverAccess";
export function SectionDashboard({ section }: { section: OperatingSection }) {
  const { accessRole, can } = useWorkspace();
  if (serverAccessEnabled && section === "service" && accessRole?.id !== "Admin" && accessRole?.id !== "User" &&
    can("Onboarding:Edit") && can("Projects:View")) return <ServiceOverview />;
  return <ExistingSectionDashboard section={section} />;
}
function ExistingSectionDashboard({ section }: { section: OperatingSection }) {
  const { data } = useWorkspace();
  const service = section === "service";
  const tasks = data.tasks.filter((task) => inSection(task, section));
  const overdue = tasks
    .filter((task) => isOverdue(task))
    .sort((a, b) => a.due.localeCompare(b.due));
  const clients = [...data.clients].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
  const relevant = clients.filter((client) =>
    service ? client.status !== "Live" : !!client.bundle,
  );
  return (
    <>
      <PageHeader
        title={sectionById(section).label + " dashboard"}
        description={
          service
            ? "Monitor onboarding and service work across client accounts."
            : "Track service bundles, billing tasks, and marketplace activation."
        }
      />
      <div className="figure-band mb-6">
        <StatCard
          label={service ? "Clients onboarding" : "Clients with bundles"}
          value={relevant.length}
          icon={Building2}
        />
        <StatCard
          label={
            service ? "Open service tasks" : "Open billing & activation tasks"
          }
          value={tasks.filter((task) => task.status !== "Complete").length}
          icon={ClipboardList}
        />
        <StatCard
          label="Completed tasks"
          value={tasks.filter((task) => task.status === "Complete").length}
          icon={PackageCheck}
          variant="success"
        />
        <StatCard
          label="Overdue tasks"
          value={overdue.length}
          icon={Clock}
          variant="overdue"
        />
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <section className="dashboard-section xl:order-2">
          <h2>{service ? "Recent onboarding" : "Service bundle dates"}</h2>
          {relevant.length ? (
            <ul className="mt-3 divide-y divide-line">
              {relevant.slice(0, 5).map((client) => (
                <li
                  key={client.id}
                  className="flex justify-between gap-3 py-3 text-sm"
                >
                  <WorkspaceLink
                    href={"/clients/" + client.id}
                    label={client.name}
                    className="font-semibold hover:underline"
                  >
                    {client.name}
                  </WorkspaceLink>
                  <span className="text-muted">
                    {displayDate(
                      service
                        ? client.onboardingDate
                        : (client.bundle?.endDate ?? ""),
                    )}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="No clients in this view" />
          )}
        </section>
        <section className="dashboard-section xl:order-1">
          <h2>Needs attention</h2>
          {overdue.length ? (
            <ul className="mt-3 divide-y divide-line">
              {overdue.slice(0, 6).map((task) => (
                <li
                  key={task.id}
                  className="flex justify-between gap-3 py-3 text-sm"
                >
                  <WorkspaceLink
                    href={"/tasks/" + task.id}
                    className="font-semibold hover:underline"
                  >
                    {task.title}
                  </WorkspaceLink>
                  <DueDate task={task} />
                </li>
              ))}
            </ul>
          ) : null}
          <ul className="divide-y divide-line text-sm">
            {clients
              .filter((client) => needsAttention(client, data.clientActivity))
              .slice(0, 3)
              .map((client) => (
                <li
                  key={"stalled-"+client.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                >
                  <WorkspaceLink
                    href={"/clients/" + client.id}
                    label={client.name}
                    className="font-medium hover:underline"
                  >
                    {client.name}
                  </WorkspaceLink>
                  <span className="text-xs text-overdue">
                    No recent activity
                  </span>
                </li>
              ))}
            {clients
              .filter(
                (client) =>
                  client.reminder && daysRemaining(client.reminder.date) <= 0,
              )
              .slice(0, 3)
              .map((client) => (
                <li
                  key={"reminder-"+client.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                >
                  <WorkspaceLink
                    href={"/clients/" + client.id}
                    label={client.name}
                    className="font-medium hover:underline"
                  >
                    {client.name}
                  </WorkspaceLink>
                  <span className="text-xs text-muted">Reminder due</span>
                </li>
              ))}
          </ul>
          {!overdue.length &&
            !clients.some(
              (client) =>
                needsAttention(client, data.clientActivity) ||
                (client.reminder && daysRemaining(client.reminder.date) <= 0),
            ) && <EmptyState title="Nothing needs attention" />}
        </section>
      </div>
      {!service && <PaymentAlerts />}
      {!service && <PaymentsRenewals />}
    </>
  );
}
