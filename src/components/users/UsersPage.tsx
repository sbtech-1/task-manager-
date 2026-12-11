"use client";

import { useState } from "react";
import { ArrowUpRight, Search, ShieldCheck, UserCheck, UserMinus, UserPlus, UsersRound } from "lucide-react";
import { actions, assignedRole, employeeId, isBillingPermission, modules, type AccessRole, type Permission } from "@/lib/access";
import { serverAccessEnabled } from "@/lib/serverAccess";
import { api } from "@/lib/api";
import { useWorkspace } from "@/lib/workspace";
import type { User } from "@/types";
import { Avatar } from "@/components/common/Avatar";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { EmployeeForm } from "./EmployeeForm";
import { StatusPill } from "./StatusPill";

function RoleForm({ role, close }: { role: AccessRole | null; close: () => void }) {
  const { can, run, pending, error, accessRole } = useWorkspace();
  const [permissions, setPermissions] = useState<Permission[]>(role?.permissions ?? []);
  const protectedRole = serverAccessEnabled && role && (role.id === "Admin" || role.id === accessRole?.id || !role.permissions.every(can));
  const editable = !protectedRole && can(role ? "Roles & Permissions:Edit" : "Roles & Permissions:Create");
  return (
    <form className="space-y-4" onSubmit={event => {
      event.preventDefault();
      if (!editable) return;
      const fields = new FormData(event.currentTarget);
      run(() => api.saveAccessRole({ id: role?.id ?? "", name: String(fields.get("name") ?? ""), description: String(fields.get("description") ?? "").trim(), permissions }), close);
    }}>
      <label>Role name<input name="name" required defaultValue={role?.name} disabled={!editable} /></label>
      <label>Description<textarea name="description" rows={2} defaultValue={role?.description} disabled={!editable} /></label>
      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[26rem] text-sm">
          <thead className="bg-canvas text-muted"><tr><th className="p-3 text-left">Module</th>{actions.map(action => <th key={action} className="p-2">{action}</th>)}</tr></thead>
          <tbody>{modules.map(module => <tr className="border-t border-line" key={module}>
            <th scope="row" className="p-3 text-left font-medium">{module}</th>
            {actions.map(action => {
              const permission: Permission = `${module}:${action}`;
              const required = permission === "Onboarding:View" || permission === "Onboarding:Create";
              return <td className="p-2 text-center" key={action}><input type="checkbox" aria-label={`${action} ${module}`} checked={permissions.includes(permission) || (serverAccessEnabled && required)} disabled={!editable || (serverAccessEnabled && (!can(permission) || required || isBillingPermission(permission)))} onChange={event => {
                const checked = event.target.checked;
                setPermissions(current => checked ? [...current, permission] : current.filter(item => item !== permission));
              }} /></td>;
            })}
          </tr>)}</tbody>
        </table>
      </div>
      <p className="text-sm text-muted">{permissions.length} permissions selected</p>
      {error && <p role="alert" className="text-sm text-overdue">{error}</p>}
      <div className="flex justify-end gap-2"><Button onClick={close}>{editable ? "Cancel" : "Close"}</Button>{editable && <Button className="primary" type="submit" disabled={pending}>Save role</Button>}</div>
    </form>
  );
}

export function UsersPage() {
  const { data, can } = useWorkspace();
  const employeeView = can("Employees:View");
  const roleView = can("Roles & Permissions:View");
  const [roleTab, setRoleTab] = useState(!employeeView);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const [employee, setEmployee] = useState<User | null | undefined>();
  const [role, setRole] = useState<AccessRole | null | undefined>();
  const showRoles = roleView && (roleTab || !employeeView);
  const hasFilters = !!(search.trim() || status || roleFilter);
  function clearFilters() {
    setSearch("");
    setStatus("");
    setRoleFilter("");
  }
  const filtered = data.users.filter(user => {
    const accessRole = assignedRole(user, data.accessRoles);
    return (!status || user.status === status) && (!roleFilter || accessRole?.id === roleFilter) &&
      [user.name, user.email, employeeId(user)].join(" ").toLowerCase().includes(search.trim().toLowerCase());
  });
  if (!employeeView && !roleView) return <p role="status">Your role does not have access to employee or role management.</p>;
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div><h1 className="text-3xl tracking-tight">Employee Management</h1><p className="mt-2 text-sm text-muted">Manage employee profiles, account status, and access.</p></div>
        {showRoles ? can("Roles & Permissions:Create") && <Button className="primary" onClick={() => setRole(null)}><ShieldCheck size={18} /> Create role</Button> :
          can("Employees:Create") && can("Employees:Assign") && <Button className="primary" onClick={() => setEmployee(null)}><UserPlus size={18} /> Add employee</Button>}
      </header>
      {announcement && <p className="rounded-lg border border-success/20 bg-success/10 px-4 py-3 text-sm text-success" role="status">{announcement}</p>}
      {employeeView && roleView && <nav aria-label="Employee management" className="flex flex-wrap gap-2 border-b border-line pb-3">
        <Button aria-pressed={!showRoles} className={!showRoles ? "primary" : ""} onClick={() => setRoleTab(false)}>Employees</Button>
        <Button aria-pressed={showRoles} className={showRoles ? "primary" : ""} onClick={() => setRoleTab(true)}>Roles &amp; Permissions</Button>
      </nav>}
      {showRoles ? <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        {data.accessRoles.map(item => <article className="surface space-y-3 p-5" key={item.id}>
          <ShieldCheck size={22} />
          <h2>{item.name}</h2>
          <p className="text-sm text-muted">{item.description}</p>
          <p className="text-sm">{data.users.filter(user => assignedRole(user, data.accessRoles)?.id === item.id).length} employees · {item.permissions.length} permissions</p>
          <Button onClick={() => setRole(item)}>View permissions</Button>
        </article>)}
      </div> : <>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { label: "Total employees", count: data.users.length, Icon: UsersRound },
            { label: "Active", count: data.users.filter(user => user.status === "Active").length, Icon: UserCheck },
            { label: "Inactive", count: data.users.filter(user => user.status === "Inactive").length, Icon: UserMinus },
          ].map(({ label, count, Icon }) => <div key={label} className="surface flex items-center gap-4 border border-line p-4 sm:p-5"><span className="grid size-10 place-items-center rounded-lg bg-soft"><Icon size={20} /></span><div><p className="text-sm text-muted">{label}</p><p className="text-2xl font-semibold tabular-nums">{count}</p></div></div>)}
        </div>
        <section className="surface overflow-hidden">
          <div className="grid grid-cols-2 gap-3 border-b border-line p-4 lg:grid-cols-[minmax(0,1fr)_10rem_10rem]">
            <label className="relative col-span-2 lg:col-span-1"><Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={16} /><input className="!pl-9" aria-label="Search employees" placeholder="Search by name, email or ID" value={search} onChange={event => setSearch(event.target.value)} /></label>
            <select aria-label="Filter by role" value={roleFilter} onChange={event => setRoleFilter(event.target.value)}><option value="">All roles</option>{data.accessRoles.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
            <select aria-label="Filter by status" value={status} onChange={event => setStatus(event.target.value)}><option value="">All statuses</option><option>Active</option><option>Inactive</option><option>Invited</option></select>
          </div>
          <div className="flex items-center justify-between gap-3 px-4 py-3 text-xs text-muted">
            <p aria-live="polite">{filtered.length} of {data.users.length} employees</p>
            {hasFilters && <button type="button" className="font-medium text-secondary underline-offset-4 hover:underline" onClick={clearFilters}>Clear filters</button>}
          </div>
          {filtered.length ? (
            <table className="w-full table-fixed text-left text-sm">
              <thead className="bg-canvas text-xs text-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 sm:w-2/5">Employee</th>
                  <th scope="col" className="hidden px-3 py-3 sm:table-cell">Role</th>
                  <th scope="col" className="hidden px-3 py-3 xl:table-cell">Departments</th>
                  <th scope="col" className="hidden px-3 py-3 sm:table-cell">Status</th>
                  <th scope="col" className="w-20 px-3 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>{filtered.map(person => {
                const roleName = assignedRole(person, data.accessRoles)?.name ?? "Unassigned";
                return <tr key={person.id} className="border-t border-line hover:bg-canvas/60">
                  <td className="px-4 py-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar user={person} />
                      <div className="min-w-0">
                        <p className="break-words font-semibold">{person.name}</p>
                        <p className="break-all text-xs text-muted">{employeeId(person)} · {person.email}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted sm:hidden">
                          <span>{roleName}</span><StatusPill status={person.status} />
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="hidden break-words px-3 py-3 sm:table-cell">{roleName}</td>
                  <td className="hidden break-words px-3 py-3 text-muted xl:table-cell">{person.departments.join(", ") || "—"}</td>
                  <td className="hidden px-3 py-3 sm:table-cell"><StatusPill status={person.status} /></td>
                  <td className="px-3 py-3 text-right">
                    <Button className="button-ghost" aria-label={`View ${person.name}`} onClick={() => setEmployee(person)}>
                      <ArrowUpRight size={16} aria-hidden="true" /> View
                    </Button>
                  </td>
                </tr>;
              })}</tbody>
            </table>
          ) : (
            <div className="border-t border-line px-4 py-9 text-center">
              <p className="font-semibold">No employees found</p>
              <p className="mt-1 text-sm text-muted">{hasFilters ? "Try a different search or clear the filters." : "Add an employee to start building your directory."}</p>
            </div>
          )}
        </section>
      </>}
      <Dialog panel title={employee ? employee.name : "Add employee"} open={employee !== undefined} onOpenChange={open => !open && setEmployee(undefined)}>
        {employee !== undefined && <EmployeeForm
          employee={employee}
          close={() => setEmployee(undefined)}
          onSaved={message => { setAnnouncement(message); setEmployee(undefined); }}
        />}
      </Dialog>
      <Dialog panel title={role?.name ?? "Create role"} open={role !== undefined} onOpenChange={open => !open && setRole(undefined)}>
        {role !== undefined && <RoleForm role={role} close={() => setRole(undefined)} />}
      </Dialog>
    </div>
  );
}
