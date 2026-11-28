"use client";
import {
  ChartNoAxesCombined,
  FolderKanban,
  House,
  Inbox,
  ListChecks,
  Users,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { Brand } from "./Brand";
import { SidebarItem } from "./SidebarItem";
export const navigation = [
  { href: "/home", label: "Home", icon: House },
  { href: "/inbox", label: "Inbox", icon: Inbox },
  { href: "/my-tasks", label: "My Tasks", icon: ListChecks },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/users", label: "Users", icon: Users, admin: true },
  {
    href: "/reports",
    label: "Reports",
    icon: ChartNoAxesCombined,
    admin: true,
  },
];
export function Sidebar({
  isAdmin,
  open,
  onClose,
}: {
  isAdmin: boolean;
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  return (
    <>
      {open && (
        <button
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-sidebar/50 md:hidden"
        />
      )}
      <aside
        id="workspace-navigation"
        inert={!open}
        className={`fixed inset-y-0 left-0 z-40 w-60 flex-col bg-sidebar p-5 md:sticky md:top-0 md:flex md:h-screen ${open ? "flex" : "hidden"}`}
      >
        <Brand />
        <nav aria-label="Workspace" className="mt-10 grid gap-1">
          {navigation
            .filter((item) => !item.admin || isAdmin)
            .map((item) => (
              <SidebarItem
                key={item.href}
                {...item}
                active={
                  pathname === item.href || pathname.startsWith(item.href + "/")
                }
                onNavigate={onClose}
              />
            ))}
        </nav>
      </aside>
    </>
  );
}
