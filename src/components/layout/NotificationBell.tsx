"use client";
import { Bell } from "lucide-react";
import { usePathname } from "next/navigation";
import { useWorkspace } from "@/lib/workspace";
import { sectionFor } from "@/lib/sections";
import { sectionNotifications } from "@/lib/sectionData";
import { WorkspaceLink } from "./WorkspaceLink";
import { serverAccessEnabled } from "@/lib/serverAccess";
export function NotificationBell() {
  const { data, user } = useWorkspace();
  const section =
    sectionFor(usePathname()) === "billing" ? "billing" : "service";
  const total = sectionNotifications(data, section, user.id).filter(
    (item) => !item.read,
  ).length;
  return (
    <WorkspaceLink
      href={serverAccessEnabled ? "/inbox" : "/" + section + "/inbox"}
      className="icon-button relative shrink-0 rounded-xl border border-line bg-paper"
    >
      <span className="sr-only">Inbox, {total} unread notifications</span>
      <Bell size={21} aria-hidden="true" />
      {total > 0 && (
        <span
          aria-hidden="true"
          className="absolute right-0.5 top-0.5 grid min-w-4 place-items-center rounded-full bg-[#854127] px-0.5 text-[10px] font-bold text-paper"
        >
          {total}
        </span>
      )}
    </WorkspaceLink>
  );
}
