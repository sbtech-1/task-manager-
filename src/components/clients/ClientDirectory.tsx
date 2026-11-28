"use client";
import { useState, type ReactNode } from "react";
import { useWorkspace } from "@/lib/workspace";
import { displayDate } from "@/lib/dates";
import { openTaskCount } from "@/lib/onboarding";
import { onboardingProgress } from "@/lib/onboardingTemplates";
import { exportCsv } from "@/lib/csv";
import { endingSoon } from "@/lib/renewals";
import { Button } from "@/components/ui/Button";
import { ClientSignals, needsAttention } from "./ClientSignals";
import { OnboardingProgress } from "./OnboardingProgress";
import { PageHeader } from "@/components/layout/PageHeader";
import { WorkspaceLink } from "@/components/layout/WorkspaceLink";
import { Avatar } from "@/components/common/Avatar";
import { EmptyState } from "@/components/common/EmptyState";
import { ClientFilters, emptyClientFilters } from "./ClientFilters";
import { ClientStatusBadge } from "./ClientStatusBadge";
export function ClientDirectory({
  billing = false,
  children,
}: {
  billing?: boolean;
  children?: ReactNode;
}) {
  const { data } = useWorkspace();
  const [filters, setFilters] = useState(emptyClientFilters);
  const managers = data.users.filter(
    (user) =>
      user.status === "Active" ||
      data.clients.some((client) => client.accountManagerId === user.id),
  );
  const clients = data.clients
    .filter(
      (client) =>
        client.name
          .toLowerCase()
          .includes(filters.search.trim().toLowerCase()) &&
        (!filters.status || filters.status === client.status) &&
        (!filters.marketplace ||
          client.marketplaces.some((item) => item === filters.marketplace)) &&
        (!filters.manager || filters.manager === client.accountManagerId) &&
        (!filters.attention || needsAttention(client, data.clientActivity)),
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return (
    <>
      <PageHeader
        title={billing ? "Clients" : "Client Onboarding"}
        description={
          billing
            ? "Register clients and manage their service bundles."
            : "Track every client from first setup to marketplace launch."
        }
      >
        {children}
      </PageHeader>
      <section className="min-w-0 border-y border-line bg-paper">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line p-3">
          <h2>Client directory</h2>
          <span className="chip" aria-live="polite">
            {clients.length} {clients.length === 1 ? "client" : "clients"}
          </span>
          <Button
            disabled={!clients.length}
            onClick={() =>
              exportCsv("sellers-buddy-clients.csv", [
                [
                  "Client",
                  "Marketplaces",
                  "Account manager",
                  "Onboarding date",
                  "Status",
                  "Progress",
                  "Open tasks",
                  "Service end",
                  "Renewal window (days)",
                  "Needs attention",
                ],
                ...clients.map((client) => [
                  client.name,
                  client.marketplaces.join(", "),
                  managers.find((user) => user.id === client.accountManagerId)
                    ?.name ?? "",
                  client.onboardingDate,
                  client.status,
                  onboardingProgress(client) + "%",
                  openTaskCount(client, data.tasks),
                  client.bundle?.endDate ?? "",
                  endingSoon(client) ?? "",
                  needsAttention(client, data.clientActivity) ? "Yes" : "No",
                ]),
              ])
            }
          >
            Export CSV
          </Button>
        </div>
        <ClientFilters
          value={filters}
          onChange={setFilters}
          managers={managers}
        />
        {clients.length ? (
          <div
            className="max-h-[65vh] overflow-auto"
            tabIndex={0}
            aria-label="Client directory table"
          >
            <table className="w-full text-sm">
              <thead>
                <tr>
                  {[
                    "Client",
                    "Marketplaces",
                    "Account manager",
                    "Onboarding date",
                    "Status",
                    "Progress",
                    "Open tasks",
                  ].map((label) => (
                    <th
                      className={
                        "whitespace-nowrap " +
                        (["Open tasks", "Onboarding date", "Progress"].includes(
                          label,
                        )
                          ? "text-right"
                          : "")
                      }
                      scope="col"
                      key={label}
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {clients.map((client) => {
                  const manager = managers.find(
                    (user) => user.id === client.accountManagerId,
                  );
                  return (
                    <tr
                      className="row-link last:[&>td]:border-b-0 hover:bg-canvas"
                      key={client.id}
                    >
                      <td className="min-w-44">
                        <WorkspaceLink
                          href={"/clients/" + client.id}
                          label={client.name}
                          className="inline-flex font-semibold hover:underline"
                        >
                          {client.name}
                        </WorkspaceLink>
                      </td>
                      <td className="min-w-40">
                        <span
                          className="text-xs text-muted"
                          title={client.marketplaces.join(", ")}
                        >
                          {client.marketplaces.length === 1
                            ? client.marketplaces[0]
                            : client.marketplaces[0] +
                              " +" +
                              (client.marketplaces.length - 1)}
                        </span>
                      </td>
                      <td className="whitespace-nowrap">
                        <span className="inline-flex items-center gap-2">
                          <Avatar user={manager} />
                          {manager?.name ?? "Unassigned"}
                        </span>
                      </td>
                      <td className="whitespace-nowrap text-right text-muted">
                        {displayDate(client.onboardingDate, "MMM d, yyyy")}
                      </td>
                      <td className="whitespace-nowrap">
                        <ClientStatusBadge status={client.status} />
                        <ClientSignals
                          client={client}
                          entries={data.clientActivity}
                        />
                      </td>
                      <td className="text-right tabular-nums">
                        <OnboardingProgress client={client} />
                      </td>
                      <td className="text-right tabular-nums">
                        {openTaskCount(client, data.tasks)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title={
              data.clients.length ? "No matching clients" : "No clients yet"
            }
            description={
              data.clients.length
                ? "Clear your filters or add a client."
                : "Clients added in Billing & Activation will appear here."
            }
          />
        )}
      </section>
    </>
  );
}
