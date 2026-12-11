"use client";

import { useRef, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { WorkspaceLink } from "@/components/layout/WorkspaceLink";
import { bundleServices } from "@/lib/onboarding";
import { accessRequest, serverAccessEnabled } from "@/lib/serverAccess";
import { useWorkspace } from "@/lib/workspace";

type Payment = {
  id: string; service: string; amountMinor: number; paidOn: string; reference: string;
  invoiceId: string | null; issuedAt: string | null; customerName: string | null;
};
type Billing = {
  payments: Payment[];
  activations: { id: string; service: string; activatedAt: string; projectId: string | null }[];
  eligible: { service: string }[];
  balances: { service: string; totalMinor: number; receivedMinor: number; outstandingMinor: number; advanceMinor: number;
    paymentStatus: string; dueOn: string; earlyWorkReason: string | null; approvedBy: string | null; overdue: number }[];
};
const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
const invoiceNumber = (id: string) => "INV-" + id.toUpperCase();

export function BillingRecord({ id }: { id: string }) {
  const { data, can, user } = useWorkspace();
  const client = data.clients.find(item => item.id === id);
  const billingView = can("Billing:View");
  const activationView = can("Account Activation:View");
  const key = ["billing", user.id, id];
  const queryClient = useQueryClient();
  const [invoice, setInvoice] = useState<Payment>();
  const [message, setMessage] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const query = useQuery({
    queryKey: key,
    queryFn: () => accessRequest<Billing | null>("/api/billing?clientId=" + id),
    enabled: serverAccessEnabled && !!client && (billingView || activationView),
  });
  const mutation = useMutation({
    mutationFn: (change: Record<string, unknown>) => change.action === "project"
      ? accessRequest("/api/delivery", "POST", change)
      : accessRequest("/api/billing", "POST", { ...change, clientId: id }),
    onSuccess: async (_, change) => {
      if (change.action === "payment") form.current?.reset();
      if (change.action === "bundle") await queryClient.invalidateQueries({ queryKey: ["workspace"] });
      setMessage(change.action === "terms" ? "Payment terms saved." : change.action === "project" ? "Project created." : change.action === "bundle" ? "Service bundle saved." : change.action === "payment" ? "Payment recorded." : change.action === "invoice" ? "Draft invoice created." : "Service marked active.");
      await queryClient.invalidateQueries({ queryKey: key });
    },
  });

  function recordPayment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const amount = Number(fields.get("amount"));
    const timing = fields.get("paymentTiming");
    setMessage("");
    mutation.mutate({
      action: "payment", amountMinor: Math.round(amount * 100), paidOn: fields.get("paidOn"),
      reference: fields.get("reference"), service: fields.get("service"),
      advancePayment: timing === "advance" ? true : timing === "after" ? false : undefined,
    });
  }

  if (!serverAccessEnabled || !client || (!billingView && !activationView)) {
    return <p role="alert">This billing record is unavailable.</p>;
  }
  const billing = query.data;
  const services = client.bundle?.services ?? [];
  const unpaidService = billingView && services.find(service => !billing?.payments.some(payment => payment.service === service));
  const pendingInvoice = billing?.payments.find(payment => !payment.invoiceId);
  const nextActivation = billing?.eligible[0];
  const allActive = activationView && services.length > 0 &&
    services.every(service => billing?.activations.some(item => item.service === service));

  let nextStep: { label: string; target?: string } | undefined;
  if (billing && billingView && !services.length) {
    nextStep = { label: "Set up the client’s service bundle.", target: can("Billing:Edit") ? "billing-bundle" : undefined };
  } else if (nextActivation) {
    nextStep = { label: "Mark " + nextActivation.service + " active.", target: can("Account Activation:Create") ? "activation-" + nextActivation.service : undefined };
  } else if (billing && unpaidService) {
    nextStep = { label: "Record payment for " + unpaidService + ".", target: can("Billing:Create") ? "billing-payment" : undefined };
  } else if (pendingInvoice) {
    nextStep = { label: "Create a draft invoice for " + pendingInvoice.service + ".", target: can("Billing:Create") ? "invoice-" + pendingInvoice.id : undefined };
  } else if (allActive) {
    nextStep = { label: "All services in this bundle are active." };
  }
  return (
    <div className="space-y-5">
      <WorkspaceLink href="/billing/clients" className="text-sm text-secondary hover:underline">Back to billing clients</WorkspaceLink>
      <header className="rounded-[1.25rem] bg-[#142039] p-6 text-white">
        <p className="text-sm text-[#f0ac89]">Billing &amp; Activation</p>
        <h1 className="mt-1 text-3xl font-semibold !text-white">{client.name}</h1>
      </header>
      {nextStep && <aside className="surface flex flex-wrap items-center justify-between gap-3 p-4" aria-label="Billing next step">
        <p className="text-sm font-medium">{nextStep.label}</p>
        {nextStep.target && <Button onClick={() => {
          const target = document.getElementById(nextStep.target!);
          if (target instanceof HTMLDetailsElement) target.open = true;
          if (target instanceof HTMLFormElement && unpaidService) {
            const service = target.elements.namedItem("service");
            if (service instanceof HTMLSelectElement) service.value = unpaidService;
          }
          target?.scrollIntoView({ block: "center" });
          if (target instanceof HTMLButtonElement) target.focus({ preventScroll: true });
          else target?.querySelector<HTMLElement>("input, select")?.focus({ preventScroll: true });
        }}>Go to next step</Button>}
      </aside>}
      {query.isPending && <p role="status">Loading billing records…</p>}
      {(query.isError || billing === null) && <p role="alert">Billing records could not be loaded. <Button onClick={() => query.refetch()}>Retry</Button></p>}
      {message && <p role="status" className="text-sm">{message}</p>}
      {mutation.error && <p role="alert" className="text-sm text-overdue">{mutation.error.message}</p>}
      {billing && billingView && <section className="surface space-y-4 p-5">
        {services.map(service => {
          const balance = billing.balances?.find(item => item.service === service);
          const mayApprove = can("Account Activation:Create") && (user.accessRoleId ?? user.role) !== "User";
          return <div key={service} className="space-y-2 border-b border-line pb-3">
            <h3>{service} payment terms</h3>
            {balance && <p>{balance.paymentStatus}{balance.overdue ? " · Overdue" : ""} · Advance received {currency.format(balance.advanceMinor / 100)} · Received {currency.format(balance.receivedMinor / 100)} · Outstanding {currency.format(balance.outstandingMinor / 100)}</p>}
            {balance?.approvedBy && <p>Approved by {balance.approvedBy} · {balance.earlyWorkReason}</p>}
            {can("Billing:Edit") ? <form className="grid gap-3 sm:grid-cols-2" onSubmit={event => {
              event.preventDefault();
              const fields = new FormData(event.currentTarget);
              mutation.mutate({ action: "terms", service, totalMinor: Math.round(Number(fields.get("total")) * 100),
                dueOn: fields.get("dueOn"), earlyWorkReason: fields.has("early") ? fields.get("reason") : null });
            }}>
              <label>Total service amount<input name="total" type="number" min="0.01" step="0.01" required defaultValue={balance && balance.totalMinor / 100} /></label>
              <label>Payment due date<input name="dueOn" type="date" required defaultValue={balance?.dueOn} /></label>
              {mayApprove && <>
                <label><input type="checkbox" name="early" defaultChecked={!!balance?.earlyWorkReason} /> Allow Work to Start Before Full Payment</label>
                <label>Reason for starting work before payment<input name="reason" minLength={5} maxLength={500} defaultValue={balance?.earlyWorkReason ?? ""} /></label>
              </>}
              <Button type="submit" disabled={mutation.isPending}>Save payment terms</Button>
            </form> : balance && <p>Total {currency.format(balance.totalMinor / 100)} · Due {balance.dueOn}</p>}
          </div>;
        })}
        <h2>Payments and invoices</h2>
        {can("Billing:Edit") && !billing.payments.length && <details id="billing-bundle" className="rounded-xl border border-line p-4">
          <summary className="cursor-pointer text-sm font-medium">Configure service bundle</summary>
          <form className="mt-4 space-y-3" onSubmit={event => {
            event.preventDefault();
            const fields = new FormData(event.currentTarget);
            setMessage("");
            mutation.mutate({ action: "bundle", services: fields.getAll("service"),
              startDate: fields.get("startDate"), validityMonths: Number(fields.get("validityMonths")) });
          }}>
            <fieldset className="grid gap-2 sm:grid-cols-2">
              <legend className="mb-2 text-sm">Services</legend>
              {bundleServices.map(service => <label key={service} className="flex items-center gap-2">
                <input type="checkbox" name="service" value={service} defaultChecked={client.bundle?.services.includes(service)} />{service}
              </label>)}
            </fieldset>
            <div className="grid gap-3 sm:grid-cols-2">
              <label>Start date<input name="startDate" type="date" required defaultValue={client.bundle?.startDate} /></label>
              <label>Validity<select name="validityMonths" defaultValue={client.bundle?.validityMonths ?? 1}>
                {[1, 3, 6, 12].map(months => <option key={months} value={months}>{months} {months === 1 ? "month" : "months"}</option>)}
              </select></label>
            </div>
            <Button type="submit" disabled={mutation.isPending}>Save service bundle</Button>
          </form>
        </details>}
        {can("Billing:Create") && (client.bundle?.services.length ? (
          <form id="billing-payment" ref={form} onSubmit={recordPayment} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label>Service<select name="service" required>{client.bundle.services.map(service => <option key={service}>{service}</option>)}</select></label>
            <label>Amount (INR)<input name="amount" type="number" step="0.01" min="0.01" max="100000000" required /></label>
            <label>Payment date<input name="paidOn" type="date" required /></label>
            <label>Transaction reference<input name="reference" required maxLength={120} /></label>
            <label>Payment timing<select name="paymentTiming" defaultValue="auto">
              <option value="auto">Use current activation status</option>
              <option value="advance">Received before activation</option>
              <option value="after">Received after activation</option>
            </select></label>
            <Button type="submit" className="primary justify-self-start" disabled={mutation.isPending}>Record payment</Button>
          </form>
        ) : <p className="text-sm text-muted">A service bundle is required to record payments.</p>)}
        {billing.payments.length ? <ul className="divide-y divide-line">
          {billing.payments.map(payment => <li key={payment.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div>
              <p className="font-medium">{payment.service} · {currency.format(payment.amountMinor / 100)}</p>
              <p className="text-xs text-muted">{payment.paidOn} · {payment.reference}</p>
            </div>
            {payment.invoiceId ? <Button onClick={() => setInvoice(payment)}>View draft invoice</Button> :
              can("Billing:Create") && <Button id={"invoice-" + payment.id} disabled={mutation.isPending} onClick={() => { setMessage(""); mutation.mutate({ action: "invoice", paymentId: payment.id }); }}>Create draft invoice</Button>}
          </li>)}
        </ul> : <p className="text-sm text-muted">No payments recorded.</p>}
      </section>}
      {billing && activationView && <section className="surface space-y-4 p-5">
        <h2>Service activation</h2>
        {billing.activations.length ? <ul className="divide-y divide-line">
          {billing.activations.map(item => <li key={item.id} className="flex flex-wrap justify-between gap-2 py-3">
            <span className="font-medium">{item.service}</span>
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm text-success">Active · {item.activatedAt.slice(0, 10)}</span>
              {can("Projects:View") && (item.projectId ? (
                <WorkspaceLink href="/projects" className="button">View projects</WorkspaceLink>
              ) : can("Projects:Create") && <Button disabled={mutation.isPending} onClick={() => {
                setMessage("");
                mutation.mutate({ action: "project", activationId: item.id });
              }}>Create project</Button>)}
            </div>
          </li>)}
        </ul> : <p className="text-sm text-muted">No active services yet.</p>}
        {can("Account Activation:Create") && billing.eligible.map(item => <div key={item.service} className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
          <span>{item.service}</span>
          <Button id={"activation-" + item.service} disabled={mutation.isPending} onClick={() => { setMessage(""); mutation.mutate({ action: "activate", service: item.service }); }}>Mark service active</Button>
        </div>)}
      </section>}
      <Dialog title="Draft invoice" open={!!invoice} onOpenChange={open => { if (!open) setInvoice(undefined); }}>
        {invoice?.invoiceId && <article className="space-y-4" data-print-invoice>
          <header className="border-b border-line pb-3"><p className="font-semibold">Sellers Buddy</p><p className="text-xs text-muted">Internal draft invoice · Tax details pending</p></header>
          <p className="break-all text-sm">{invoiceNumber(invoice.invoiceId)}</p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 text-sm">
            <dt>Issued to</dt><dd>{invoice.customerName}</dd>
            <dt>Issued on</dt><dd>{invoice.issuedAt?.slice(0, 10)}</dd>
            <dt>Service</dt><dd>{invoice.service}</dd>
            <dt>Payment date</dt><dd>{invoice.paidOn}</dd>
            <dt>Reference</dt><dd>{invoice.reference}</dd>
            <dt>Amount received</dt><dd>{currency.format(invoice.amountMinor / 100)}</dd>
          </dl>
          <Button className="print:hidden" onClick={() => window.print()}>Print or save PDF</Button>
        </article>}
      </Dialog>
    </div>
  );
}
