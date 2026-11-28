import type { Task } from "@/types";
import { DueDate } from "@/components/common/DueDate";
import { BlockedBadge } from "./BlockedBadge";
export function ChecklistStep({
  task,
  blockers,
  disabled,
  onToggle,
}: {
  task: Task;
  blockers: string[];
  disabled: boolean;
  onToggle: (done: boolean) => void;
}) {
  const done = task.status === "Complete";
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1 py-2">
      <label className="flex items-start gap-2">
        <input
          className="mt-1 accent-accent"
          type="checkbox"
          checked={done}
          disabled={disabled || blockers.length > 0}
          onChange={(event) => onToggle(event.currentTarget.checked)}
        />
        <span className={done ? "text-muted line-through" : ""}>
          {task.onboardingStep?.title ?? task.title}
        </span>
      </label>
      <div className="col-span-2 ml-6 flex flex-wrap gap-x-2 gap-y-1 text-xs text-muted">
        <span>{task.onboardingStep?.owner}</span>
        <DueDate task={task} />
        <BlockedBadge blockers={blockers} />
      </div>
    </li>
  );
}
