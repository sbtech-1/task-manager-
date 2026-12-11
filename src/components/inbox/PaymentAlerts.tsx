"use client";

import { useQuery } from "@tanstack/react-query";
import { WorkspaceLink } from "@/components/layout/WorkspaceLink";
import { accessRequest, serverAccessEnabled } from "@/lib/serverAccess";
import { useWorkspace } from "@/lib/workspace";

type Balance = { clientId: string; clientName: string; service: string; dueOn: string; overdue: number; outstandingMinor: number };
const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

export function PaymentAlerts() {
  const { user, can } = useWorkspace();
  const enabled = serverAccessEnabled && can("Billing:View");
  const query = useQuery({
    queryKey: ["outstanding-payments", user.id],
    queryFn: () => accessRequest<Balance[]>("/api/billing?view=outstanding"),
    enabled,
    refetchInterval: 120_000,
  });
  if (!enabled) return null;
  return <section className="surface space-y-2 p-5">
    <h2>Pending and overdue payments</h2>
    {query.isError ? <p role="alert">Payment reminders could not be loaded.</p> :
      query.isPending ? <p>Loading payment reminders…</p> :
      !query.data?.length ? <p>No outstanding payments.</p> :
      <ul className="divide-y divide-line">{query.data.map(item => <li key={item.clientId + item.service} className="py-2">
        <WorkspaceLink href={"/billing/clients/" + item.clientId} className="underline">{item.clientName} · {item.service}</WorkspaceLink>
        <p className="text-sm">{item.overdue ? "Overdue" : "Pending"} · {currency.format(item.outstandingMinor / 100)} · Due {item.dueOn}</p>
      </li>)}</ul>}
  </section>;
}
