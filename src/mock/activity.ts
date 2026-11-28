import type { Activity, Notification } from "@/types";
import { isOverdue, relativeDate } from "@/lib/dates";
import { tasks } from "./tasks";
export const activity: Activity[] = tasks
  .slice(0, 12)
  .map((task, i) => ({
    id: "a" + i,
    taskId: task.id,
    authorId: task.creatorId,
    description: i % 2 ? "Updated the task status" : "Created the task",
    at: relativeDate(-Math.floor(i / 3), 14 - (i % 3)),
  }));
const kinds: Notification["kind"][] = [
  "Assigned",
  "Mentioned",
  "Commented",
  "Due soon",
  "Overdue",
];
export const notifications: Notification[] = ["u1", "u2", "u4"].flatMap(
  (userId) => {
    const assigned = tasks.filter((task) => task.assigneeIds.includes(userId));
    const relevant = [
      assigned[0],
      tasks.find((task) => task.sharedWith.includes(userId)) ?? assigned[0],
      assigned.find((task) => task.comments.length),
      assigned.find((task) => !isOverdue(task) && task.status !== "Complete"),
      assigned.find((task) => isOverdue(task)),
    ];
    return kinds.flatMap((kind, i) => {
      const task = relevant[i];
      return task
        ? [
            {
              id: userId + "-n" + i,
              userId,
              taskId: task.id,
              kind,
              at: relativeDate(-i, 10),
              read: i > 2,
            },
          ]
        : [];
    });
  },
);
