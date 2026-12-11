import { Inbox, Layers3, ListChecks } from "lucide-react";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { sections, type Section } from "@/lib/sections";
import { accessRequest } from "@/lib/serverAccess";
import { useWorkspace } from "@/lib/workspace";
import { WorkspaceLink } from "./WorkspaceLink";

const iconColors: Record<Section, string> = {
  home: "bg-[#2463A9]",
  sales: "bg-[#9A4A23]",
  service: "bg-[#197365]",
  billing: "bg-[#7250A3]",
  projects: "bg-[#3D607D]",
  users: "bg-[#A04565]",
  reports: "bg-[#80601D]",
};

export function SectionRail({
  current,
  visibleSections,
  onNavigate,
  employeeTaskLinks = false,
}: {
  current: Section;
  visibleSections: Section[];
  onNavigate: (id: Section) => void;
  employeeTaskLinks?: boolean;
}) {
  const path = usePathname();
  const { user } = useWorkspace();
  const unread = useQuery({
    queryKey: ["task-inbox", user.id, "unread"],
    queryFn: () => accessRequest<{ count: number }>("/api/inbox?view=unread-count"),
    enabled: employeeTaskLinks,
    refetchInterval: 120_000,
  });
  const links = sections.filter(item => visibleSections.includes(item.id)).map(item => ({
    ...item, color: iconColors[item.id], badge: undefined as number | undefined,
  }));
  const railItems = employeeTaskLinks ? [
    ...links.filter(item => item.id === "home"),
    { id: "inbox", href: "/inbox", label: "Inbox", icon: Inbox, color: "bg-[#A04565]", badge: unread.data?.count },
    { id: "my-tasks", href: "/my-tasks", label: "My Tasks", icon: ListChecks, color: "bg-[#7250A3]", badge: undefined },
    ...links.filter(item => item.id !== "home"),
  ] : links;
  return (
    <aside className="h-full w-[4.75rem] shrink-0 overflow-y-auto overscroll-contain border-r border-[#EEE9E3] bg-white px-1.5 py-4 text-[#414651] [scrollbar-width:thin]">
      <div
        className="mx-auto mb-4 grid size-10 place-items-center rounded-xl border border-[#F4E5DA] bg-[#FFF5ED] text-[#A3471B]"
        aria-label="Sellers Buddy"
      >
        <Layers3 size={20} aria-hidden="true" />
      </div>
      <nav aria-label="Sections" className="grid gap-1">
        {railItems.map(({ id, label, href, icon: Icon, color, badge }) => {
            const active = id === "inbox" || id === "my-tasks" ? path === href :
              current === id && !(employeeTaskLinks && (path === "/inbox" || path === "/my-tasks"));
            const style =
              "relative flex min-h-14 w-full flex-col items-center justify-center gap-1.5 rounded-lg px-1 py-2 text-center text-[10px] font-semibold leading-tight focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#B74916] motion-safe:transition-colors " +
              (active
                ? "bg-[#FBF0E9] text-[#292D36] before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-[#F36C21]"
                : "enabled:hover:bg-[#F7F5F2] [&:is(a):hover]:bg-[#F7F5F2]");
            const content = (
              <>
                <span className={`relative grid size-8 shrink-0 place-items-center rounded-[9px] text-white ${color}`}>
                  <Icon size={17} strokeWidth={1.9} aria-hidden="true" />
                  {!!badge && <span className="absolute -right-2 -top-1 rounded-full bg-[#9A4A23] px-1 text-[9px] leading-4">
                    {badge > 99 ? "99+" : badge}<span className="sr-only"> unread notifications</span>
                  </span>}
                </span>
                <span>{label}</span>
                {!href && (
                  <span className="text-[9px] font-normal">Coming soon</span>
                )}
              </>
            );
            return href ? (
              <WorkspaceLink
                key={id}
                href={href}
                active={active}
                className={style}
                onNavigate={() => onNavigate(id === "inbox" || id === "my-tasks" ? current : id as Section)}
              >
                {content}
              </WorkspaceLink>
            ) : (
              <button
                key={id}
                disabled
                className={style + " opacity-60"}
                title="Coming soon"
              >
                {content}
              </button>
            );
          })}
      </nav>
    </aside>
  );
}
