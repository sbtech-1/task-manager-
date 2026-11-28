"use client";
import { Brand } from "@/components/layout/Brand";
import { useWorkspace, WorkspaceProvider } from "@/lib/workspace";
import {
  marketplaceStatus,
  targetMarketplaces,
} from "@/lib/onboardingTemplates";
import { documentLabel, pendingDocuments } from "@/lib/documentStatus";
import { OnboardingProgress } from "./OnboardingProgress";
import { EmptyState } from "@/components/common/EmptyState";
import { Button } from "@/components/ui/Button";
function Preview({ id }: { id: string }) {
  const { data } = useWorkspace();
  const client = data.clients.find((item) => item.id === id);
  if (!client) return <EmptyState title="Client not found" />;
  const manager = data.users.find(
    (user) => user.id === client.accountManagerId,
  );
  const pending = pendingDocuments(client);
  const markets = targetMarketplaces(client);
  return (
    <>
      <header className="bg-sidebar px-5 py-4 print:hidden">
        <Brand />
      </header>
      <main className="mx-auto grid max-w-3xl gap-6 p-5 sm:p-8">
        <p className="rounded-md bg-soft p-3 text-sm font-semibold">
          Preview. Client login is not part of this phase.
        </p>
        <section className="dashboard-section space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1>{client.name}</h1>
            <Button className="print:hidden" onClick={() => window.print()}>
              Print summary
            </Button>
          </div>
          <h2>Overall onboarding progress</h2>
          <OnboardingProgress client={client} />
        </section>
        <section className="dashboard-section space-y-3">
          <h2>Marketplace status</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {markets.map((market) => (
              <div key={market} className="border-b border-line py-3">
                <p className="font-semibold">{market}</p>
                <p className="text-sm text-muted">
                  {marketplaceStatus(client, market)}
                </p>
              </div>
            ))}
          </div>
        </section>
        <section className="dashboard-section space-y-3">
          <h2>Documents still needed</h2>
          {pending.length ? (
            <ul className="list-disc pl-5 text-sm">
              {pending.map((doc) => (
                <li key={doc.id}>
                  {documentLabel(doc.id, client.intake?.businessType)}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">All documents received.</p>
          )}
        </section>
        <section className="dashboard-section space-y-3">
          <h2>Next steps</h2>
          <p className="text-sm">
            {pending.length
              ? "Share outstanding documents with your account manager."
              : markets.some(
                    (market) => marketplaceStatus(client, market) !== "Live",
                  )
                ? "Your account manager will confirm the remaining marketplace milestones."
                : "Contact your account manager for ongoing marketplace support."}
          </p>
          <h2>Account manager</h2>
          <p className="text-sm">
            {manager?.name ?? "Unassigned"}{" "}
            {manager && (
              <a className="underline" href={"mailto:" + manager.email}>
                {manager.email}
              </a>
            )}
          </p>
        </section>
      </main>
    </>
  );
}
export function ClientView({ id }: { id: string }) {
  return (
    <WorkspaceProvider>
      <Preview id={id} />
    </WorkspaceProvider>
  );
}
