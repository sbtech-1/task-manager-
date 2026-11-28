"use client";
import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import type { Task } from "@/types";
import { asDate } from "@/lib/dates";
import { DueDate } from "@/components/common/DueDate";
import { Button } from "@/components/ui/Button";
export function TaskCalendar({
  tasks,
  onOpen,
}: {
  tasks: Task[];
  onOpen?: (id: string) => void;
}) {
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const days = eachDayOfInterval({
    start: startOfWeek(month, { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }),
  });
  return (
    <section className="surface">
      <div className="flex flex-wrap items-center justify-between gap-2 p-4">
        <h2 aria-live="polite">{format(month, "MMMM yyyy")}</h2>
        <div className="flex gap-2">
          <Button
            aria-label="Previous month"
            onClick={() => setMonth(addMonths(month, -1))}
          >
            <ChevronLeft size={21} />
          </Button>
          <Button onClick={() => setMonth(startOfMonth(new Date()))}>
            Today
          </Button>
          <Button
            aria-label="Next month"
            onClick={() => setMonth(addMonths(month, 1))}
          >
            <ChevronRight size={21} />
          </Button>
        </div>
      </div>
      <div
        className="overflow-auto"
        tabIndex={0}
        aria-label="Calendar scroll area"
      >
        <div className="grid min-w-[720px] grid-cols-7 border-t border-line">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
            <div
              key={day}
              className="border-b border-line bg-canvas p-2 text-xs font-semibold text-muted"
            >
              {day}
            </div>
          ))}
          {days.map((day) => (
            <div
              key={day.toISOString()}
              aria-label={format(day, "EEEE, MMMM d")}
              className={`min-h-24 min-w-0 border-b border-r border-line p-2 text-xs ${isSameMonth(day, month) ? "" : "bg-canvas"}`}
            >
              <span className="font-semibold text-muted">
                {format(day, "d")}
              </span>
              {tasks
                .filter((task) => isSameDay(asDate(task.due), day))
                .map((task) => (
                  <div key={task.id} className="mt-1 rounded bg-soft p-1.5">
                    {onOpen ? (
                      <button
                        title={task.title}
                        className="block w-full truncate text-left font-semibold hover:underline"
                        onClick={() => onOpen(task.id)}
                      >
                        {task.title}
                      </button>
                    ) : (
                      <Link
                        title={task.title}
                        className="block truncate font-semibold hover:underline"
                        href={"/tasks/" + task.id}
                      >
                        {task.title}
                      </Link>
                    )}
                    <DueDate task={task} />
                  </div>
                ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
