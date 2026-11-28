"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTabsStore } from "@/lib/useTabsStore";
import { useWorkspace } from "@/lib/workspace";
import { tabFor } from "@/lib/sections";
import { TabItem } from "./TabItem";
export function WorkspaceTabs() {
  const path = usePathname();
  const router = useRouter();
  const { data } = useWorkspace();
  const name = data.clients.find(
    (client) => path === "/clients/" + client.id,
  )?.name;
  const { tabs, activeId, open, activate, close } = useTabsStore();
  useEffect(() => {
    open(tabFor(path, name));
  }, [path, name, open]);
  useEffect(() => {
    document
      .getElementById("workspace-tab-" + activeId)
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [activeId]);
  function select(id: string) {
    const tab = tabs.find((item) => item.id === id);
    if (tab) {
      activate(id);
      if (tab.href !== path) router.push(tab.href);
    }
  }
  function remove(id: string) {
    const next = close(id);
    if (id === activeId) {
      if (!next) open(tabFor("/home"));
      const href = next?.href ?? "/home";
      if (href !== path) router.push(href);
      if (next) document.getElementById("workspace-tab-" + next.id)?.focus();
    }
  }
  return (
    <div
      role="tablist"
      aria-label="Workspace tabs"
      className="flex min-h-11 gap-1 overflow-x-auto border-b border-line bg-canvas px-2 pt-1 sm:px-4"
    >
      {tabs.map((tab, index) => (
        <TabItem
          key={tab.id}
          tab={tab}
          active={tab.id === activeId}
          onActivate={() => select(tab.id)}
          onClose={() => remove(tab.id)}
          onKeyDown={(event) => {
            const step =
              event.key === "ArrowLeft"
                ? -1
                : event.key === "ArrowRight"
                  ? 1
                  : 0;
            if (event.key === "Delete") {
              event.preventDefault();
              remove(tab.id);
              return;
            }
            const target =
              event.key === "Home"
                ? tabs[0]
                : event.key === "End"
                  ? tabs.at(-1)
                  : step
                    ? tabs[(index + step + tabs.length) % tabs.length]
                    : undefined;
            if (target) {
              event.preventDefault();
              select(target.id);
              document.getElementById("workspace-tab-" + target.id)?.focus();
            }
          }}
        />
      ))}
    </div>
  );
}
