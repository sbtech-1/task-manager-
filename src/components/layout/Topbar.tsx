"use client";
import { Bell, Menu, Search, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
export function Topbar({
  open,
  toggle,
  search,
  notifications,
  user,
  actions,
  breadcrumb,
  sectionIcon: SectionIcon,
}: {
  open: boolean;
  toggle: () => void;
  search?: ReactNode;
  notifications?: ReactNode;
  user?: ReactNode;
  actions?: ReactNode;
  breadcrumb?: string;
  sectionIcon?: LucideIcon;
}) {
  return (
    <div className="sticky top-0 z-20 flex min-h-[4rem] items-center gap-2 border-b border-line bg-paper px-3 sm:gap-4 md:px-6 xl:gap-6 xl:px-8">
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
        <span className="hidden shrink-0 items-center gap-2.5 text-sm font-semibold text-ink md:flex">
          {SectionIcon && <span className="grid size-8 place-items-center rounded-lg bg-[#f6ebe4] text-[#854127]"><SectionIcon size={16} aria-hidden="true" /></span>}
          {breadcrumb}
        </span>
      )}
      <div className="flex min-w-0 flex-1 items-center gap-1">
        <div className="w-full min-w-0 max-w-[27rem]">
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
      </div>
      <div className="flex shrink-0 items-center gap-1 sm:gap-3">
        {notifications ?? <Bell size={21} />}
        {user ?? (
        <span className="grid h-9 w-9 place-items-center rounded-full bg-soft text-xs font-bold">
          SB
        </span>
      )}
      </div>
    </div>
  );
}
