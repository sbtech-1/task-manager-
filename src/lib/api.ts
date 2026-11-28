import { users } from "@/mock/users";
import { clients } from "@/mock/clients";
import { projects } from "@/mock/projects";
import { tasks } from "@/mock/tasks";
import { activity, notifications } from "@/mock/activity";
import type {
  Activity,
  Client,
  Comment,
  Notification,
  Task,
  User,
} from "@/types";
import { relativeDate } from "./dates";
import { bundleEndDate } from "./onboarding";

type ClientNotice = {
  id: string;
  userId: string;
  clientId: string;
  kind: "Client added" | "Reminder due";
  at: string;
  read: boolean;
};
const clientNotices: ClientNotice[] = [
  {
    id: "client-added-demo",
    userId: "u1",
    clientId: "c4",
    kind: "Client added",
    at: relativeDate(-1, 11),
    read: false,
  },
  {
    id: "client-reminder-demo",
    userId: "u1",
    clientId: "c1",
    kind: "Reminder due",
    at: relativeDate(0, 9),
    read: false,
  },
  {
    id: "client-manager-reminder",
    userId: "u2",
    clientId: "c1",
    kind: "Reminder due",
    at: relativeDate(0, 9),
    read: false,
  },
];
const demoTask = tasks[0];
const onboardingTasks: Task[] = [
  {
    ...demoTask,
    id: "onboarding-indigo",
    title: "Collect brand approval documents",
    clientId: "c4",
    projectId: "",
    department: "Service",
    creatorId: "u2",
    assigneeIds: ["u4", "u2"],
    due: relativeDate(-1),
    comments: [],
    attachments: [],
    subtasks: [],
  },
  {
    ...demoTask,
    id: "onboarding-juniper",
    title: "Verify payout and tax information",
    clientId: "c5",
    projectId: "",
    department: "Billing",
    creatorId: "u3",
    assigneeIds: ["u7", "u3", "u1"],
    due: relativeDate(1),
    comments: [],
    attachments: [],
    subtasks: [],
  },
];
const departmentNotices: Notification[] = [
  {
    id: "service-assigned-demo",
    userId: "u1",
    taskId: "onboarding-indigo",
    kind: "Assigned",
    at: relativeDate(-1, 10),
    read: false,
  },
  {
    id: "service-mention-demo",
    userId: "u1",
    taskId: "account-operations-1",
    kind: "Mentioned",
    at: relativeDate(0, 10),
    read: false,
  },
  {
    id: "billing-reminder-demo",
    userId: "u1",
    taskId: "onboarding-juniper",
    kind: "Due soon",
    at: relativeDate(0, 10),
    read: false,
  },
  {
    id: "billing-assigned-demo",
    userId: "u1",
    taskId: "onboarding-juniper",
    kind: "Assigned",
    at: relativeDate(-1, 10),
    read: false,
  },
];
const db = {
  users: [...users],
  clients: structuredClone(clients),
  projects,
  tasks: [...tasks, ...onboardingTasks],
  activity: [...activity],
  notifications: [...notifications, ...departmentNotices],
  clientNotices,
};
export type Workspace = typeof db;
const storageKey = "sb-mock-workspace-v2";
let restored = false;
function restore() {
  if (restored || typeof window === "undefined") return;
  restored = true;
  try {
    const saved = window.sessionStorage.getItem(storageKey);
    if (saved) {
      const workspace: Workspace = JSON.parse(saved);
      if (
        Array.isArray(workspace.clients) &&
        Array.isArray(workspace.clientNotices)
      ) {
        Object.assign(db, workspace);
      }
    }
  } catch {
    // The demo remains usable when browser storage is unavailable.
  }
}
function snapshot() {
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(storageKey, JSON.stringify(db));
    } catch {
      // Continue with the in-memory workspace if storage is full or blocked.
    }
  }
  return structuredClone(db);
}
const now = () => new Date().toISOString();
function findTask(id: string) {
  const task = db.tasks.find((item) => item.id === id);
  if (!task) throw new Error("Task could not be found.");
  return task;
}
function log(taskId: string, authorId: string, description: string) {
  const item: Activity = {
    id: crypto.randomUUID(),
    taskId,
    authorId,
    description,
    at: now(),
  };
  db.activity.unshift(item);
}
function notify(
  taskId: string,
  userId: string,
  kind: "Assigned" | "Mentioned" | "Commented",
) {
  db.notifications.unshift({
    id: crypto.randomUUID(),
    userId,
    taskId,
    kind,
    at: now(),
    read: false,
  });
}
// TODO: Replace the in-memory adapter with the authenticated workspace API.
export const api = {
  async read() {
    restore();
    return snapshot();
  },
  async createClient(
    input: Omit<Client, "id" | "status" | "tasks" | "checklist" | "createdAt">,
  ) {
    if (
      db.clients.some(
        (client) => client.name.toLowerCase() === input.name.toLowerCase(),
      )
    )
      throw new Error("A client with this name already exists.");
    const id = crypto.randomUUID();
    db.clients.unshift({
      ...input,
      bundle: input.bundle
        ? {
            ...input.bundle,
            endDate: bundleEndDate(
              input.bundle.startDate,
              input.bundle.validityMonths,
            ),
          }
        : null,
      id,
      status: "New",
      tasks: [],
      checklist: [],
      createdAt: now(),
    });
    db.clientNotices.unshift({
      id: crypto.randomUUID(),
      userId: input.accountManagerId,
      clientId: id,
      kind: "Client added",
      at: now(),
      read: false,
    });
    return snapshot();
  },
  async setChecklist(clientId: string, key: string, done: boolean) {
    const client = db.clients.find((item) => item.id === clientId);
    if (!client) throw new Error("Client could not be found.");
    client.checklist = done
      ? [...new Set([...client.checklist, key])]
      : client.checklist.filter((item) => item !== key);
    return snapshot();
  },
  async markSectionRead(userId: string, ids: string[]) {
    for (const item of [...db.notifications, ...db.clientNotices]) {
      if (item.userId === userId && ids.includes(item.id)) item.read = true;
    }
    return snapshot();
  },
  async updateTask(
    id: string,
    patch: Partial<Task>,
    actor: string,
    description: string,
  ) {
    Object.assign(findTask(id), patch);
    log(id, actor, description);
    return snapshot();
  },
  async createTask(input: Omit<Task, "id">) {
    const client = input.clientId
      ? db.clients.find((item) => item.id === input.clientId)
      : undefined;
    if (input.clientId && !client)
      throw new Error("Client could not be found.");
    const id = crypto.randomUUID();
    db.tasks.unshift({ ...input, id });
    if (client) client.tasks.unshift(id);
    log(id, input.creatorId, "Created the task");
    input.assigneeIds
      .filter((userId) => userId !== input.creatorId)
      .forEach((userId) => notify(id, userId, "Assigned"));
    return snapshot();
  },
  async comment(
    id: string,
    authorId: string,
    text: string,
    mentions: string[],
  ) {
    const task = findTask(id);
    const comment: Comment = {
      id: crypto.randomUUID(),
      authorId,
      text,
      mentions,
      at: now(),
    };
    task.comments.push(comment);
    log(id, authorId, "Added a comment");
    mentions
      .filter((userId) => userId !== authorId)
      .forEach((userId) => notify(id, userId, "Mentioned"));
    task.assigneeIds
      .filter((userId) => userId !== authorId && !mentions.includes(userId))
      .forEach((userId) => notify(id, userId, "Commented"));
    return snapshot();
  },
  async addUser(input: Omit<User, "id" | "invitedDate">) {
    if (
      db.users.some(
        (user) => user.email.toLowerCase() === input.email.toLowerCase(),
      )
    )
      throw new Error("A user with this email already exists.");
    db.users.push({ ...input, id: crypto.randomUUID(), invitedDate: now() });
    return snapshot();
  },
  async markRead(userId: string, id?: string) {
    db.notifications
      .filter((item) => item.userId === userId && (!id || item.id === id))
      .forEach((item) => {
        item.read = true;
      });
    return snapshot();
  },
};
