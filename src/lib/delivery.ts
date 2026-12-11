export const deliveryStatuses = ["To Do", "In Progress", "Review", "Complete"] as const;
export const deliveryPriorities = ["Low", "Medium", "High", "Urgent"] as const;
export type DeliveryProject = { id: string; clientName: string; service: string; deadline: string | null; status: string;
  driveUrl: string | null; team: { id: string; name: string }[]; canManage: number };
export type DeliveryTask = {
  id: string; projectId: string; title: string; assigneeName: string; creatorName: string; dueOn: string;
  status: typeof deliveryStatuses[number]; service: string; clientName: string;
  assignedToMe: number; createdByMe: number;
  description: string; notes: string; priority: typeof deliveryPriorities[number]; dueTime: string; driveUrl: string;
  createdAt: string | null;
};
export type TaskNotice = { id: number; taskId: string; title: string; event: string; createdAt: string; read: number; sender: string | null };
export const taskNoticeTime = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata",
});
export type TaskComment = { id: string; parentId: string | null; body: string; driveUrl: string | null; author: string };
export type DeliveryDirectory = {
  projects: DeliveryProject[];
  tasks: DeliveryTask[];
  employees: { id: string; name: string; employeeId: string; role: string }[];
  unplanned: { activationId: string; clientName: string; service: string }[];
};

export const taskFilters = [
  { id: "all", label: "All Tasks" }, { id: "assigned", label: "Assigned to Me" },
  { id: "created", label: "Created by Me" }, { id: "day", label: "My Day" },
  { id: "progress", label: "In Progress" }, { id: "completed", label: "Completed" },
  { id: "overdue", label: "Overdue" },
] as const;

export function workplaceTime(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(now);
  const read = (key: string) => parts.find(part => part.type === key)?.value ?? "";
  return { day: [read("year"), read("month"), read("day")].join("-"), time: read("hour") + ":" + read("minute") };
}

export function matchesTask(task: DeliveryTask, filter: string, clock = workplaceTime()) {
  if (filter === "all") return true;
  if (filter === "created") return !!task.createdByMe;
  if (!task.assignedToMe) return false;
  if (filter === "assigned") return true;
  if (filter === "completed") return task.status === "Complete";
  if (filter === "progress") return task.status === "In Progress";
  if (task.status === "Complete") return false;
  if (filter === "day") return task.dueOn === clock.day;
  return filter === "overdue" && (task.dueOn < clock.day ||
    (task.dueOn === clock.day && !!task.dueTime && task.dueTime < clock.time));
}
