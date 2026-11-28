import { TaskDetailPanel } from "@/components/tasks/TaskDetailPanel";
export const metadata = { title: "Task details" };

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  // App Router navigation can retain escapes in the task segment.
  let taskId = id;
  try {
    taskId = decodeURIComponent(id);
  } catch {
    // Preserve invalid segments so the task's existing empty state handles them.
  }
  return <TaskDetailPanel id={taskId} />;
}
