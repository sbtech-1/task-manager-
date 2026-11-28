"use client";
import { Bell, Menu, Search } from "lucide-react";
import type { ReactNode } from "react";
export function Topbar({
  open,
  toggle,
  search,
  notifications,
  user,
  actions,
  breadcrumb,
}: {
  open: boolean;
  toggle: () => void;
  search?: ReactNode;
  notifications?: ReactNode;
  user?: ReactNode;
  actions?: ReactNode;
  breadcrumb?: string;
}) {
  return (
    <div className="sticky top-0 z-20 flex min-h-12 items-center gap-3 border-b border-line bg-paper px-4 md:px-8">
      <button
        className="icon-button md:hidden"
        onClick={toggle}
        aria-expanded={open}
        aria-controls="workspace-navigation"
        aria-label="Toggle navigation"
      >
        <Menu size={22} />
      </button>
      {breadcrumb && (
        <span className="hidden shrink-0 text-sm font-medium text-secondary md:block">
          {breadcrumb}
        </span>
      )}
      <div className="mx-auto min-w-0 flex-1">
        {search ?? (
          <label className="flex max-w-xs items-center gap-2 text-muted">
            <Search size={21} />
            <input
              aria-label="Search workspace"
              placeholder="Search workspace"
              className="w-full"
            />
          </label>
        )}
      </div>
      {actions}
      {notifications ?? <Bell size={21} />}
      {user ?? (
        <span className="grid h-9 w-9 place-items-center rounded-full bg-soft text-xs font-bold">
          SB
        </span>
      )}
    </div>
  );
}
