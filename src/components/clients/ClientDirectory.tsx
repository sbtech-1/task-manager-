"use client";
import { useState, type ReactNode } from "react";
import { ArrowUpRight, Building2 } from "lucide-react";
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
import { MarketplaceChips } from "./MarketplaceChips";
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
      <section className="surface">
        <div className="flex items-center justify-between gap-3 border-b border-line p-4">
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
            className="overflow-x-auto"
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
                    "Onboarding progress",
                    "Open tasks",
                  ].map((label) => (
                    <th className="whitespace-nowrap" scope="col" key={label}>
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
                      className="transition-colors last:[&>td]:border-b-0 hover:bg-canvas/60"
                      key={client.id}
                    >
                      <td className="min-w-44">
                        <WorkspaceLink
                          href={"/clients/" + client.id}
                          label={client.name}
                          className="inline-flex items-center gap-2.5 font-semibold hover:underline"
                        >
                          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-soft">
                            <Building2 size={20} />
                          </span>
                          <span>{client.name}</span>
                          <ArrowUpRight
                            size={16}
                            className="shrink-0 text-muted"
                          />
                        </WorkspaceLink>
                      </td>
                      <td className="min-w-40">
                        <MarketplaceChips items={client.marketplaces} />
                      </td>
                      <td className="whitespace-nowrap">
                        <span className="inline-flex items-center gap-2">
                          <Avatar user={manager} />
                          {manager?.name ?? "Unassigned"}
                        </span>
                      </td>
                      <td className="whitespace-nowrap text-muted">
                        {displayDate(client.onboardingDate, "MMM d, yyyy")}
                      </td>
                      <td>
                        <ClientStatusBadge status={client.status} />
                        <ClientSignals
                          client={client}
                          entries={data.clientActivity}
                        />
                      </td>
                      <td className="text-center tabular-nums">
                        <OnboardingProgress client={client} />
                      </td>
                      <td className="text-center tabular-nums">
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
                ? "Try another search or clear the filters."
                : "Clients added in Billing & Activation will appear here."
            }
          />
        )}
      </section>
    </>
  );
}
