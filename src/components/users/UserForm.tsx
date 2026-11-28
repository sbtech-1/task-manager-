"use client";
import { useState } from "react";
import { departments, roles } from "@/lib/constants";
import { useWorkspace } from "@/lib/workspace";
import { api } from "@/lib/api";
import type { Role } from "@/types";
import { Button } from "@/components/ui/Button";
export function UserForm({
  invite,
  onClose,
}: {
  invite: boolean;
  onClose: () => void;
}) {
  const { data, user, run, pending } = useWorkspace();
  const [role, setRole] = useState<Role>("User");
  const [error, setError] = useState("");
  const [managerId, setManagerId] = useState("");
  const managers = data.users.filter(
    (item) =>
      item.status === "Active" &&
      (role === "Manager"
        ? item.role === "Admin"
        : item.role === "Manager" || item.role === "Admin"),
  );
  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const values = new FormData(event.currentTarget);
        const email = String(values.get("email") ?? "").trim();
        const entered = String(values.get("name") ?? "").trim();
        const name = invite
          ? email
              .split("@")[0]
              .split(/[._-]+/)
              .filter(Boolean)
              .map((part) => part[0].toUpperCase() + part.slice(1))
              .join(" ") || email
          : entered;
        if (!name) {
          setError("Enter a name.");
          return;
        }
        setError("");
        const manager = managers.find((item) => item.id === managerId);
        const access = departments.filter((item) =>
          values.getAll("department").includes(item),
        );
        run(async () => {
          try {
            return await api.addUser({
              name,
              email,
              role,
              managerId: role === "Admin" ? undefined : manager?.id,
              departments: access,
              status: invite ? "Invited" : "Active",
              invitedBy: user.id,
            });
          } catch (cause) {
            setError(
              cause instanceof Error
                ? cause.message
                : "Unable to save the user.",
            );
            throw cause;
          }
        }, onClose);
      }}
    >
      {!invite && (
        <label>
          Full name
          <input name="name" required autoComplete="name" />
        </label>
      )}
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        Role
        <select
          value={role}
          onChange={(event) => {
            const value = roles.find((item) => item === event.target.value);
            if (value) {
              setRole(value);
              setManagerId("");
            }
          }}
        >
          {roles.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </label>
      {role !== "Admin" && (
        <label>
          Manager
          <select
            value={managerId}
            onChange={(event) => setManagerId(event.target.value)}
          >
            <option value="">No manager selected</option>
            {managers.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
      )}
      {!invite && (
        <fieldset>
          <legend className="text-sm font-semibold">Department access</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {departments.map((department) => (
              <label key={department} className="chip flex items-center gap-2">
                <input type="checkbox" name="department" value={department} />
                {department}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {error && (
        <p role="alert" className="text-sm text-overdue">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button onClick={onClose}>Cancel</Button>
        <Button className="primary" type="submit" disabled={pending}>
          {invite ? "Invite user" : "Create user"}
        </Button>
      </div>
    </form>
  );
}
