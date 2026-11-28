import {
  AtSign,
  CalendarClock,
  CircleAlert,
  MessageSquare,
  UserRoundPlus,
} from "lucide-react";
import type { Notification, Task } from "@/types";
import { displayDate } from "@/lib/dates";
import { DueDate } from "@/components/common/DueDate";
import { Button } from "@/components/ui/Button";
const details = {
  Assigned: { icon: UserRoundPlus, title: "Assigned to you" },
  Mentioned: { icon: AtSign, title: "You were mentioned" },
  Commented: { icon: MessageSquare, title: "New comment" },
  "Due soon": { icon: CalendarClock, title: "Due soon" },
  Overdue: { icon: CircleAlert, title: "Overdue" },
};
export function NotificationRow({
  item,
  task,
  onOpen,
  onRead,
}: {
  item: Notification;
  task?: Task;
  onOpen: () => void;
  onRead: () => void;
}) {
  const { icon: Icon, title } = details[item.kind];
  return (
    <li
      className={`flex flex-wrap items-center gap-3 p-4 ${item.read ? "" : "bg-soft/50"}`}
    >
      <span className="rounded-lg bg-paper p-2 text-muted">
        <Icon size={21} />
      </span>
      <div className="min-w-32 flex-1">
        <p className="text-xs font-medium text-muted">
          {title}
          {!item.read && (
            <span className="ml-2 font-bold text-sidebar">· Unread</span>
          )}
        </p>
        <button
          className="text-left text-sm font-semibold hover:underline"
          onClick={onOpen}
        >
          {task?.title ?? "Task unavailable"}
        </button>
        {task && (
          <p className="mt-1 text-xs">
            Due <DueDate task={task} />
          </p>
        )}
      </div>
      <time dateTime={item.at} className="text-xs text-muted">
        {displayDate(item.at, "MMM d · h:mm a")}
      </time>
      {!item.read && (
        <Button
          onClick={onRead}
          aria-label={"Mark " + title.toLowerCase() + " as read"}
        >
          Mark read
        </Button>
      )}
    </li>
  );
}
