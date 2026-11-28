import { differenceInCalendarDays, parseISO } from "date-fns";
import type { Client, Role, Task, User } from "@/types";
import type { Workspace } from "./api";
import { isOverdue } from "./dates";
import { pendingDocuments } from "./documentStatus";
import { hasStalled } from "./renewals";
export type AttentionEntry = {
  id: string;
  title: string;
  client?: Client;
  why: string;
  when: string;
  href: string;
  task?: Task;
};
export type UpcomingEntry = {
  id: string;
  title: string;
  client?: Client;
  date: string;
  href: string;
};
export type WorkloadRow = {
  user: User;
  clients: number;
  open: number;
  overdue: number;
};
export function getToday(
  data: Workspace,
  user: User,
  role: Role,
  now = new Date(),
) {
  const people = data.users.filter(
    (person) =>
      person.status === "Active" &&
      (role === "Admin" ||
        person.id === user.id ||
        (role === "Manager" && person.managerId === user.id)),
  );
  const ids = new Set(people.map((person) => person.id));
  const clients = data.clients.filter((client) =>
    ids.has(client.accountManagerId),
  );
  const tasks = data.tasks.filter(
    (task) =>
      task.status !== "Complete" &&
      (role === "Admin" || task.assigneeIds.some((id) => ids.has(id))),
  );
  const clientFor = (task: Task) =>
    data.clients.find(
      (client) =>
        client.id ===
          (task.clientId ??
            data.projects.find((project) => project.id === task.projectId)
              ?.clientId) || client.tasks.includes(task.id),
    );
  const age = (value: string) => differenceInCalendarDays(now, parseISO(value));
  const taskHref = (id: string) => "/tasks/" + encodeURIComponent(id);
  const clientHref = (id: string) => "/clients/" + id;
  const attention: AttentionEntry[] = [];
  const upcoming: UpcomingEntry[] = [];
  const addUpcoming = (entry: UpcomingEntry) => {
    const days = -age(entry.date);
    if (days >= 0 && days <= 7) upcoming.push(entry);
  };
  for (const task of tasks) {
    const client = clientFor(task);
    if (isOverdue(task, now.getTime()))
      attention.push({
        id: task.id,
        title: task.onboardingStep?.title ?? task.title,
        client,
        why: "Task overdue",
        when: task.due,
        href: taskHref(task.id),
        task,
      });
    else
      addUpcoming({
        id: task.id,
        title: task.onboardingStep?.title ?? task.title,
        client,
        date: task.due,
        href: taskHref(task.id),
      });
  }
  for (const client of clients) {
    const href = clientHref(client.id);
    const latest = data.clientActivity
      .filter((item) => item.clientId === client.id)
      .reduce((at, item) => (item.at > at ? item.at : at), client.createdAt);
    if (client.reminder) {
      if (age(client.reminder.date) >= 0)
        attention.push({
          id: client.id + ":reminder",
          title: client.reminder.note || "Follow-up reminder",
          client,
          why: age(client.reminder.date)
            ? "Reminder overdue"
            : "Reminder due today",
          when: client.reminder.date,
          href,
        });
      else
        addUpcoming({
          id: client.id + ":reminder",
          title: "Follow-up reminder",
          client,
          date: client.reminder.date,
          href,
        });
    }
    if (hasStalled(latest, now))
      attention.push({
        id: client.id + ":activity",
        title: "Review client activity",
        client,
        why: `No activity for ${age(latest)} days`,
        when: latest,
        href,
      });
    const pending =
      client.intake || client.documents ? pendingDocuments(client).length : 0;
    if (pending)
      attention.push({
        id: client.id + ":docs",
        title: "Follow up on documents",
        client,
        why: `${pending} ${pending === 1 ? "document" : "documents"} pending`,
        when: client.onboardingDate,
        href,
      });
    addUpcoming({
      id: client.id + ":start",
      title: "Client onboarding",
      client,
      date: client.onboardingDate,
      href,
    });
    if (client.bundle)
      addUpcoming({
        id: client.id + ":renewal",
        title: "Service renewal",
        client,
        date: client.bundle.endDate,
        href,
      });
  }
  const rank = (entry: AttentionEntry) =>
    entry.why.startsWith("Reminder")
      ? 0
      : entry.task
        ? 1
        : entry.id.endsWith(":docs")
          ? 2
          : 3;
  attention.sort(
    (a, b) =>
      rank(a) - rank(b) ||
      parseISO(a.when).getTime() - parseISO(b.when).getTime() ||
      a.id.localeCompare(b.id),
  );
  upcoming.sort(
    (a, b) =>
      parseISO(a.date).getTime() - parseISO(b.date).getTime() ||
      a.id.localeCompare(b.id),
  );
  const workload: WorkloadRow[] = people
    .map((person) => {
      const assigned = tasks.filter((task) =>
        task.assigneeIds.includes(person.id),
      );
      return {
        user: person,
        clients: clients.filter(
          (client) => client.accountManagerId === person.id,
        ).length,
        open: assigned.length,
        overdue: assigned.filter((task) => isOverdue(task, now.getTime()))
          .length,
      };
    })
    .filter((row) => row.clients || row.open);
  return { attention, upcoming, workload };
}
