import type { OperatingSection } from "./sections";
import type { Task } from "@/types";
import type { Workspace } from "./api";
export function inSection(task: Task, section: OperatingSection) {
  return section === "service"
    ? task.department === "Service" ||
        (!!task.clientId && task.department !== "Billing")
    : task.department === "Billing" || task.department === "Activation";
}
export function sectionNotifications(
  data: Workspace,
  section: OperatingSection,
  userId: string,
) {
  const tasks = data.notifications.flatMap((item) => {
    if (item.userId !== userId) return [];
    const task = data.tasks.find((task) => task.id === item.taskId);
    if (!task || !inSection(task, section)) return [];
    const titles = {
      Assigned: "Task assigned",
      Mentioned: "You were mentioned",
      Commented: "New comment",
      "Due soon": "Reminder due",
      Overdue: "Task overdue",
    };
    return [
      {
        ...item,
        title: titles[item.kind],
        subject: task.title,
        href: "/tasks/" + task.id,
      },
    ];
  });
  const clients = data.clientNotices.flatMap((item) => {
    if (item.userId !== userId || section !== "service") return [];
    const client = data.clients.find((client) => client.id === item.clientId);
    return client
      ? [
          {
            ...item,
            title: item.kind,
            subject: client.name,
            href: "/clients/" + client.id,
          },
        ]
      : [];
  });
  return [...tasks, ...clients].sort((a, b) => b.at.localeCompare(a.at));
}
