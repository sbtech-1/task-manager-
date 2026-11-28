import type { ReactNode } from "react";
import { ViewSwitcher } from "@/components/tasks/ViewSwitcher";
const views = [
  { id: "list", label: "List" },
  { id: "board", label: "Board" },
  { id: "calendar", label: "Calendar" },
  { id: "overview", label: "Overview" },
] as const;
export type ProjectView = (typeof views)[number]["id"];
export function ProjectTabs({
  view,
  onChange,
  children,
}: {
  view: ProjectView;
  onChange: (view: ProjectView) => void;
  children: ReactNode;
}) {
  return (
    <ViewSwitcher
      items={[...views]}
      value={view}
      onChange={onChange}
      label="Project views"
    >
      {children}
    </ViewSwitcher>
  );
}
