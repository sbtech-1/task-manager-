"use client";
import Link from "next/link";
import { GripVertical, MessageSquare, Paperclip } from "lucide-react";
import { useDraggable } from "@dnd-kit/core";
import type { Status, Task, User } from "@/types";
import { statuses } from "@/lib/constants";
import { DueDate } from "@/components/common/DueDate";
import { AvatarGroup } from "@/components/common/AvatarGroup";
export function TaskCard({
  task,
  users,
  onMove,
  onOpen,
}: {
  task: Task;
  users: User[];
  onMove: (id: string, status: Status) => void;
  onOpen?: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: task.id });
  return (
    <article
      ref={setNodeRef}
      style={
        transform
          ? { transform: `translate3d(${transform.x}px,${transform.y}px,0)` }
          : undefined
      }
      className={`surface relative p-3 text-sm ${isDragging ? "z-10 shadow-lg" : ""}`}
    >
      <div className="flex items-start justify-between gap-1">
        {onOpen ? (
          <button
            onClick={() => onOpen(task.id)}
            className="text-left font-semibold hover:underline"
          >
            {task.title}
          </button>
        ) : (
          <Link
            href={"/tasks/" + task.id}
            className="font-semibold hover:underline"
          >
            {task.title}
          </Link>
        )}
        <button
          {...attributes}
          {...listeners}
          className="shrink-0 touch-none text-muted"
          aria-label={"Drag " + task.title}
        >
          <GripVertical size={21} />
        </button>
      </div>
      <span className="chip my-3">{task.department}</span>
      <div className="flex items-center justify-between gap-2">
        <AvatarGroup ids={task.assigneeIds} users={users} />
        <DueDate task={task} />
      </div>
      <div className="mt-3 flex items-center gap-2 text-xs text-muted">
        <span
          className="flex items-center gap-1"
          aria-label={task.comments.length + " comments"}
        >
          <MessageSquare size={20} />
          {task.comments.length}
        </span>
        <span
          className="flex items-center gap-1"
          aria-label={task.attachments.length + " attachments"}
        >
          <Paperclip size={20} />
          {task.attachments.length}
        </span>
        <select
          className="ml-auto min-w-0 px-1 py-1 text-xs"
          aria-label={"Move " + task.title + " to status"}
          value={task.status}
          onChange={(event) => {
            const status = statuses.find((item) => item === event.target.value);
            if (status) onMove(task.id, status);
          }}
        >
          {statuses.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
      </div>
    </article>
  );
}
