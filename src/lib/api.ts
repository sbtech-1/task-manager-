import { accessRequest, serverAccessEnabled } from "./serverAccess";
import { assignedRole, demoPasswordDigest, employeeId, initialRoles, demoEmployeePassword, sessionEmployeeKey, type AccessRole, type Permission } from "./access";
import { users } from "@/mock/users";
import { clients } from "@/mock/clients";
import { projects } from "@/mock/projects";
import { tasks } from "@/mock/tasks";
import { activity, notifications } from "@/mock/activity";
import type {
  Activity,
  Client,
  ClientActivity,
  ClientStatus,
  Comment,
  Notification,
  Marketplace,
  MarketplaceStatus,
  Task,
  User,
} from "@/types";
import { relativeDate } from "./dates";
import { bundleEndDate } from "./onboarding";
import { logActivity } from "./activity";
import { onboardingOpener, onboardingSavedEvent } from "./onboardingWindow";
import { mockRenewals } from "./renewals";
import { validDriveUrl, type ClientDocuments } from "./documentStatus";
import type { DocumentId } from "./clientIntake";
import {
  generateOnboardingTasks,
  incompleteDependencies,
  marketplaceStatus,
  targetMarketplaces,
} from "./onboardingTemplates";

type ClientNotice = {
  id: string;
  userId: string;
  clientId: string;
  kind: "Client added" | "Reminder due" | "Mentioned in client note";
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
  accessRoles: structuredClone(initialRoles),
  employeePasswords: {} as Record<string, string>,
  users: [...users],
  clients: structuredClone(clients),
  projects,
  tasks: [...tasks, ...onboardingTasks],
  activity: [...activity],
  notifications: [...notifications, ...departmentNotices],
  clientNotices,
  clientActivity: [] as ClientActivity[],
};
function record(
  clientId: string,
  actorId: string,
  kind: ClientActivity["kind"],
  detail: string,
  at?: string,
) {
  logActivity(db.clientActivity, { clientId, actorId, kind, detail }, at);
}
function migrateOnboarding() {
  for (const client of db.clients) {
    if (
      !client.tasks.some((id) =>
        db.tasks.some((task) => task.id === id && task.onboardingStep),
      )
    ) {
      const generated = generateOnboardingTasks(
        client,
        db.users,
        client.accountManagerId,
        true,
      );
      db.tasks.push(...generated);
      client.tasks.push(...generated.map((task) => task.id));
    }
    if (
      !db.clientActivity.some(
        (item) => item.clientId === client.id && item.kind === "Client created",
      )
    ) {
      record(
        client.id,
        client.accountManagerId,
        "Client created",
        client.name,
        client.createdAt,
      );
      if (client.reminder)
        record(
          client.id,
          client.accountManagerId,
          "Reminder set",
          client.reminder.date +
            (client.reminder.note ? " · " + client.reminder.note : ""),
          client.createdAt,
        );
    }
  }
}
export type Workspace = Omit<typeof db, "employeePasswords"> & {
  renewals: ReturnType<typeof mockRenewals>;
  userId?: string;
};
type AccessDirectory = Pick<Workspace, "users" | "accessRoles" | "userId">;
const serverWorkspace = (directory: AccessDirectory | null, clients: Client[] = []): Workspace => ({
  users: directory?.users ?? [], accessRoles: directory?.accessRoles ?? [], userId: directory?.userId,
  clients, projects: [], tasks: [], activity: [], notifications: [], clientNotices: [], clientActivity: [], renewals: [],
});

const storageKey = "sb-mock-workspace-v2";
let restored = false;
function restore(force = false) {
  if ((!force && restored) || typeof window === "undefined") return;
  restored = true;
  try {
    const saved = onboardingOpener()?.sessionStorage.getItem(storageKey) ?? window.sessionStorage.getItem(storageKey);
    if (saved) {
      const workspace: typeof db = JSON.parse(saved);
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
  migrateOnboarding();
}
function snapshot() {
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(storageKey, JSON.stringify(db));
    } catch {
      // Continue with the in-memory workspace if storage is full or blocked.
    }
  }
  const { employeePasswords, ...workspace } = db;
  void employeePasswords;
  return { ...structuredClone(workspace), renewals: mockRenewals(clients) };
}
const now = () => new Date().toISOString();
function findTask(id: string) {
  const task = db.tasks.find((item) => item.id === id);
  if (!task) throw new Error("Task could not be found.");
  return task;
}
function findClient(id: string) {
  const client = db.clients.find((item) => item.id === id);
  if (!client) throw new Error("Client could not be found.");
  return client;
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
function requirePermission(permission: Permission) {
  restore();
  const id = (onboardingOpener()?.sessionStorage ?? window.sessionStorage).getItem(sessionEmployeeKey);
  const actor = db.users.find(user => user.id === id && user.status === "Active" && !user.accountLocked);
  if (!actor || !assignedRole(actor, db.accessRoles)?.permissions.includes(permission)) {
    throw new Error("Your role does not allow this action.");
  }
  return actor;
}

export const api = {
  async signOut() {
    if (serverAccessEnabled) await accessRequest("/api/auth/session", "DELETE");
    window.sessionStorage.removeItem(sessionEmployeeKey);
  },
  async signInEmployee(id: string, password: string, newPassword?: string, code?: string) {
    if (serverAccessEnabled) {
      const session = await accessRequest<{ employeeId: string; role: AccessRole }>("/api/auth/session", "POST", { employeeId: id, password, newPassword, code });
      return { id: session.employeeId, role: session.role };
    }
    restore();
    const employee = db.users.find(user => employeeId(user) === id.trim().toUpperCase());
    if (!employee) throw new Error("That ID or password doesn't match. Check and try again.");
    const digest = db.employeePasswords[employee.id];
    const validPassword = digest ? digest === await demoPasswordDigest(password) : users.some(user => user.id === employee.id) && password === demoEmployeePassword(employeeId(employee));
    if (!validPassword) throw new Error("That ID or password doesn't match. Check and try again.");
    if (employee.accountLocked) throw new Error("This account is locked. Contact your administrator.");
    if (employee.status !== "Active") throw new Error("This account is inactive. Contact your administrator.");
    window.sessionStorage.setItem(sessionEmployeeKey, employee.id);
    return { id: employeeId(employee), role: assignedRole(employee, db.accessRoles) };
  },
  async changeEmployeeRole(id: string, accessRoleId: string) {
    await accessRequest("/api/access", "POST", { kind: "employee-role", id, accessRoleId });
    return this.read();
  },
  async saveEmployee(id: string | undefined, input: Pick<User, "name" | "firstName" | "lastName" | "email" | "mobile" | "departments" | "joiningDate" | "status" | "accessRoleId">, password: string) {
    if (serverAccessEnabled) {
      await accessRequest("/api/access", "POST", { ...input, kind: "employee", id, password });
      return this.read();
    }
    const actor = requirePermission(id ? "Employees:Edit" : "Employees:Create");
    const existing = db.users.find(user => user.id === id);
    if (id && !existing) throw new Error("Employee could not be found.");
    if (!existing || input.accessRoleId !== (existing.accessRoleId ?? existing.role)) requirePermission("Employees:Assign");
    if (!input.name.trim() || !input.email.trim() || !db.accessRoles.some(role => role.id === input.accessRoleId)) throw new Error("Enter a name, email and valid role.");
    if (db.users.some(user => user.id !== id && user.email.toLowerCase() === input.email.trim().toLowerCase())) throw new Error("That email is already assigned.");
    if (existing?.id === actor.id && (input.status !== "Active" || input.accessRoleId !== (actor.accessRoleId ?? actor.role))) throw new Error("Another authorized employee must change your own access.");
    if ((!existing || password) && password.length < 8) throw new Error("Enter a demo password with at least 8 characters.");
    const passwordDigest = password ? await demoPasswordDigest(password) : undefined;
    const nextNumber = Math.max(0, ...db.users.map(user => Number(employeeId(user).slice(3)) || 0)) + 1;
    const employee = existing ?? { id: crypto.randomUUID(), employeeId: `EMP${String(nextNumber).padStart(3, "0")}`, role: "User" as const, invitedDate: now() };
    const updated: User = { ...employee, ...input, name: input.name.trim(), email: input.email.trim() };
    if (existing) Object.assign(existing, updated);
    else db.users.push(updated);
    if (passwordDigest) db.employeePasswords[updated.id] = passwordDigest;
    return snapshot();
  },
  async saveAccessRole(input: AccessRole) {
    if (serverAccessEnabled) {
      await accessRequest("/api/access", "POST", { ...input, kind: "role" });
      return this.read();
    }
    const actor = requirePermission(input.id ? "Roles & Permissions:Edit" : "Roles & Permissions:Create");
    const name = input.name.trim();
    if (!name) throw new Error("Enter a role name.");
    if (db.accessRoles.some(role => role.id !== input.id && role.name.toLowerCase() === name.toLowerCase())) throw new Error("That role name already exists.");
    if (input.id === (actor.accessRoleId ?? actor.role) && !["Roles & Permissions:View", "Roles & Permissions:Edit"].every(permission => input.permissions.includes(permission as Permission))) throw new Error("Keep permission to view and edit your current role.");
    const existing = db.accessRoles.find(role => role.id === input.id);
    if (input.id && !existing) throw new Error("Role could not be found.");
    if (existing) Object.assign(existing, { ...input, name });
    else db.accessRoles.push({ ...input, id: crypto.randomUUID(), name });
    return snapshot();
  },
  async setClientDocument(
    id: string,
    key: DocumentId,
    document: NonNullable<ClientDocuments[DocumentId]>,
    actor: string,
  ) {
    if (serverAccessEnabled) {
      await accessRequest("/api/clients", "PATCH", { id, key, document });
      return this.read();
    }
    const client = findClient(id);
    if (!validDriveUrl(document.driveUrl ?? ""))
      throw new Error("Invalid Google Drive URL.");
    client.documents = { ...client.documents, [key]: document };
    record(
      id,
      actor,
      "Document updated",
      key.toUpperCase() + " · " + document.status,
    );
    return snapshot();
  },
  async read(): Promise<Workspace> {
    if (serverAccessEnabled) {
      const [directory, records] = await Promise.all([
        accessRequest<AccessDirectory | null>("/api/access"),
        accessRequest<{ clients: Client[] } | null>("/api/clients"),
      ]);
      return serverWorkspace(directory, records?.clients);
    }
    restore();
    return snapshot();
  },
  async refreshFromSession() {
    if (serverAccessEnabled) return this.read();
    restore(true);
    return snapshot();
  },
  async createClient(
    input: Omit<Client, "id" | "status" | "tasks" | "checklist" | "createdAt"> & { salesLeadId?: string },
    actorId: string,
  ) {
    const opener = onboardingOpener();
    if (serverAccessEnabled) {
      await accessRequest("/api/clients", "POST", input);
      opener?.dispatchEvent(new Event(onboardingSavedEvent));
      return this.read();
    }
    if (opener) restore(true);
    requirePermission("Onboarding:Create");
    if (
      db.clients.some(
        (client) => client.name.toLowerCase() === input.name.toLowerCase(),
      )
    )
      throw new Error("A client with this name already exists.");
    const id = crypto.randomUUID();
    const client: Client = {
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
      createdAt: now(),
    };
    const generated = generateOnboardingTasks(client, db.users, actorId);
    client.tasks = generated.map((task) => task.id);
    db.clients.unshift(client);
    db.tasks.unshift(...generated);
    record(id, actorId, "Client created", client.name, client.createdAt);
    if (client.reminder)
      record(
        id,
        actorId,
        "Reminder set",
        client.reminder.date +
          (client.reminder.note ? " · " + client.reminder.note : ""),
      );
    if (client.intake?.notes)
      record(id, actorId, "Note added", client.intake.notes);
    db.clientNotices.unshift({
      id: crypto.randomUUID(),
      userId: input.accountManagerId,
      clientId: id,
      kind: "Client added",
      at: now(),
      read: false,
    });
    const result = snapshot();
    if (opener) {
      try {
        opener.sessionStorage.setItem(storageKey, JSON.stringify(db));
        opener.dispatchEvent(new Event(onboardingSavedEvent));
      } catch {
        // The onboarding tab retains the saved client if its opener is unavailable.
      }
    }
    return result;
  },
  async setMarketplaceStatus(
    clientId: string,
    marketplace: Marketplace,
    status: MarketplaceStatus,
    actorId: string,
  ) {
    const client = findClient(clientId);
    if (!targetMarketplaces(client).includes(marketplace))
      throw new Error("Marketplace is not in the onboarding plan.");
    const previous = marketplaceStatus(client, marketplace);
    if (previous === status) return snapshot();
    client.marketplaceStatuses = {
      ...client.marketplaceStatuses,
      [marketplace]: status,
    };
    record(
      clientId,
      actorId,
      "Marketplace status changed",
      marketplace + " · " + previous + " → " + status,
    );
    return snapshot();
  },
  async setClientStatus(
    clientId: string,
    status: ClientStatus,
    actorId: string,
  ) {
    if (serverAccessEnabled) {
      await accessRequest("/api/clients", "PATCH", { id: clientId, status });
      return this.read();
    }

    const client = findClient(clientId);
    if (client.status === status) return snapshot();
    client.marketplaceStatuses = Object.fromEntries(
      targetMarketplaces(client).map((marketplace) => [
        marketplace,
        marketplaceStatus(client, marketplace),
      ]),
    );
    record(
      clientId,
      actorId,
      "Client status changed",
      client.status + " → " + status,
    );
    client.status = status;
    return snapshot();
  },
  async addClientNote(
    clientId: string,
    actorId: string,
    text: string,
    mentions: string[],
  ) {
    findClient(clientId);
    const note = text.trim();
    if (!note || note.length > 2000)
      throw new Error("Enter a note of up to 2,000 characters.");
    record(clientId, actorId, "Note added", note);
    for (const userId of new Set(mentions)) {
      if (userId !== actorId && db.users.some((user) => user.id === userId)) {
        db.clientNotices.unshift({
          id: crypto.randomUUID(),
          userId,
          clientId,
          kind: "Mentioned in client note",
          at: now(),
          read: false,
        });
      }
    }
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
    const task = findTask(id);
    if (task.onboardingStep && patch.status && task.status !== patch.status) {
      if (patch.status === "Complete") {
        const blockers = incompleteDependencies(task, db.tasks);
        if (blockers.length)
          throw new Error("Blocked by: " + blockers.join(", "));
      } else if (
        task.status === "Complete" &&
        db.tasks.some(
          (item) =>
            item.status === "Complete" &&
            item.onboardingStep?.dependsOn.includes(id),
        )
      ) {
        throw new Error("Reopen completed dependent steps first.");
      }
      if (
        task.clientId &&
        (patch.status === "Complete" || task.status === "Complete")
      ) {
        record(
          task.clientId,
          actor,
          patch.status === "Complete" ? "Step completed" : "Step reopened",
          task.title,
        );
      }
    }
    Object.assign(task, patch);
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
    if (client) {
      client.tasks.unshift(id);
      record(client.id, input.creatorId, "Task added", input.title);
    }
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
