import { Check } from "lucide-react";
import { WorkspaceLink } from "@/components/layout/WorkspaceLink";
import { DueDate } from "@/components/common/DueDate";
import type { Task } from "@/types";

const labels: Record<string, string> = {
  account: "Account",
  documents: "Documents",
  verification: "Verification",
  approval: "Brand approval",
  listing: "Listing",
  ads: "Marketplace ads",
  meta: "Meta Ads",
  launch: "Live",
};

export function JourneyStep({
  task,
  owner,
  blockers,
  current,
}: {
  task: Task;
  owner?: string;
  blockers: string[];
  current: boolean;
}) {
  const done = task.status === "Complete";
  const state = done
    ? "Done"
    : blockers.length
      ? "Blocked"
      : task.status === "To Do"
        ? current
          ? "Current step"
          : "Not started"
        : task.status === "Review"
          ? "In review"
          : "In progress";
  const label =
    labels[task.id.split(":").at(-1) ?? ""] ??
    task.onboardingStep?.title ??
    task.title;
  return (
    <li
      aria-current={current ? "step" : undefined}
      className={
        "grid min-w-0 content-start gap-1 border-l-2 px-3 py-1.5 lg:border-l-0 lg:border-t-2 lg:px-0 lg:pt-2 " +
        (current
          ? "border-sidebar bg-soft lg:bg-transparent"
          : done
            ? "border-muted"
            : "border-line")
      }
    >
      <WorkspaceLink
        href={"/tasks/" + encodeURIComponent(task.id)}
        className={
          "flex min-w-0 items-start gap-1 break-words text-sm hover:underline " +
          (done ? "text-muted" : "font-semibold text-ink")
        }
      >
        {done && (
          <Check size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
        )}
        {label}
      </WorkspaceLink>
      <span className="text-xs text-muted">{state}</span>
      <span className="text-xs">
        <DueDate task={task} />
      </span>
      <span className="break-words text-xs text-muted" title={owner}>
        {task.onboardingStep?.owner}
        {owner && <span className="block">{owner}</span>}
      </span>
      {!!blockers.length && (
        <span className="break-words text-xs text-muted">
          Blocked by {blockers.join(", ")}
        </span>
      )}
    </li>
  );
}
