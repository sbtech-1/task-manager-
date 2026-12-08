"use client";

import { useState, type FormEvent } from "react";
import { BriefcaseBusiness, KeyRound, UserRound } from "lucide-react";
import { Avatar } from "@/components/common/Avatar";
import { Button } from "@/components/ui/Button";
import { assignedRole, employeeId } from "@/lib/access";
import { serverAccessEnabled } from "@/lib/serverAccess";
import { api } from "@/lib/api";
import { departments } from "@/lib/constants";
import { useWorkspace } from "@/lib/workspace";
import type { User } from "@/types";
import { StatusPill } from "./StatusPill";

const passwordMinimum = serverAccessEnabled ? 12 : 8;
const statuses = ["Active", "Inactive", "Invited"] as const;

type EmployeeFormProps = {
  employee: User | null;
  close: () => void;
  onSaved: (message: string) => void;
};

export function EmployeeForm({ employee, close, onSaved }: EmployeeFormProps) {
  const { data, user, can, run, pending } = useWorkspace();
  const [error, setError] = useState("");
  const editable = can(employee ? "Employees:Edit" : "Employees:Create");
  const isSelf = employee?.id === user.id;
  const currentRole = employee ? assignedRole(employee, data.accessRoles) : undefined;
  const tasks = data.tasks.filter(task => task.assigneeIds.includes(employee?.id ?? ""));
  const projects = data.projects.filter(project => tasks.some(task => task.projectId === project.id));
  const clients = data.clients.filter(client => client.accountManagerId === employee?.id);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editable || pending) return;
    setError("");
    const fields = new FormData(event.currentTarget);
    const value = (key: string) => String(fields.get(key) ?? "").trim();
    const status = statuses.find(item => item === value("status")) ?? employee?.status ?? "Active";
    const email = value("email");

    run(async () => {
      try {
        const saved = await api.saveEmployee(employee?.id, {
          name: value("name"),
          email,
          mobile: value("mobile"),
          joiningDate: value("joiningDate"),
          status,
          accessRoleId: value("role") || currentRole?.id,
          departments: departments.filter(department => fields.getAll("department").includes(department)),
        }, String(fields.get("password") ?? ""));
        return saved;
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Unable to save this employee.");
        throw cause;
      }
    }, () => onSaved(employee ? `${employee.name} was updated.` : `${value("name")} was added to the employee directory.`));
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
        <label>Full name<input name="name" defaultValue={employee?.name} autoComplete="name" required /></label>
        <label>Email address<input name="email" type="email" defaultValue={employee?.email} autoComplete="email" required /></label>
        <label>Mobile number<input name="mobile" type="tel" defaultValue={employee?.mobile} autoComplete="tel" /></label>
        <label>Joining date<input name="joiningDate" type="date" defaultValue={employee?.joiningDate} /></label>
      </fieldset>

      <fieldset disabled={!editable || pending} className="grid gap-4 border-t border-line pt-3 sm:grid-cols-2">
        <legend className="pr-2"><span className="inline-flex items-center gap-2 text-sm font-semibold"><KeyRound size={16} aria-hidden="true" /> Account access</span></legend>
        <label>Assigned role
          <select name="role" required defaultValue={currentRole?.id ?? ""} disabled={isSelf || !can("Employees:Assign")}>
            <option value="">Select a role</option>
            {data.accessRoles.map(role => <option key={role.id} value={role.id}>{role.name}</option>)}
          </select>
        </label>
        <label>Account status
          <select name="status" defaultValue={employee?.status ?? "Active"} disabled={isSelf}>
            {statuses.filter(status => status !== "Invited" || employee?.status === "Invited").map(status => <option key={status}>{status}</option>)}
          </select>
        </label>
        {isSelf && <p className="text-xs text-muted sm:col-span-2">Another authorized administrator can change your role or account status.</p>}
        <fieldset className="flex flex-wrap gap-2 sm:col-span-2">
          <legend className="mb-2 text-sm font-medium">Departments</legend>
          {departments.map(department => <label key={department} className="chip flex items-center gap-2">
            <input type="checkbox" name="department" value={department} defaultChecked={employee?.departments.includes(department)} />{department}
          </label>)}
        </fieldset>
        {editable && <label className="sm:col-span-2">
          {employee ? "Reset password" : "Temporary password"}
          <input name="password" type="password" autoComplete="new-password" minLength={passwordMinimum} required={!employee} />
          <span className="text-xs font-normal text-muted">{employee ? "Leave blank to keep the current password." : `Use at least ${passwordMinimum} characters.`}</span>
        </label>}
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
      {error && <p role="alert" className="rounded-lg bg-overdue/10 p-3 text-sm text-overdue">{error}</p>}
      <div className="flex justify-end gap-2 border-t border-line pt-4">
        <Button onClick={close}>{editable ? "Cancel" : "Close"}</Button>
        {editable && <Button type="submit" className="primary" disabled={pending}>{pending ? "Saving…" : employee ? "Save changes" : "Add employee"}</Button>}
      </div>
    </form>
  );
}
