"use client";

import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ClientForm } from "@/components/clients/ClientForm";
import { Dialog } from "@/components/ui/Dialog";
import { leadSources, leadStatuses, type Lead, type LeadActivity } from "@/lib/leads";
import { accessRequest, serverAccessEnabled } from "@/lib/serverAccess";
import { useWorkspace } from "@/lib/workspace";

type Directory = { leads: Lead[]; owners: { id: string; name: string }[] };
type Detail = { lead: Lead; activity: LeadActivity[]; serviceOwners: { id: string; name: string }[] };
const listKey = ["sales-leads"];

export function LeadsPage() {
  const { can, user } = useWorkspace();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState<string | null>();
  const [announcement, setAnnouncement] = useState("");
  const query = useQuery({
    queryKey: [...listKey, user.id],
    queryFn: () => accessRequest<Directory | null>("/api/leads"),
    enabled: serverAccessEnabled && can("Leads:View"),
  });
  const directory = query.data;
  const searchText = search.trim().toLowerCase();
  const visible = directory?.leads.filter(lead =>
    (!status || (status === "open" ? lead.status !== "Won" && lead.status !== "Lost" :
      status === "service" ? lead.status === "Won" && !lead.clientId && !lead.serviceOwnerName : lead.status === status)) &&
    [lead.name, lead.company, lead.email, lead.phone, lead.ownerName].some(value => value?.toLowerCase().includes(searchText)),
  ) ?? [];

  if (!serverAccessEnabled || !can("Leads:View")) return <p className="surface p-5">Lead access is unavailable for this workspace.</p>;

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Leads</h1>
          <p className="mt-1 text-sm text-muted">Track inquiries, owners and upcoming follow-ups.</p>
        </div>
        {can("Leads:Create") && directory && <Button className="primary gap-2" onClick={() => setSelected(null)}><Plus size={16} aria-hidden="true" /> Add lead</Button>}
      </header>
      {announcement && <p role="status" className="surface px-4 py-3 text-sm">{announcement}</p>}
      {directory && <section aria-label="Sales dashboard" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["All leads", "", directory.leads.length],
          ["Open", "open", directory.leads.filter(lead => lead.status !== "Won" && lead.status !== "Lost").length],
          ["Won", "Won", directory.leads.filter(lead => lead.status === "Won").length],
          ["Ready for Service", "service", directory.leads.filter(lead => lead.status === "Won" && !lead.clientId && !lead.serviceOwnerName).length],
        ].map(([label, value, count]) => <button key={label} type="button" aria-pressed={status === value}
          className="surface grid gap-1 p-4 text-left" onClick={() => setStatus(String(value))}><span>{label}</span><strong className="text-2xl">{count}</strong></button>)}
      </section>}
      <div className="surface overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
          <div className="relative min-w-48 flex-1">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input className="w-full !pl-9" aria-label="Search leads" placeholder="Search leads" value={search} onChange={event => setSearch(event.target.value)} />
          </div>
          <select aria-label="Filter by status" value={status} onChange={event => setStatus(event.target.value)}>
            <option value="">All statuses</option>
            <option value="open">Open</option>
            <option value="service">Ready for Service</option>
            {leadStatuses.map(item => <option key={item}>{item}</option>)}
          </select>
        </div>
        {query.isPending ? <p role="status" className="p-5 text-sm text-muted">Loading leads…</p> :
          query.isError ? <div role="alert" className="flex items-center gap-3 p-5 text-sm">Could not load leads. <Button onClick={() => query.refetch()}>Retry</Button></div> :
          !directory ? <p className="p-5 text-sm">Your session has ended. Sign in again to view your leads.</p> :
          visible.length === 0 ? <p className="p-5 text-sm text-muted">{directory.leads.length ? "No leads match your filters." : "No leads yet."}</p> :
          <div className="overflow-x-auto">
            <table className="w-full min-w-[37rem] text-left text-sm">
              <thead className="bg-canvas text-muted"><tr>{["Lead", "Source", "Status", "Owner", "Follow-up"].map(label => <th scope="col" key={label} className="px-4 py-3 font-medium">{label}</th>)}</tr></thead>
              <tbody>{visible.map(lead => <tr key={lead.id} className="border-t border-line">
                <td className="px-4 py-3">
                  <button type="button" className="text-left font-semibold hover:underline" onClick={() => setSelected(lead.id)}>{lead.name}</button>
                  {lead.company && <p className="text-xs text-muted">{lead.company}</p>}
                </td>
                <td className="px-4 py-3">{lead.source}</td>
                <td className="px-4 py-3"><span className="chip">{lead.status}</span></td>
                <td className="px-4 py-3">{lead.ownerName ?? "Unassigned"}</td>
                <td className="whitespace-nowrap px-4 py-3 tabular-nums">{lead.followUp || "—"}</td>
              </tr>)}</tbody>
            </table>
          </div>}
      </div>
      {selected !== undefined && directory && (
        <LeadDialog key={selected ?? "new"} id={selected} owners={directory.owners} close={() => setSelected(undefined)} onSaved={() => {
          setAnnouncement(selected ? "Lead updated." : "Lead added.");
          setSelected(undefined);
        }} />
      )}
    </section>
  );
}

function LeadDialog({ id, owners, close, onSaved }: {
  id: string | null;
  owners: Directory["owners"];
  close: () => void;
  onSaved: () => void;
}) {
  const { can, user, accessRole } = useWorkspace();
  const client = useQueryClient();
  const [pending, setPending] = useState(false);
  const [onboarding, setOnboarding] = useState(false);
  const [error, setError] = useState("");
  const [serviceOwner, setServiceOwner] = useState("");
  const query = useQuery({
    queryKey: [...listKey, user.id, id],
    queryFn: () => accessRequest<Detail | null>("/api/leads?id=" + id),
    enabled: !!id,
    staleTime: 0,
  });
  const detail = query.data;
  const lead = detail?.lead;
  const editable = can(id ? "Leads:Edit" : "Leads:Create");
  const assign = can("Leads:Assign");

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || !editable) return;
    const fields = new FormData(event.currentTarget);
    const value = (name: string) => String(fields.get(name) ?? "").trim();
    setError("");
    setPending(true);
    try {
      await accessRequest("/api/leads", "POST", {
        id: id ?? undefined, revision: lead?.revision, name: value("name"), company: value("company"),
        email: value("email"), phone: value("phone"), source: value("source"), status: value("status"),
        ownerId: assign ? value("owner") || null : lead?.ownerId ?? null,
        followUp: value("followUp"), note: value("note"),
      });
      await client.invalidateQueries({ queryKey: [...listKey, user.id] });
      onSaved();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save the lead.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open onOpenChange={open => { if (!open && !pending) close(); }} title={onboarding ? "Start onboarding" : id ? "Lead details" : "Add lead"}>
      {onboarding && lead ? (
        <ClientForm
          draftKey={"sb-client-intake-lead-" + lead.id}
          salesLeadId={lead.id}
          initialValues={{ name: lead.company || lead.name, contactName: lead.name, mobile: lead.phone, email: lead.email }}
          onClose={() => setOnboarding(false)}
          onSaved={close}
        />
      ) : id && query.isPending ? <p role="status">Loading lead…</p> :
        id && (query.isError || !lead) ? <p role="alert">Could not open this lead.</p> :
        <form onSubmit={save} className="space-y-5">
          <fieldset disabled={!editable || pending} className="grid gap-4 sm:grid-cols-2">
            <label>Contact name<input name="name" defaultValue={lead?.name} required maxLength={120} /></label>
            <label>Company<input name="company" defaultValue={lead?.company} maxLength={120} /></label>
            <label>Email<input name="email" type="email" defaultValue={lead?.email} maxLength={254} /></label>
            <label>Phone<input name="phone" type="tel" defaultValue={lead?.phone} maxLength={40} /></label>
            <label>Source<select name="source" defaultValue={lead?.source ?? "Other"}>{leadSources.map(item => <option key={item}>{item}</option>)}</select></label>
            <label>Status<select name="status" defaultValue={lead?.status ?? "New"}>{leadStatuses.map(item => <option key={item}>{item}</option>)}</select></label>
            {assign && <label>Owner<select name="owner" defaultValue={lead?.ownerId ?? ""}>
              <option value="">Unassigned</option>
              {lead?.ownerId && !owners.some(owner => owner.id === lead.ownerId) && <option value={lead.ownerId}>{lead.ownerName}</option>}
              {owners.map(owner => <option key={owner.id} value={owner.id}>{owner.name}</option>)}
            </select></label>}
            {!assign && lead && <p className="self-end text-sm text-muted">Owner · {lead.ownerName ?? "Unassigned"}</p>}
            <label>Next follow-up<input name="followUp" type="date" defaultValue={lead?.followUp} /></label>
            {editable && <label className="sm:col-span-2">Activity note<textarea name="note" rows={3} maxLength={2000} /></label>}
          </fieldset>
          {detail?.activity.length ? (
            <section className="space-y-2 border-t border-line pt-4">
              <h3 className="text-sm font-semibold">Activity</h3>
              <ul className="max-h-52 space-y-2 overflow-auto">
                {detail.activity.map(item => <li key={item.revision} className="rounded-lg bg-canvas p-3 text-sm">
                  <p className="font-medium">{item.actorName} · {item.status}</p>
                  <p className="text-xs text-muted">{new Date(item.recordedAt).toLocaleString()}{item.followUp && " · Follow-up " + item.followUp}</p>
                  {item.note && <p className="mt-1 whitespace-pre-wrap break-words">{item.note}</p>}
                </li>)}
              </ul>
            </section>
          ) : null}
          {error && <p className="text-sm text-overdue" role="alert">{error}</p>}
          {lead?.status === "Won" && <section className="space-y-2 border-t border-line pt-4">
            <p className="font-semibold">Handoff progress</p>
            <p className="text-sm text-muted">{lead.projectCreated ? "Project created" : lead.activated ? "Service activated" :
              lead.billingHandoff ? "Sent to Billing & Activation" : lead.clientId ? "Client onboarding started" :
                lead.serviceOwnerName ? `Assigned to Service · ${lead.serviceOwnerName}` : "Waiting for Service assignment"}</p>
            {!lead.clientId && editable && !!detail?.serviceOwners.length && <div className="flex flex-wrap items-end gap-2">
              <label>Service Manager<select value={serviceOwner} onChange={event => setServiceOwner(event.target.value)}>
                <option value="">Select Service Manager</option>
                {detail.serviceOwners.map(owner => <option key={owner.id} value={owner.id}>{owner.name}</option>)}
              </select></label>
              <Button disabled={!serviceOwner || pending} onClick={async () => {
                setPending(true); setError("");
                try {
                  await accessRequest("/api/leads", "POST", { action: "handoff", id: lead.id, revision: lead.revision, serviceOwnerId: serviceOwner });
                  await client.invalidateQueries({ queryKey: [...listKey, user.id] });
                  setServiceOwner("");
                } catch (cause) { setError(cause instanceof Error ? cause.message : "Handoff failed."); }
                finally { setPending(false); }
              }}>Send to Service</Button>
            </div>}
          </section>}
          <div className="flex flex-wrap justify-end gap-2">
            {lead?.status === "Won" && !lead.clientId && accessRole?.id === "Admin" && can("Onboarding:Create") && <Button disabled={pending} onClick={() => setOnboarding(true)}>Start onboarding</Button>}
            <Button onClick={close}>{editable ? "Cancel" : "Close"}</Button>
            {editable && <Button type="submit" className="primary" disabled={pending}>{pending ? "Saving…" : "Save lead"}</Button>}
          </div>
        </form>}
    </Dialog>
  );
}
