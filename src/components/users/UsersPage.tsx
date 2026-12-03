"use client";

import { useState, type FormEvent } from "react";
import { Search, ShieldCheck, UserCheck, UserPlus, UsersRound } from "lucide-react";
import { actions, assignedRole, employeeId, modules, type AccessRole, type Permission } from "@/lib/access";
import { api } from "@/lib/api";
import { departments } from "@/lib/constants";
import { useWorkspace } from "@/lib/workspace";
import type { User } from "@/types";
import { Avatar } from "@/components/common/Avatar";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { StatusPill } from "./StatusPill";

function EmployeeForm({ employee, close }: { employee: User | null; close: () => void }) {
  const { data, can, run, pending, error } = useWorkspace();
  const readOnly = !can(employee ? "Employees:Edit" : "Employees:Create");
  const currentRole = employee ? assignedRole(employee, data.accessRoles)?.id : "";
  const tasks = data.tasks.filter(task => employee && task.assigneeIds.includes(employee.id));
  const projects = data.projects.filter(project => tasks.some(task => task.projectId === project.id));
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (readOnly) return;
    const fields = new FormData(event.currentTarget);
    const value = (key: string) => String(fields.get(key) ?? "");
    run(() => api.saveEmployee(employee?.id, {
      name: value("name"),
      email: value("email"),
      mobile: value("mobile"),
      joiningDate: value("joiningDate"),
      status: value("status") === "Inactive" ? "Inactive" : value("status") === "Invited" ? "Invited" : "Active",
      accessRoleId: value("role") || currentRole,
      departments: departments.filter(department => fields.getAll("department").includes(department)),
    }, value("password")), close);
  }
  return (
    <form className="space-y-5" onSubmit={submit}>
      <p className="text-sm text-muted">Employee ID · {employee ? employeeId(employee) : "Generated when saved"}</p>
      <fieldset disabled={readOnly} className="grid gap-4 sm:grid-cols-2">
        <label>Full name<input name="name" defaultValue={employee?.name} required /></label>
        <label>Email address<input name="email" type="email" defaultValue={employee?.email} required /></label>
        <label>Mobile number<input name="mobile" type="tel" defaultValue={employee?.mobile} /></label>
        <label>Joining date<input name="joiningDate" type="date" defaultValue={employee?.joiningDate} /></label>
        <label>Assigned role<select name="role" required defaultValue={currentRole} disabled={!can("Employees:Assign")}><option value="">Select a role</option>{data.accessRoles.map(role => <option key={role.id} value={role.id}>{role.name}</option>)}</select></label>
        <label>Account status<select name="status" defaultValue={employee?.status ?? "Active"}><option>Active</option><option>Inactive</option>{employee?.status === "Invited" && <option>Invited</option>}</select></label>
        {!readOnly && <label className="sm:col-span-2">{employee ? "New preview password (optional)" : "Temporary preview password"}<input name="password" type="password" autoComplete="new-password" minLength={8} required={!employee} /></label>}
        <fieldset className="flex flex-wrap gap-2 sm:col-span-2">
          <legend className="mb-2 text-sm font-semibold">Departments</legend>
          {departments.map(department => <label key={department} className="chip flex items-center gap-2"><input type="checkbox" name="department" value={department} defaultChecked={employee?.departments.includes(department)} />{department}</label>)}
        </fieldset>
      </fieldset>
      {employee && <section className="space-y-2 rounded-xl border border-line p-4 text-sm">
        <h3 className="font-semibold">Current assignments</h3>
        <p>{tasks.length} tasks · {projects.length} projects</p>
        {projects.map(project => <p key={project.id} className="text-muted">{project.name}</p>)}
      </section>}
      {error && <p role="alert" className="text-sm text-overdue">{error}</p>}
      <div className="flex justify-end gap-2"><Button onClick={close}>{readOnly ? "Close" : "Cancel"}</Button>{!readOnly && <Button type="submit" className="primary" disabled={pending}>Save employee</Button>}</div>
    </form>
  );
}

function RoleForm({ role, close }: { role: AccessRole | null; close: () => void }) {
  const { can, run, pending, error } = useWorkspace();
  const [permissions, setPermissions] = useState<Permission[]>(role?.permissions ?? []);
  const editable = can(role ? "Roles & Permissions:Edit" : "Roles & Permissions:Create");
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
              return <td className="p-2 text-center" key={action}><input type="checkbox" aria-label={`${action} ${module}`} checked={permissions.includes(permission)} disabled={!editable} onChange={event => {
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
  const [employee, setEmployee] = useState<User | null | undefined>();
  const [role, setRole] = useState<AccessRole | null | undefined>();
  const showRoles = roleView && (roleTab || !employeeView);
  const filtered = data.users.filter(user => {
    const accessRole = assignedRole(user, data.accessRoles);
    return (!status || user.status === status) && (!roleFilter || accessRole?.id === roleFilter) &&
      [user.name, user.email, employeeId(user)].join(" ").toLowerCase().includes(search.trim().toLowerCase());
  });
  if (!employeeView && !roleView) return <p role="status">Your role does not have access to employee or role management.</p>;
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-3xl tracking-tight">Employee Management</h1><p className="mt-2 text-sm text-muted">Manage employee accounts and workspace access.</p></div>
        {showRoles ? can("Roles & Permissions:Create") && <Button className="primary" onClick={() => setRole(null)}><ShieldCheck size={18} /> Create role</Button> :
          can("Employees:Create") && can("Employees:Assign") && <Button className="primary" onClick={() => setEmployee(null)}><UserPlus size={18} /> Add employee</Button>}
      </header>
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
            { label: "Inactive", count: data.users.filter(user => user.status === "Inactive").length, Icon: UsersRound },
          ].map(({ label, count, Icon }) => <div key={label} className="surface flex items-center gap-4 p-5"><span className="grid size-10 place-items-center rounded-lg bg-soft"><Icon size={20} /></span><div><p className="text-sm text-muted">{label}</p><p className="text-2xl font-semibold tabular-nums">{count}</p></div></div>)}
        </div>
        <section className="surface overflow-hidden">
          <div className="grid gap-3 border-b border-line p-4 sm:grid-cols-[1fr_10rem_10rem]">
            <label className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={16} /><input className="!pl-9" aria-label="Search employees" placeholder="Search by name, email or ID" value={search} onChange={event => setSearch(event.target.value)} /></label>
            <select aria-label="Filter by role" value={roleFilter} onChange={event => setRoleFilter(event.target.value)}><option value="">All roles</option>{data.accessRoles.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
            <select aria-label="Filter by status" value={status} onChange={event => setStatus(event.target.value)}><option value="">All statuses</option><option>Active</option><option>Inactive</option><option>Invited</option></select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[38rem] text-left text-sm">
              <thead className="bg-canvas text-muted"><tr>{["Employee", "Role", "Departments", "Status", ""].map(label => <th key={label} className="p-3">{label}</th>)}</tr></thead>
              <tbody>{filtered.map(user => <tr key={user.id} className="border-t border-line">
                <td className="p-3"><div className="flex items-center gap-3"><Avatar user={user} /><div><p className="font-semibold">{user.name}</p><p className="text-xs text-muted">{employeeId(user)} · {user.email}</p></div></div></td>
                <td className="p-3">{assignedRole(user, data.accessRoles)?.name ?? "Unassigned"}</td>
                <td className="p-3">{user.departments.join(", ") || "—"}</td>
                <td className="p-3"><StatusPill status={user.status} /></td>
                <td className="p-3 text-right"><Button aria-label={`View ${user.name}`} onClick={() => setEmployee(user)}>View</Button></td>
              </tr>)}</tbody>
            </table>
          </div>
          {!filtered.length && <p className="p-6 text-sm text-muted">No employees match these filters.</p>}
        </section>
      </>}
      <Dialog panel title={employee ? employee.name : "Add employee"} open={employee !== undefined} onOpenChange={open => !open && setEmployee(undefined)}>
        {employee !== undefined && <EmployeeForm employee={employee} close={() => setEmployee(undefined)} />}
      </Dialog>
      <Dialog panel title={role?.name ?? "Create role"} open={role !== undefined} onOpenChange={open => !open && setRole(undefined)}>
        {role !== undefined && <RoleForm role={role} close={() => setRole(undefined)} />}
      </Dialog>
    </div>
  );
}
