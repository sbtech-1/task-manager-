"use client";
import { ScopedTasks } from "@/lib/workspace";
import { inSection } from "@/lib/sectionData";
import type { OperatingSection } from "@/lib/sections";
import { MyTasks } from "@/components/tasks/MyTasks";
export function SectionTasks({ section }: { section: OperatingSection }) {
  return (
    <ScopedTasks filter={(task) => inSection(task, section)}>
      <MyTasks />
    </ScopedTasks>
  );
}
