"use client";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { api } from "@/lib/api";
import { Avatar } from "@/components/common/Avatar";
import { employeeId } from "@/lib/access";
import { useWorkspace } from "@/lib/workspace";

export function UserMenu() {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const { user, accessRole } = useWorkspace();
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
