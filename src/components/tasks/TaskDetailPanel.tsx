"use client";
import { useState } from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import type { Task } from "@/types";
import { api } from "@/lib/api";
import { statusPatch } from "@/lib/taskStatus";
import { useWorkspace } from "@/lib/workspace";
import { Dialog } from "@/components/ui/Dialog";
import { Tabs } from "@/components/ui/Tabs";
import { EmptyState } from "@/components/common/EmptyState";
import { TaskFields } from "./TaskFields";
import { MarkCompleteButton } from "./MarkCompleteButton";
import { SubtaskList } from "./SubtaskList";
import { AttachmentList } from "./AttachmentList";
import { DriveLinkInput } from "./DriveLinkInput";
import { CommentBox } from "./CommentBox";
import { CommentItem } from "./CommentItem";
import { ActivityLog } from "./ActivityLog";
const tabs = [
  { id: "comments", label: "Comments" },
  { id: "activity", label: "All activity" },
] as const;
function TaskDetail({ task, panel }: { task: Task; panel: boolean }) {
  const { data, user, run, pending, error } = useWorkspace();
  const [view, setView] = useState<"comments" | "activity">("comments");
  const complete = task.status === "Complete";
  const update = (change: Partial<Task>, description: string) =>
    run(() => api.updateTask(task.id, change, user.id, description));
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between gap-2">
        <MarkCompleteButton
          complete={complete}
          pending={pending}
          onClick={() =>
            update(
              statusPatch(task, complete ? "To Do" : "Complete"),
              complete ? "Reopened the task" : "Marked the task complete",
            )
          }
        />
        {panel && (
          <Link href={"/tasks/" + task.id} className="button">
            <ExternalLink size={20} /> Open full page
          </Link>
        )}
      </div>
      {panel && error && (
        <p role="alert" className="text-sm text-overdue">
          {error}
        </p>
      )}
      <TaskFields task={task} />
      <section>
        <h2>Description</h2>
        <p className="mt-2 whitespace-pre-wrap text-sm text-muted">
          {task.description || "No description."}
        </p>
      </section>
      <SubtaskList
        items={task.subtasks}
        onToggle={(id) =>
          update(
            {
              subtasks: task.subtasks.map((item) =>
                item.id === id ? { ...item, done: !item.done } : item,
              ),
            },
            "Updated a subtask",
          )
        }
      />
      <div>
        <AttachmentList items={task.attachments} />
        <DriveLinkInput
          value={task.driveLink}
          onSave={(driveLink) =>
            update(
              { driveLink },
              driveLink
                ? "Updated the Google Drive link"
                : "Removed the Google Drive link",
            )
          }
        />
      </div>
      <Tabs
        items={[...tabs]}
        value={view}
        onChange={setView}
        label="Task discussion"
      >
        {view === "comments" ? (
          <>
            {task.comments.length ? (
              <ul className="divide-y divide-line">
                {task.comments.map((comment) => (
                  <CommentItem
                    key={comment.id}
                    comment={comment}
                    users={data.users}
                    author={data.users.find(
                      (user) => user.id === comment.authorId,
                    )}
                  />
                ))}
              </ul>
            ) : (
              <EmptyState title="No comments yet" />
            )}
            <CommentBox
              users={data.users}
              pending={pending}
              onPost={(text, mentions, onSaved) =>
                run(
                  () => api.comment(task.id, user.id, text, mentions),
                  onSaved,
                )
              }
            />
          </>
        ) : (
          <ActivityLog
            entries={data.activity.filter((entry) => entry.taskId === task.id)}
            users={data.users}
          />
        )}
      </Tabs>
    </div>
  );
}
export function TaskDetailPanel({
  id,
  onClose,
}: {
  id: string;
  onClose?: () => void;
}) {
  const { data } = useWorkspace();
  const task = data.tasks.find((item) => item.id === id);
  const content = task ? (
    <TaskDetail key={task.id} task={task} panel={!!onClose} />
  ) : (
    <EmptyState title="Task not found" />
  );
  if (onClose)
    return (
      <Dialog
        title={task?.title ?? "Task details"}
        open
        onOpenChange={(open) => {
          if (!open) onClose();
        }}
        panel
      >
        {content}
      </Dialog>
    );
  return (
    <article className="surface max-w-4xl p-5 sm:p-7">
      <h1 className="mb-5">{task?.title ?? "Task details"}</h1>
      {content}
    </article>
  );
}
