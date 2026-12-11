"use client";
import { Suspense, useState, type ReactNode } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import { sectionFor, sectionById, sections, sectionPermissions } from "@/lib/sections";
import { useTabsStore } from "@/lib/useTabsStore";
import { SectionRail } from "./SectionRail";
import { SectionSidebar } from "./SectionSidebar";
import { WorkspaceTabs } from "./WorkspaceTabs";
import { Topbar } from "./Topbar";
import { UserMenu } from "./UserMenu";
import { NotificationBell } from "./NotificationBell";
import { WorkspaceSearch } from "./WorkspaceSearch";
import { CommandPalette } from "./CommandPalette";
import { WorkspaceProvider, useWorkspace } from "@/lib/workspace";
import { serverAccessEnabled } from "@/lib/serverAccess";
function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const focused = useSearchParams().get("view") === "focused";
  const section = sectionFor(path);
  const [open, setOpen] = useState(false);
  const { can, error, accessRole } = useWorkspace();
  const visibleSections = sections.filter(item => sectionPermissions[item.id].some(can)).map(item => item.id);
  const taskRoute = path.startsWith("/tasks/") || path === "/my-tasks" || path.endsWith("/my-tasks");
  const allowed = taskRoute ? can("Tasks:View") : visibleSections.includes(section);
  const activeId = useTabsStore((state) => state.activeId);
  const close = () => setOpen(false);
  const panel = (
    <>
      {error && (
        <p
          className="mb-4 rounded-md bg-overdue/10 p-3 text-sm text-overdue"
          role="alert"
        >
          {error}
        </p>
      )}
      {allowed ? children : (
        <div className="surface space-y-3 p-6">
          <h1>Access unavailable</h1>
          <p className="text-sm text-muted">Your role does not have access to this page.</p>
          {visibleSections.includes("home") && <Link className="button" href="/home">Back to Home</Link>}
        </div>
      )}
    </>
  );
  if (focused) {
    return <main className="min-h-dvh bg-[#f7f4ef]"><div className="mx-auto max-w-[1550px] p-4 md:p-6 xl:p-8">{panel}</div></main>;
  }

  return (
    <div
      className="min-h-screen md:grid md:grid-cols-[16.75rem_minmax(0,1fr)]"
      onKeyDown={(event) => {
        if (event.key === "Escape") close();
      }}
    >
      {open && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-sidebar/50 md:hidden"
          onClick={close}
        />
      )}
      <div
        id="workspace-navigation"
        className={
          "fixed inset-y-0 left-0 z-40 h-dvh shadow-lg md:sticky md:top-0 md:z-10 md:flex md:shadow-none " +
          (open ? "flex" : "hidden")
        }
      >
        <SectionRail
          current={section}
          visibleSections={visibleSections}
          onNavigate={close}
          employeeTaskLinks={serverAccessEnabled && accessRole?.id === "User" && can("Tasks:View")}
        />
        {allowed && <SectionSidebar section={section} path={path} onClose={close} />}
      </div>
      <div className="min-w-0 bg-[#f7f4ef]">
        <div className="sticky top-0 z-20">
          <Topbar
            open={open}
            toggle={() => setOpen(!open)}
            breadcrumb={sectionById(section).label}
            sectionIcon={sectionById(section).icon}
            search={<WorkspaceSearch />}
            actions={<CommandPalette />}
            notifications={<NotificationBell />}
            user={<UserMenu />}
          />
          <WorkspaceTabs />
        </div>
        <main className="mx-auto max-w-[1550px] p-4 md:p-6 xl:p-8">
          <div
            id="workspace-panel"
            role="tabpanel"
            aria-labelledby={activeId ? "workspace-tab-" + activeId : undefined}
            tabIndex={0}
          >
            {panel}
          </div>
        </main>
      </div>
    </div>
  );
}
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <WorkspaceProvider>
      <Suspense fallback={<div role="status" className="p-6">Loading workspace…</div>}>
        <Shell>{children}</Shell>
      </Suspense>
    </WorkspaceProvider>
  );
}
