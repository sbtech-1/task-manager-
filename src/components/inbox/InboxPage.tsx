"use client";
import { useState } from "react";
import { CheckCheck } from "lucide-react";
import { api } from "@/lib/api";
import { useWorkspace } from "@/lib/workspace";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { EmptyState } from "@/components/common/EmptyState";
import { TaskDetailPanel } from "@/components/tasks/TaskDetailPanel";
import { NotificationRow } from "./NotificationRow";
export function InboxPage() {
  const { data, user, run, pending } = useWorkspace();
  const [view, setView] = useState<"all" | "unread">("all");
  const [taskId, setTaskId] = useState<string>();
  const all = data.notifications
    .filter((item) => item.userId === user.id)
    .sort((a, b) => b.at.localeCompare(a.at));
  const unread = all.filter((item) => !item.read);
  const items = view === "unread" ? unread : all;
  const markRead = (id?: string) => run(() => api.markRead(user.id, id));
  return (
    <>
      <PageHeader
        title="Inbox"
        description="Review assignments, mentions, and deadline updates."
      >
        <Button disabled={!unread.length || pending} onClick={() => markRead()}>
          <CheckCheck size={21} /> Mark all read
        </Button>
      </PageHeader>
      <Tabs
        items={[
          { id: "all", label: "All", count: all.length },
          { id: "unread", label: "Unread", count: unread.length },
        ]}
        value={view}
        onChange={setView}
        label="Notification views"
      >
        <div className="surface overflow-hidden">
          {items.length ? (
            <ul className="divide-y divide-line">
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
      {taskId && (
        <TaskDetailPanel id={taskId} onClose={() => setTaskId(undefined)} />
      )}
    </>
  );
}
