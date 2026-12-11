"use client";

import { useQuery } from "@tanstack/react-query";
import { Building2, ClipboardList, Clock, Handshake, PackageCheck } from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { PageHeader } from "@/components/layout/PageHeader";
import { WorkspaceLink } from "@/components/layout/WorkspaceLink";
import { accessRequest } from "@/lib/serverAccess";
import { workplaceTime, type DeliveryDirectory } from "@/lib/delivery";
import { useWorkspace } from "@/lib/workspace";

export function useServiceHandoffs() {
  const { user, can } = useWorkspace();
  return useQuery({
    queryKey: ["sales-handoffs", user.id],
    queryFn: () => accessRequest<{ id: string; name: string; company: string; email: string; phone: string }[]>("/api/clients?view=sales-handoffs"),
    enabled: can("Onboarding:Create"),
    refetchInterval: 120_000,
  });
}

export function ServiceOverview() {
  const { user, data } = useWorkspace();
  const handoffs = useServiceHandoffs();
  const delivery = useQuery({
    queryKey: ["delivery", user.id, false],
    queryFn: () => accessRequest<DeliveryDirectory>("/api/delivery"),
    refetchInterval: 120_000,
  });
  if (delivery.isPending || handoffs.isFetching && !handoffs.data) return <p role="status">Loading the Service dashboard…</p>;
  if (delivery.isError || handoffs.isError) return <p role="alert">The Service dashboard could not be loaded.</p>;
  const projects = delivery.data?.projects ?? [];
  const managed = new Set(projects.filter(project => project.canManage).map(project => project.id));
  const tasks = (delivery.data?.tasks ?? []).filter(task => managed.has(task.projectId));
  const clock = workplaceTime();
  const overdue = tasks.filter(task => task.status !== "Complete" && (task.dueOn < clock.day ||
    task.dueOn === clock.day && task.dueTime && task.dueTime < clock.time));
  return <>
    <PageHeader title="Service dashboard" description="Track your intake, onboarding, and delivery commitments." />
    <div className="figure-band mb-6">
      <StatCard label="Won leads awaiting intake" value={handoffs.data?.length ?? 0} icon={Handshake} />
      <StatCard label="Clients in onboarding" value={data.clients.filter(client => client.status !== "Live").length} icon={Building2} />
      <StatCard label="Active projects" value={projects.filter(project => project.canManage && project.status !== "Complete").length} icon={PackageCheck} />
      <StatCard label="Open delivery tasks" value={tasks.filter(task => task.status !== "Complete").length} icon={ClipboardList} />
      <StatCard label="Overdue delivery tasks" value={overdue.length} icon={Clock} variant="overdue" />
    </div>
    <section className="surface space-y-3 p-5">
      <div className="flex flex-wrap gap-3">
        <WorkspaceLink href="/service/onboarding" className="button primary">Review intake</WorkspaceLink>
        <WorkspaceLink href="/projects" className="button">Open projects</WorkspaceLink>
        <WorkspaceLink href="/service/inbox" className="button">Open inbox</WorkspaceLink>
      </div>
      <h2>Overdue delivery</h2>
      {overdue.length ? <ul className="divide-y divide-line">{overdue.slice(0, 10).map(task => <li key={task.id} className="py-2">
        <WorkspaceLink className="font-medium underline" href={"/projects#" + task.projectId}>{task.title}</WorkspaceLink>
        <p className="text-sm text-muted">{task.assigneeName} · Due {task.dueOn}{task.dueTime && " at " + task.dueTime + " IST"}</p>
      </li>)}</ul> : <p>No overdue delivery tasks.</p>}
    </section>
  </>;
}
