"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ClientDirectory } from "./ClientDirectory";
import { Plus } from "lucide-react";
import { onboardingWindowPath } from "@/lib/onboardingWindow";
import { WorkspaceLink } from "@/components/layout/WorkspaceLink";
import { PageHeader } from "@/components/layout/PageHeader";
import { accessRequest, serverAccessEnabled } from "@/lib/serverAccess";
import { useWorkspace } from "@/lib/workspace";
import type { DeliveryDirectory } from "@/lib/delivery";
import { ClientForm } from "./ClientForm";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";

type Handoff = { id: string; name: string; company: string; email: string; phone: string };
export function ClientOnboardingList() {
  const { user, accessRole, can, data } = useWorkspace();
  const employee = serverAccessEnabled && accessRole?.id === "User";
  const [selected, setSelected] = useState<Handoff>();
  const cache = useQueryClient();
  const key = ["sales-handoffs", user.id];
  const handoffs = useQuery({ queryKey: key, enabled: serverAccessEnabled && !employee && can("Onboarding:Create"),
    queryFn: () => accessRequest<Handoff[]>("/api/clients?view=sales-handoffs") });
  const billing = useMutation({
    mutationFn: (id: string) => accessRequest("/api/clients", "PATCH", { id, action: "billing-handoff" }),
    onSuccess: () => cache.invalidateQueries({ queryKey: ["workspace"] }),
  });
  const query = useQuery({ queryKey: ["delivery", user.id, true],
    queryFn: () => accessRequest<DeliveryDirectory>("/api/delivery?view=mine"), enabled: employee });
  if (employee) return <>
    <PageHeader title="Service" description="Review the clients and projects available through your assignments.">
      {can("Onboarding:Create") && <a href={onboardingWindowPath} target="_blank" rel="opener" className="button primary">
        <Plus size={22} aria-hidden="true" /> Start onboarding
      </a>}
    </PageHeader>
    <section className="surface space-y-3 p-5">
      <h2>Assigned services</h2>
      {query.isPending ? <p>Loading services…</p> : query.isError ? <p role="alert">Services could not be loaded.</p> :
        !query.data?.projects.length ? <p>No service projects are visible through your assignments.</p> :
        <ul className="divide-y divide-line">{query.data.projects.map(project => <li key={project.id} className="py-3">
          <WorkspaceLink href={"/projects#" + project.id} className="font-medium hover:underline">{project.clientName} · {project.service}</WorkspaceLink>
          <p className="text-sm text-muted">{project.status}{project.deadline && " · Service deadline " + project.deadline}</p>
        </li>)}</ul>}
      <h2>Client records assigned to you</h2>
      {data.clients.length ? <ul>{data.clients.map(client => <li key={client.id}>{client.name} · {client.status}</li>)}</ul> :
        <p className="text-sm text-muted">No client records are assigned directly to you. Project assignments can still appear above.</p>}
    </section>
  </>;
  return <>
    {handoffs.isError && <p role="alert">Sales handoffs could not be loaded.</p>}
    {!!handoffs.data?.length && <section className="surface mb-5 space-y-2 p-5">
      <h2>Won leads assigned by Sales</h2>
      {handoffs.data.map(lead => <div key={lead.id} className="flex items-center justify-between gap-3 border-t border-line pt-2">
        <span>{lead.company || lead.name}</span><Button onClick={() => setSelected(lead)}>Start onboarding</Button>
      </div>)}
    </section>}
    {serverAccessEnabled && can("Onboarding:Edit") && data.clients.some(client => client.salesLeadId) && <section className="surface mb-5 space-y-2 p-5">
      <h2>Billing &amp; Activation handoff</h2>
      {billing.error && <p role="alert">{billing.error.message}</p>}
      {data.clients.filter(client => client.salesLeadId).map(client => <div key={client.id} className="flex items-center justify-between gap-3 border-t border-line pt-2">
        <span>{client.name}</span>{client.billingHandoff ? <span className="chip">Sent to Billing</span> :
          <Button disabled={billing.isPending} onClick={() => billing.mutate(client.id)}>Send to Billing</Button>}
      </div>)}
    </section>}
    {selected && <Dialog open title="Start onboarding" onOpenChange={open => { if (!open) setSelected(undefined); }}>
      <ClientForm key={selected.id} salesLeadId={selected.id} draftKey={"sb-client-intake-lead-" + selected.id}
        initialValues={{ name: selected.company || selected.name, contactName: selected.name, mobile: selected.phone, email: selected.email }}
        onClose={() => setSelected(undefined)} onSaved={() => { setSelected(undefined); void cache.invalidateQueries({ queryKey: key }); }} />
    </Dialog>}
    <ClientDirectory>
      {can("Onboarding:Create") && <a href={onboardingWindowPath} target="_blank" rel="opener" className="button primary">
        <Plus size={22} aria-hidden="true" /> Start onboarding
        <span className="sr-only"> (opens in a new tab)</span>
      </a>}
    </ClientDirectory>
  </>;
}
