import Image from "next/image";
import { ArrowUpRight, CalendarDays, ListChecks, TrendingUp, UsersRound } from "lucide-react";
import { format } from "date-fns";
import { WorkspaceLink } from "@/components/layout/WorkspaceLink";
import { serverAccessEnabled } from "@/lib/serverAccess";
import { useWorkspace } from "@/lib/workspace";

export function TodayHeader({ count, loading = false }: { count: number; loading?: boolean }) {
  const { user, accessRole, can } = useWorkspace();
  const shortcuts = [
    { label: "My tasks", href: "/my-tasks", icon: ListChecks, visible: can("Tasks:View") },
    { label: "Leads", href: "/sales/leads", icon: TrendingUp, visible: serverAccessEnabled && can("Leads:View") },
    { label: "Employees", href: "/users", icon: UsersRound, visible: can("Employees:View") },
  ].filter(item => item.visible);

  return (
    <header className="relative isolate mb-7 overflow-hidden rounded-[1.5rem] bg-[#142039] text-white">
      <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[48%] overflow-hidden md:block" aria-hidden="true">
        <Image src="/login-workspace.webp" alt="" fill sizes="(min-width: 1600px) 720px, 40vw" className="object-cover object-center opacity-70" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#142039] via-[#142039]/35 to-[#142039]/10" />
      </div>
      <div className="relative max-w-2xl px-6 py-7 sm:px-9 sm:py-9">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-slate-200">
          <time className="inline-flex items-center gap-2" dateTime={format(new Date(), "yyyy-MM-dd")}>
            <CalendarDays size={15} className="text-[#f0ac89]" aria-hidden="true" />
            {format(new Date(), "EEEE, MMMM d")}
          </time>
          {accessRole?.name && <span>{accessRole.name}</span>}
        </div>
        <h1 className="mt-5 max-w-lg text-balance text-3xl font-semibold tracking-tight !text-white sm:text-[2.65rem] sm:leading-tight">
          Welcome, {user.name.trim()}
        </h1>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-200">
          {loading ? "Review your tasks and deadlines." : count === 0 ? "You’re caught up for today." : count === 1 ? "One item needs your attention today." : `${count} items need your attention today.`}
        </p>
        {shortcuts.length > 0 && <nav aria-label="Workspace shortcuts" className="mt-6 flex flex-wrap gap-2">
          {shortcuts.map(({ href, icon: Icon, label }) => <WorkspaceLink key={href} href={href} label={label}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/25 bg-[#142039] px-3 text-sm font-medium !text-white hover:bg-[#253754]">
            <Icon size={16} className="text-[#f0ac89]" aria-hidden="true" />
            {label}
            <ArrowUpRight size={14} aria-hidden="true" />
          </WorkspaceLink>)}
        </nav>}
      </div>
    </header>
  );
}
