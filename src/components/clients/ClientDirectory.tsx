"use client";
import { Building2, Download, Wallet } from "lucide-react";
import { useState, type ReactNode } from "react";
import { serverAccessEnabled } from "@/lib/serverAccess";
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
      {billing ? (
        <header className="mb-6 flex flex-wrap items-end justify-between gap-5 rounded-[1.5rem] bg-[#142039] px-6 py-7 text-white sm:px-8">
          <div className="min-w-0">
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-[#f0ac89]">
              <Wallet size={17} aria-hidden="true" />
              Billing &amp; Activation
            </div>
            <h1 className="text-3xl font-semibold tracking-tight !text-white sm:text-4xl">Clients</h1>
            <p className="mt-2 text-sm text-slate-200">Register clients and manage their service bundles.</p>
          </div>
          {children && <div className="shrink-0">{children}</div>}
        </header>
      ) : (
        <PageHeader title="Client Onboarding" description="Track every client from first setup to marketplace launch.">
          {children}
        </PageHeader>
      )}
      <section className="min-w-0 overflow-hidden rounded-[1.25rem] border border-line bg-paper">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-base font-semibold">Client directory</h2>
            <span className="chip" aria-live="polite">
              {clients.length} {clients.length === 1 ? "client" : "clients"}
            </span>
          </div>
          <Button
            className="gap-2"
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
            <Download size={16} aria-hidden="true" /> Export CSV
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
              <thead className="bg-canvas">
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
                          href={(billing && serverAccessEnabled ? "/billing/clients/" : "/clients/") + client.id}
                          label={client.name}
                          className="inline-flex font-semibold hover:underline"
                        >
                          {client.name}
                        </WorkspaceLink>
                        {billing && client.billingHandoff && <span className="chip ml-2">Ready for Billing</span>}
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
          <div className="grid justify-items-center gap-2 px-5 py-10 text-center">
            <span className="mb-1 grid size-12 place-items-center rounded-xl bg-[#f6ebe4] text-[#8f4a2e]">
              <Building2 size={23} strokeWidth={1.65} aria-hidden="true" />
            </span>
            <h3 className="font-semibold">{data.clients.length ? "No matching clients" : "No clients yet"}</h3>
            <p className="text-sm text-muted">
              {data.clients.length ? "Clear your filters to see more clients." : "Client records will appear in this directory."}
            </p>
            {data.clients.length > 0 && <Button className="mt-2" onClick={() => setFilters(emptyClientFilters)}>Clear filters</Button>}
          </div>
        )}
      </section>
    </>
  );
}
