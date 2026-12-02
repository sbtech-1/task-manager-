"use client";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useWorkspace } from "@/lib/workspace";
import { displayDate } from "@/lib/dates";
import { api } from "@/lib/api";
import { clientStatuses } from "@/lib/onboarding";
import { Avatar } from "@/components/common/Avatar";
import { EmptyState } from "@/components/common/EmptyState";
import { WorkspaceLink } from "@/components/layout/WorkspaceLink";
import { Tabs } from "@/components/ui/Tabs";
import { ClientDocuments } from "./ClientDocuments";
import { ClientSignals } from "./ClientSignals";
import { MarketplaceChips } from "./MarketplaceChips";
import { ClientStatusBadge } from "./ClientStatusBadge";
import { OnboardingChecklist } from "./OnboardingChecklist";
import { OnboardingProgress } from "./OnboardingProgress";
import { MarketplaceJourney } from "./MarketplaceJourney";
import { ActivityTimeline } from "./ActivityTimeline";
import { ClientTasks } from "./ClientTasks";
import { IntakeSummary } from "./IntakeSummary";

const tabs = [
  { id: "overview", label: "Overview" },
  { id: "work", label: "Work to do" },
  { id: "activity", label: "Activity" },
  { id: "documents", label: "Documents" },
] as const;

function Property({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 py-3">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="min-w-0 break-words text-sm">{children}</dd>
    </div>
  );
}
export function ClientDetailPage({ id }: { id: string }) {
  const { data, user, run, pending } = useWorkspace();
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("overview");
  const client = data.clients.find((item) => item.id === id);
  const back = (
    <WorkspaceLink
      href="/service/onboarding"
      className="mb-4 inline-flex items-center gap-2 text-xs font-medium text-muted hover:text-ink"
    >
      <ArrowLeft size={16} /> Client onboarding
    </WorkspaceLink>
  );
  if (!client)
    return (
      <>
        {back}
        <EmptyState
          title="Client not found"
          description="Open the directory to choose another client."
        />
      </>
    );
  const manager = data.users.find(
    (person) => person.id === client.accountManagerId,
  );
  const { bundle, reminder, intake } = client;
  return (
    <>
      {back}
      <header className="mb-5 border-b border-line pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h1>{client.name}</h1>
            <ClientStatusBadge status={client.status} />
            <ClientSignals client={client} entries={data.clientActivity} />
          </div>
          <Link
            className="button print:hidden"
            href={"/clients/" + client.id + "/client-view"}
          >
            Preview client view
          </Link>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <MarketplaceChips items={client.marketplaces} />
          <div className="w-48 max-w-full">
            <p className="mb-1 text-xs text-muted">Onboarding progress</p>
            <OnboardingProgress client={client} />
          </div>
        </div>
      </header>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(14rem,19rem)]">
        <div className="min-w-0">
          <Tabs
            label="Client detail"
            items={[...tabs]}
            value={tab}
            onChange={setTab}
          >
            {tab === "overview" && (
              <div className="space-y-5">
                <MarketplaceJourney client={client} />
                <ClientTasks client={client} />
                {intake && (
                  <section className="dashboard-section space-y-3">
                    <h2>Onboarding details</h2>
                    <IntakeSummary
                      intake={intake}
                      documentDetails={client.documents}
                    />
                  </section>
                )}
              </div>
            )}
            {tab === "work" && <OnboardingChecklist client={client} />}
            {tab === "activity" && (
              <ActivityTimeline key={client.id} clientId={client.id} />
            )}
            {tab === "documents" && (
              <ClientDocuments key={client.id} client={client} />
            )}
          </Tabs>
        </div>
        <aside className="min-w-0 border-t border-line pt-3 xl:border-l xl:border-t-0 xl:pl-5">
          <h2>Details</h2>
          <dl className="mt-2 divide-y divide-line">
            <Property label="Client status">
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
            </Property>
            <Property label="Account manager">
              <span className="flex items-center gap-2">
                <Avatar user={manager} />
                {manager?.name ?? "Unassigned"}
              </span>
            </Property>
            <Property label="Onboarding date">
              {displayDate(client.onboardingDate, "MMM d, yyyy")}
            </Property>
            <Property label="Service bundle">
              {bundle ? (
                <ul className="space-y-1">
                  {bundle.services.map((service) => (
                    <li key={service}>{service}</li>
                  ))}
                </ul>
              ) : (
                "No bundle configured"
              )}
            </Property>
            {bundle && (
              <Property label="Validity">
                {bundle.validityMonths}{" "}
                {bundle.validityMonths === 1 ? "month" : "months"}
                <p className="mt-1 text-xs text-muted">
                  {displayDate(bundle.startDate, "MMM d, yyyy")} to{" "}
                  {displayDate(bundle.endDate, "MMM d, yyyy")}
                </p>
              </Property>
            )}
            <Property label="Reminder">
              {reminder ? (
                <>
                  <p>{displayDate(reminder.date, "MMM d, yyyy")}</p>
                  <p className="text-xs text-muted">{reminder.repeat}</p>
                  {reminder.note && (
                    <p className="mt-1 whitespace-pre-wrap">{reminder.note}</p>
                  )}
                </>
              ) : (
                "No reminder scheduled"
              )}
            </Property>
            {intake && (
              <Property label="Contact">
                {intake.contactName}
                <p className="break-words text-muted">{intake.email}</p>
                {intake.designation && <p className="text-muted">{intake.designation}</p>}
                {intake.whatsapp && intake.mobile && <p>Mobile {intake.mobile}</p>}
                {(intake.whatsapp || intake.mobile) && <p>WhatsApp {intake.whatsapp ?? intake.mobile}</p>}
              </Property>
            )}
          </dl>
        </aside>
      </div>
    </>
  );
}
