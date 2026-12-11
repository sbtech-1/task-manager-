import { Inbox, ListChecks, X } from "lucide-react";
import { sectionById, tabFor } from "@/lib/sections";
import type { TabEntry } from "@/lib/useTabsStore";
import type { KeyboardEvent } from "react";
export function TabItem({
  tab,
  active,
  onActivate,
  onClose,
  onKeyDown,
}: {
  tab: TabEntry;
  active: boolean;
  onActivate: () => void;
  onClose: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
}) {
  const path = tab.href.split(/[?#]/, 1)[0];
  const Icon = path === "/inbox" ? Inbox : path === "/my-tasks" ? ListChecks : sectionById(tab.section).icon;
  const label = path === "/inbox" || path === "/my-tasks" ? tabFor(path).label : tab.label;
  return (
    <div
      role="presentation"
      className={
        "group flex shrink-0 items-center border-b-2 border-r border-r-line " +
        (active
          ? "border-b-sidebar bg-paper text-ink"
          : "border-b-transparent text-muted hover:bg-canvas")
      }
    >
      <button
        id={"workspace-tab-" + tab.id}
        role="tab"
        aria-selected={active}
        aria-controls={active ? "workspace-panel" : undefined}
        tabIndex={active ? 0 : -1}
        onClick={onActivate}
        onKeyDown={onKeyDown}
        className="flex max-w-56 items-center gap-2 px-3 py-2 text-xs font-semibold"
      >
        <Icon size={16} className="shrink-0" />
        <span className="truncate">{label}</span>
      </button>
      <button
        aria-label={"Close " + label + " tab"}
        tabIndex={active ? 0 : -1}
        onClick={onClose}
        className={"mr-1 rounded p-1 hover:bg-soft focus:opacity-100 " + (active ? "opacity-100" : "opacity-0 group-hover:opacity-100")}
      >
        <X size={16} />
      </button>
    </div>
  );
}
