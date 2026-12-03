"use client";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { Avatar } from "@/components/common/Avatar";
import { employeeId, sessionEmployeeKey } from "@/lib/access";
import { useWorkspace } from "@/lib/workspace";

export function UserMenu() {
  const { user, accessRole } = useWorkspace();
  return (
    <details className="relative">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-md p-1">
        <Avatar user={user} />
        <span className="hidden text-sm font-semibold lg:inline">{user.name}</span>
        <ChevronDown size={18} />
      </summary>
      <div className="surface absolute right-0 z-30 mt-2 w-56 space-y-2 p-4 shadow-lg">
        <p className="font-semibold">{user.name}</p>
        <p className="text-xs text-muted">{employeeId(user)} · {accessRole?.name}</p>
        <Link href="/login" className="button" onClick={() => sessionStorage.removeItem(sessionEmployeeKey)}>Sign out</Link>
      </div>
    </details>
  );
}
