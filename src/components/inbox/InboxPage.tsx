"use client";
import { useState } from "react";
import { CalendarClock, CheckCheck, CircleAlert, ListChecks, MessageCircle, UserRoundCheck } from "lucide-react";
import { api } from "@/lib/api";
import { useWorkspace } from "@/lib/workspace";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { EmptyState } from "@/components/common/EmptyState";
import { TaskDetailPanel } from "@/components/tasks/TaskDetailPanel";
import { NotificationRow } from "./NotificationRow";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { accessRequest, serverAccessEnabled } from "@/lib/serverAccess";
import { WorkspaceLink } from "@/components/layout/WorkspaceLink";
import { PaymentAlerts } from "./PaymentAlerts";
import { taskNoticeTime, type TaskNotice } from "@/lib/delivery";
export function InboxPage() {
  const { data, user, run, pending, can } = useWorkspace();
  const [view, setView] = useState<"all" | "unread">("all");
  const [taskId, setTaskId] = useState<string>();
  const all = data.notifications
    .filter((item) => item.userId === user.id)
    .sort((a, b) => b.at.localeCompare(a.at));
  const unread = all.filter((item) => !item.read);
  const items = view === "unread" ? unread : all;
  const markRead = (id?: string) => run(() => api.markRead(user.id, id));
  const cache = useQueryClient();
  const key = ["task-inbox", user.id];
  const remote = useQuery({
    queryKey: key,
    queryFn: () => accessRequest<TaskNotice[]>("/api/inbox"),
    enabled: serverAccessEnabled && can("Tasks:View"),
    refetchInterval: 120_000,
  });
  const markTaskRead = useMutation({
    mutationFn: (id?: number) => accessRequest("/api/inbox", "POST", { id }),
    onSuccess: () => cache.invalidateQueries({ queryKey: key }),
  });
  const unreadTotal = useQuery({
    queryKey: [...key, "unread"],
    queryFn: () => accessRequest<{ count: number }>("/api/inbox?view=unread-count"),
    enabled: serverAccessEnabled && can("Tasks:View"),
  });
  const taskNotices = remote.data ?? [];
  const taskUnread = taskNotices.filter(item => !item.read);
  const taskUnreadCount = unreadTotal.data?.count ?? taskUnread.length;
  const visibleNotices = view === "unread" ? taskUnread : taskNotices;
  return (
    <>
      <PageHeader
        title="Inbox"
        description="Review assignments, mentions, and deadline updates."
      >
        <Button disabled={(!unread.length && !taskUnreadCount) || pending || markTaskRead.isPending} onClick={() => {
          if (unread.length) markRead();
          if (taskUnreadCount) markTaskRead.mutate(undefined);
        }}>
          <CheckCheck size={21} /> Mark all read
        </Button>
      </PageHeader>
      <Tabs
        items={[
          { id: "all", label: "All", count: all.length + taskNotices.length },
          { id: "unread", label: "Unread", count: unread.length + taskUnreadCount },
        ]}
        value={view}
        onChange={setView}
        label="Notification views"
      >
        <div className="surface overflow-hidden">
          {remote.isError && <p className="p-4" role="alert">Task notifications could not be loaded.</p>}
          {markTaskRead.isError && <p className="p-4" role="alert">Could not mark the notification read.</p>}
          {items.length || visibleNotices.length ? (
            <ul className="divide-y divide-line">
              {visibleNotices.map(item => {
                const Icon = item.event === "Task overdue" ? CircleAlert : item.event === "Deadline approaching" ? CalendarClock :
                  item.event === "Comment added" || item.event === "Reply added" ? MessageCircle :
                  item.event === "Assigned" || item.event === "Reassigned" ? UserRoundCheck : ListChecks;
                return <li key={item.id} className={`flex flex-wrap items-center justify-between gap-3 p-4 ${item.read ? "" : "bg-[#FFF4EB]"}`}>
                <div className="flex items-start gap-3"><Icon size={18} className="mt-1 text-accent" aria-hidden="true" /><div><WorkspaceLink href={"/my-tasks?task=" + item.taskId} className="font-semibold hover:underline"
                  onNavigate={() => { if (!item.read) markTaskRead.mutate(item.id); }}>{item.title}</WorkspaceLink>
                  <p className="text-sm text-muted">{item.event} · {item.sender ?? (item.event.startsWith("Deadline") || item.event === "Task overdue" ? "Sellers Buddy" : "Sender unavailable")} · {taskNoticeTime.format(new Date(item.createdAt))} IST</p></div></div>
                {!item.read && <Button onClick={() => markTaskRead.mutate(item.id)}>Mark as Read</Button>}
              </li>;})}
              {items.map((item) => (
                <NotificationRow
                  key={item.id}
                  item={item}
                  task={data.tasks.find((task) => task.id === item.taskId)}
                  onOpen={() => {
                    setTaskId(item.taskId);
                    if (!item.read) markRead(item.id);
                  }}
                  onRead={() => markRead(item.id)}
                />
              ))}
            </ul>
          ) : (
            <EmptyState
              title={
                view === "unread"
                  ? "You’re all caught up"
                  : "No notifications yet"
              }
            />
          )}
        </div>
      </Tabs>
      <PaymentAlerts />
      {taskId && (
        <TaskDetailPanel id={taskId} onClose={() => setTaskId(undefined)} />
      )}
    </>
  );
}
