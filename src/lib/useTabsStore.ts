"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Section } from "./sections";
export type TabEntry = {
  id: string;
  href: string;
  label: string;
  section: Section;
};
type TabInput = Omit<TabEntry, "id">;
type State = {
  tabs: TabEntry[];
  activeId: string;
  history: string[];
  open: (tab: TabInput, duplicate?: boolean) => void;
  activate: (id: string) => void;
  close: (id: string) => TabEntry | undefined;
};
export const useTabsStore = create<State>()(
  persist(
    (set, get) => ({
      tabs: [],
      activeId: "",
      history: [],
      open(tab, duplicate = false) {
        const { tabs, activeId, activate } = get();
        const existing =
          tabs.find((item) => item.id === activeId && item.href === tab.href) ??
          tabs.find((item) => item.href === tab.href);
        if (existing && !duplicate) {
          if (existing.label !== tab.label)
            set({
              tabs: tabs.map((item) =>
                item.href === tab.href ? { ...item, label: tab.label } : item,
              ),
            });
          activate(existing.id);
          return;
        }
        const id = crypto.randomUUID();
        set({ tabs: [...tabs, { ...tab, id }] });
        activate(id);
      },
      activate(id) {
        const { history, tabs } = get();
        if (tabs.some((tab) => tab.id === id))
          set({
            activeId: id,
            history: [...history.filter((item) => item !== id), id],
          });
      },
      close(id) {
        const state = get();
        const tabs = state.tabs.filter((tab) => tab.id !== id);
        const history = state.history.filter((item) => item !== id);
        const next =
          state.activeId === id
            ? (tabs.find((tab) => tab.id === history.at(-1)) ?? tabs.at(-1))
            : tabs.find((tab) => tab.id === state.activeId);
        set({ tabs, history, activeId: next?.id ?? "" });
        return next;
      },
    }),
    {
      name: "sb-workspace-tabs",
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        tabs: state.tabs,
        activeId: state.activeId,
        history: state.history,
      }),
    },
  ),
);
