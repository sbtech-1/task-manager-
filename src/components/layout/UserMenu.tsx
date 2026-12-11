"use client";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { api } from "@/lib/api";
import { Avatar } from "@/components/common/Avatar";
import { employeeId } from "@/lib/access";
import { useWorkspace } from "@/lib/workspace";
import { accessRequest, serverAccessEnabled } from "@/lib/serverAccess";

export function UserMenu() {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [changing, setChanging] = useState(false);
  const { user, accessRole } = useWorkspace();
  const [firstName, ...lastName] = user.name.trim().split(/\s+/);
  return (
    <details className="group relative">
      <summary aria-label={`Account menu for ${user.name}`} className="flex min-h-10 cursor-pointer list-none items-center gap-2 rounded-xl border border-transparent p-1 hover:bg-canvas sm:border-line sm:px-2.5 [&::-webkit-details-marker]:hidden">
        <Avatar user={user} />
        <span className="hidden max-w-48 min-w-0 lg:block">
          <span className="block truncate text-xs font-semibold text-ink">{user.name}</span>
          {accessRole?.name && <span className="block truncate text-[11px] leading-tight text-muted">{accessRole.name}</span>}
        </span>
        <ChevronDown size={14} aria-hidden="true" className="hidden text-muted group-open:rotate-180 sm:block" />
      </summary>
      <div className="surface absolute right-0 z-30 mt-2 w-56 space-y-2 p-4 shadow-lg">
        <p className="font-semibold">{user.name}</p>
        <p className="text-xs text-muted">{employeeId(user)} · {accessRole?.name}</p>
        {serverAccessEnabled && accessRole?.id === "User" && <>
          <dl className="grid grid-cols-2 gap-x-2 gap-y-1 break-words text-xs">
            {[
              ["First name", user.firstName || firstName], ["Last name", user.lastName || lastName.join(" ")],
              ["Email", user.email], ["Designation", user.designation], ["Department", user.departments?.join(", ")],
              ["Reporting manager", user.reportingManager], ["Account role", accessRole.name],
            ].map(([label, value]) => <div key={label} className="contents"><dt className="text-muted">{label}</dt><dd>{value || "Not set"}</dd></div>)}
          </dl>
          <button type="button" className="button" onClick={() => { setChanging(!changing); setError(""); }}>Change password</button>
          {changing && <form className="space-y-2" onSubmit={async event => {
            event.preventDefault();
            const fields = new FormData(event.currentTarget);
            setPending(true);
            setError("");
            try {
              await accessRequest("/api/auth/session", "PATCH", { password: fields.get("password"), newPassword: fields.get("newPassword") });
              window.location.assign("/login");
            } catch (cause) {
              setError(cause instanceof Error ? cause.message : "Could not change password.");
              setPending(false);
            }
          }}>
            <label>Current password<input name="password" type="password" autoComplete="current-password" required maxLength={256} /></label>
            <label>New password<input name="newPassword" type="password" autoComplete="new-password" required minLength={12} maxLength={256} /></label>
            <button type="submit" className="button primary" disabled={pending}>Save password</button>
          </form>}
        </>}
        <button type="button" className="button" disabled={pending} onClick={async () => {
          setPending(true);
          setError("");
          try {
            await api.signOut();
            window.location.assign("/login");
          } catch {
            setError("Could not sign out. Try again.");
            setPending(false);
          }
        }}>Sign out</button>
        {error && <p role="alert" className="text-xs text-overdue">{error}</p>}
      </div>
    </details>
  );
}
