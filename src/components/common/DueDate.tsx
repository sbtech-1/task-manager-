"use client";
import { useEffect, useState } from "react";
import { displayDate, isOverdue } from "@/lib/dates";
export function DueDate({
  task,
  full = false,
}: {
  task: { due: string; status: string };
  full?: boolean;
}) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  const late = isOverdue(task, now);
  return (
    <time
      dateTime={task.due}
      title={late ? "Overdue" : undefined}
      className={late ? "font-semibold text-overdue" : "text-muted"}
    >
      {displayDate(task.due, full ? "MMM d, yyyy · h:mm a" : "MMM d")}
      {late && <span className="sr-only"> overdue</span>}
    </time>
  );
}
