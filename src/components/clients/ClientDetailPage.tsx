"use client";
import { useState } from "react";
import Link from "next/link";
import { ClientDocuments } from "./ClientDocuments";
import { ClientSignals } from "./ClientSignals";
import {
  ArrowLeft,
  Bell,
  Building2,
  CalendarDays,
  Package,
} from "lucide-react";
import { useWorkspace } from "@/lib/workspace";
import { displayDate } from "@/lib/dates";
import { Avatar } from "@/components/common/Avatar";
import { EmptyState } from "@/components/common/EmptyState";
import { WorkspaceLink } from "@/components/layout/WorkspaceLink";
import { MarketplaceChips } from "./MarketplaceChips";
import { ClientStatusBadge } from "./ClientStatusBadge";
import { ServiceRun } from "./ClientReview";
import { OnboardingChecklist } from "./OnboardingChecklist";
import { OnboardingProgress } from "./OnboardingProgress";
import { MarketplaceProgressGrid } from "./MarketplaceProgressGrid";
import { ActivityTimeline } from "./ActivityTimeline";
import { Tabs } from "@/components/ui/Tabs";
import { api } from "@/lib/api";
import { clientStatuses } from "@/lib/onboarding";
import { ClientTasks } from "./ClientTasks";
import { IntakeSummary } from "./IntakeSummary";
export function ClientDetailPage({ id }: { id: string }) {
  const { data, user, run, pending } = useWorkspace();
  const [tab, setTab] = useState<"overview" | "activity">("overview");
  const client = data.clients.find((item) => item.id === id);
  const back = (
    <WorkspaceLink
      href="/service/onboarding"
      className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-ink"
    >
      <ArrowLeft size={20} /> Client Onboarding
    </WorkspaceLink>
  );
  if (!client)
    return (
      <>
        {back}
        <div className="surface">
          <EmptyState
            title="Client not found"
            description="Open the directory to choose another client."
          />
        </div>
      </>
    );
  const manager = data.users.find(
    (user) => user.id === client.accountManagerId,
  );
  const bundle = client.bundle;
  return (
    <>
      {back}
      <header className="surface mb-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-soft">
            <Building2 size={22} />
          </span>
          <h1>{client.name}</h1>
          <ClientStatusBadge status={client.status} />
          <Link
            className="button print:hidden"
            href={"/clients/" + client.id + "/client-view"}
          >
            Preview client view
          </Link>
          <ClientSignals client={client} entries={data.clientActivity} />
          <select
            aria-label="Client status"
            value={client.status}
            disabled={pending}
            onChange={(event) => {
              const status = clientStatuses.find(
                (item) => item === event.target.value,
              );
              if (status)
                run(() => api.setClientStatus(client.id, status, user.id));
            }}
          >
            {clientStatuses.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
          <span className="inline-flex items-center gap-2">
            <Avatar user={manager} />
            <span>
              <span className="block text-xs text-muted">Account manager</span>
              <strong>{manager?.name ?? "Unassigned"}</strong>
            </span>
          </span>
          <span className="inline-flex items-center gap-2">
            <CalendarDays size={21} className="text-muted" />
            <span>
              <span className="block text-xs text-muted">Onboarding date</span>
              <strong>
                {displayDate(client.onboardingDate, "MMM d, yyyy")}
              </strong>
            </span>
          </span>
        </div>
        <div className="mt-4 grid gap-4 border-t border-line pt-4 sm:grid-cols-[1fr_minmax(10rem,16rem)]">
          <MarketplaceChips items={client.marketplaces} />
          <div>
            <p className="mb-1 text-xs font-semibold text-muted">
              Onboarding progress
            </p>
            <OnboardingProgress client={client} />
          </div>
        </div>
      </header>
      <Tabs
        label="Client detail"
        items={[
          { id: "overview", label: "Overview" },
          { id: "activity", label: "Activity" },
        ]}
        value={tab}
        onChange={setTab}
      >
        {tab === "activity" ? (
          <ActivityTimeline key={client.id} clientId={client.id} />
        ) : (
          <>
            <MarketplaceProgressGrid client={client} />
            <div className="mb-5 grid gap-4 lg:grid-cols-2">
              <section className="surface space-y-3 p-5">
                <h2 className="flex items-center gap-2">
                  <Package size={21} className="text-muted" /> Service bundle
                </h2>
                {bundle ? (
                  <>
                    <ul className="list-disc space-y-1 pl-5 text-sm">
                      {bundle.services.map((service) => (
                        <li key={service}>{service}</li>
                      ))}
                    </ul>
                    <p className="text-xs font-semibold text-muted">
                      Validity · {bundle.validityMonths}{" "}
                      {bundle.validityMonths === 1 ? "month" : "months"}
                    </p>
                    <ServiceRun start={bundle.startDate} end={bundle.endDate} />
                  </>
                ) : (
                  <p className="text-sm text-muted">
                    No service bundle configured.
                  </p>
                )}
              </section>
              <section className="surface space-y-3 p-5">
                <h2 className="flex items-center gap-2">
                  <Bell size={21} className="text-muted" /> Reminder
                </h2>
                {client.reminder ? (
                  <>
                    <p className="text-sm font-semibold">
                      {displayDate(client.reminder.date, "MMM d, yyyy")} ·{" "}
                      {client.reminder.repeat}
                    </p>
                    <p className="whitespace-pre-wrap text-sm text-muted">
                      {client.reminder.note || "No reminder note."}
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-muted">No reminder scheduled.</p>
                )}
              </section>
            </div>
            {client.intake && (
              <section className="surface mb-5 space-y-4 p-5">
                <h2>Onboarding details</h2>
                <IntakeSummary
                  intake={client.intake}
                  documentDetails={client.documents}
                />
              </section>
            )}
            <ClientDocuments key={client.id} client={client} />
            <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
              <ClientTasks client={client} />
              <OnboardingChecklist client={client} />
            </div>
          </>
        )}
      </Tabs>
    </>
  );
}
