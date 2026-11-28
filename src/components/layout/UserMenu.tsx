"use client";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { Avatar } from "@/components/common/Avatar";
import { roles } from "@/lib/constants";
import { useWorkspace } from "@/lib/workspace";
import { clearDemoRole } from "@/lib/demoRole";
export function UserMenu() {
  const { user, role, setRole } = useWorkspace();
  return (
    <details className="relative">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-md p-1">
        <Avatar user={user} />
        <span className="hidden text-sm font-semibold lg:inline">
          {user.name}
        </span>
        <ChevronDown size={20} />
      </summary>
      <div className="surface absolute shadow-lg right-0 z-30 mt-2 w-52 space-y-4 p-4">
        <label>
          Demo role
          <select
            value={role}
            onChange={(event) => {
              const next = roles.find((item) => item === event.target.value);
              if (next) setRole(next);
            }}
          >
            {roles.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <Link
          href="/login"
          onClick={clearDemoRole}
          className="text-sm font-medium"
        >
          Sign out
        </Link>
      </div>
    </details>
  );
}
