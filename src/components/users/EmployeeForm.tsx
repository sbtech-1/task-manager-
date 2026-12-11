"use client";

import { useRef, useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { BriefcaseBusiness, KeyRound, UserRound } from "lucide-react";
import { Avatar } from "@/components/common/Avatar";
import { Button } from "@/components/ui/Button";
import { assignableAccountRole, assignedRole, employeeId } from "@/lib/access";
import { accessRequest, serverAccessEnabled } from "@/lib/serverAccess";
import { api } from "@/lib/api";
import { departments } from "@/lib/constants";
import { useWorkspace } from "@/lib/workspace";
import type { User } from "@/types";
import { StatusPill } from "./StatusPill";

const passwordMinimum = serverAccessEnabled ? 16 : 8;
const statuses = ["Active", "Inactive", "Invited"] as const;

type EmployeeFormProps = {
  employee: User | null;
  close: () => void;
  onSaved: (message: string) => void;
};

export function EmployeeForm({ employee, close, onSaved }: EmployeeFormProps) {
  const { data, user, accessRole, can, run, pending } = useWorkspace();
  const [error, setError] = useState("");
  const [auditOpen, setAuditOpen] = useState(false);
  const canReadAudit = serverAccessEnabled && accessRole?.id === "Admin" && can("Employees:View") && !!employee;
  const audit = useQuery({
    queryKey: ["employee-access-audit", user.id, employee?.id],
    queryFn: () => accessRequest<{ id: number; action: string; actorName: string; createdAt: string }[]>(
      "/api/access?audit=" + employee?.id,
    ),
    enabled: canReadAudit && auditOpen,
    staleTime: 0,
  });
  const passwordField = useRef<HTMLInputElement>(null);
  const editable = can(employee ? "Employees:Edit" : "Employees:Create");
  const requesting = serverAccessEnabled && !employee && !can("Employees:Assign");
  const isSelf = employee?.id === user.id;
  const currentRole = employee ? assignedRole(employee, data.accessRoles) : undefined;
  const [nextRole, setNextRole] = useState(currentRole?.id ?? "");
  const roleOnly = serverAccessEnabled && !!employee;
  const canChangeRole = roleOnly && accessRole?.id === "Admin" && !isSelf && can("Employees:Assign");
  const tasks = data.tasks.filter(task => task.assigneeIds.includes(employee?.id ?? ""));
  const projects = data.projects.filter(project => tasks.some(task => task.projectId === project.id));
  const clients = data.clients.filter(client => client.accountManagerId === employee?.id);
  const [givenName, ...familyName] = employee?.name.trim().split(/\s+/) ?? [];

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editable || pending) return;
    setError("");
    const fields = new FormData(event.currentTarget);
    const value = (key: string) => String(fields.get(key) ?? "").trim();
    const status = statuses.find(item => item === value("status")) ?? employee?.status ?? (serverAccessEnabled ? "Invited" : "Active");
    const email = value("email");
    const firstName = value("firstName");
    const lastName = value("lastName");
    const name = serverAccessEnabled ? `${firstName} ${lastName}` : value("name");

    run(async () => {
      try {
        const saved = await api.saveEmployee(employee?.id, {
          name, firstName: firstName || undefined, lastName: lastName || undefined,
          email,
          mobile: value("mobile"),
          joiningDate: value("joiningDate"),
          status: requesting ? "Invited" : status,
          accessRoleId: requesting ? "User" : roleOnly ? currentRole?.id : value("role") || currentRole?.id,
          departments: departments.filter(department => fields.getAll("department").includes(department)),
        }, String(fields.get("password") ?? ""));
        return saved;
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Unable to save this employee.");
        throw cause;
      }
    }, () => onSaved(employee ? `${name} was updated.` : `${name} was added to the employee directory.`));
  }

  return (
    <form className="space-y-6" onSubmit={submit}>
      {employee ? (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-canvas p-4">
          <Avatar user={employee} />
          <div className="min-w-0 flex-1">
            <p className="break-words font-semibold">{employee.name}</p>
            <p className="text-xs text-muted">{employeeId(employee)} · {currentRole?.name ?? "Unassigned"}</p>
          </div>
          <StatusPill status={employee.status} />
        </div>
      ) : <p className="text-sm text-muted">A unique Employee ID is assigned when you save the profile.</p>}

      <fieldset disabled={!editable || pending} className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-3"><span className="inline-flex items-center gap-2 text-sm font-semibold"><UserRound size={16} aria-hidden="true" /> Profile details</span></legend>
        {serverAccessEnabled ? <>
          <label>First name<input name="firstName" defaultValue={employee?.firstName ?? givenName} autoComplete="given-name" required maxLength={60} /></label>
          <label>Last name<input name="lastName" defaultValue={employee?.lastName ?? familyName.join(" ")} autoComplete="family-name" required maxLength={59} /></label>
        </> : <label>Full name<input name="name" defaultValue={employee?.name} autoComplete="name" required /></label>}
        <label>Email address<input name="email" type="email" defaultValue={employee?.email} autoComplete="email" required /></label>
        <label>Mobile number<input name="mobile" type="tel" defaultValue={employee?.mobile} autoComplete="tel" /></label>
        <label>Joining date<input name="joiningDate" type="date" defaultValue={employee?.joiningDate} /></label>
      </fieldset>

      <fieldset disabled={!editable || pending} className="grid gap-4 border-t border-line pt-3 sm:grid-cols-2">
        <legend className="pr-2"><span className="inline-flex items-center gap-2 text-sm font-semibold"><KeyRound size={16} aria-hidden="true" /> Account access</span></legend>
        <label>Assigned role
          {roleOnly ? <select name="role" value={nextRole} disabled={!canChangeRole} onChange={event => setNextRole(event.target.value)}>
            {!currentRole && <option value="">Unassigned</option>}
            {data.accessRoles.filter(role => assignableAccountRole(role) || role.id === currentRole?.id)
              .map(role => <option key={role.id} value={role.id}>{role.name}</option>)}
          </select> : <select name="role" required defaultValue={requesting ? "User" : currentRole?.id ?? ""} disabled={isSelf || !can("Employees:Assign")}>
            <option value="">Select a role</option>
            {requesting && !data.accessRoles.some(role => role.id === "User") && <option value="User">Employee</option>}
            {data.accessRoles.map(role => <option key={role.id} value={role.id}>{role.name}</option>)}
          </select>}
        </label>
        {canChangeRole && nextRole !== currentRole?.id && <div className="sm:col-span-2">
          <Button disabled={pending || !nextRole} onClick={() => {
            if (!employee) return;
            setError("");
            run(async () => {
              try { return await api.changeEmployeeRole(employee.id, nextRole); }
              catch (cause) {
                setError(cause instanceof Error ? cause.message : "Could not save the role.");
                throw cause;
              }
            }, () => onSaved(`Role updated for ${employee.name}.`));
          }}>Save role</Button>
          <p className="text-xs text-muted">Saving the role signs this employee out so the new access takes effect.</p>
        </div>}
        <label>Account status
          <select name="status" defaultValue={employee?.status ?? (serverAccessEnabled ? "Invited" : "Active")} disabled={isSelf || (serverAccessEnabled && !employee)}>
            {statuses.filter(status => status !== "Invited" || employee?.status === "Invited" || (serverAccessEnabled && !employee)).map(status => <option key={status}>{status}</option>)}
          </select>
        </label>
        {isSelf && <p className="text-xs text-muted sm:col-span-2">Another authorized administrator can change your role or account status.</p>}
        <fieldset className="flex flex-wrap gap-2 sm:col-span-2">
          <legend className="mb-2 text-sm font-medium">Departments</legend>
          {departments.map(department => <label key={department} className="chip flex items-center gap-2">
            <input type="checkbox" name="department" value={department} defaultChecked={employee?.departments.includes(department)} />{department}
          </label>)}
        </fieldset>
        {editable && serverAccessEnabled && employee?.status === "Invited" && <p className="text-xs text-muted sm:col-span-2">Select Active, generate a temporary password, and save to approve this account.</p>}
        {editable && (!serverAccessEnabled || (!!employee && can("Roles & Permissions:Edit"))) && <div className="sm:col-span-2">
          <label>Temporary password
            <input ref={passwordField} name="password" type={serverAccessEnabled ? "text" : "password"} autoComplete="new-password"
              minLength={passwordMinimum} required={!employee} spellCheck={false} />
          </label>
          {serverAccessEnabled && <button type="button" className="text-sm underline" onClick={() => {
            if (!passwordField.current) return;
            passwordField.current.value = Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, "0")).join("");
            passwordField.current.select();
          }}>Generate temporary password</button>}
          <p className="text-xs text-muted">{serverAccessEnabled ? "Copy before saving. Share privately. Valid for 24 hours." : `Use at least ${passwordMinimum} characters.`}</p>
        </div>}
      </fieldset>

      {employee && <section className="space-y-3 rounded-xl border border-line p-4">
        <h3 className="flex items-center gap-2 text-sm font-semibold"><BriefcaseBusiness size={16} aria-hidden="true" /> Current assignments</h3>
        <dl className="grid grid-cols-3 gap-2 text-sm">
          {[["Clients", clients.length], ["Projects", projects.length], ["Tasks", tasks.length]].map(([label, count]) => <div key={label}>
            <dt className="text-xs text-muted">{label}</dt><dd className="font-semibold tabular-nums">{count}</dd>
          </div>)}
        </dl>
        {projects.length > 0 && <ul className="space-y-1 text-xs text-muted">{projects.map(project => <li key={project.id}>{project.name}</li>)}</ul>}
      </section>}
      {canReadAudit && <details className="rounded-xl border border-line p-4" onToggle={event => setAuditOpen(event.currentTarget.open)}>
        <summary className="cursor-pointer text-sm font-semibold">Account activity</summary>
        {auditOpen && (audit.isPending ? <p>Loading account activity…</p> : audit.isError ? <p role="alert">Activity is unavailable.</p> :
          audit.data?.length ? <ul className="mt-2 space-y-2 text-sm">{audit.data.map(event => <li key={event.id}>
            {event.action} · {event.actorName} · {new Date(event.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST
          </li>)}</ul> : <p className="mt-2 text-sm text-muted">No account activity recorded yet.</p>)}
      </details>}
      {error && <p role="alert" className="rounded-lg bg-overdue/10 p-3 text-sm text-overdue">{error}</p>}
      <div className="flex justify-end gap-2 border-t border-line pt-4">
        <Button onClick={close}>{editable ? "Cancel" : "Close"}</Button>
        {editable && <Button type="submit" className="primary" disabled={pending}>{pending ? "Saving…" : employee ? "Save changes" : "Add employee"}</Button>}
      </div>
    </form>
  );
}
