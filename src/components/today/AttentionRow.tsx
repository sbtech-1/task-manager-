import type { AttentionEntry } from "@/lib/today";
import { displayDate } from "@/lib/dates";
import { WorkspaceLink } from "@/components/layout/WorkspaceLink";
import { Button } from "@/components/ui/Button";
export function AttentionRow({
  entry,
  markDone,
  pending,
}: {
  entry: AttentionEntry;
  markDone?: () => void;
  pending: boolean;
}) {
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-3 py-3 sm:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)_auto]">
      <div className="min-w-0">
        <p className="break-words font-semibold">{entry.title}</p>
        <p className="text-xs text-muted">
          {entry.client?.name ?? "Workspace task"}
        </p>
      </div>
      <div className="col-span-2 row-start-2 min-w-0 text-xs text-muted sm:col-span-1 sm:row-start-auto">
        <p
          className={
            entry.task || entry.why === "Reminder overdue"
              ? "text-overdue"
              : undefined
          }
        >
          {entry.why}
        </p>
        <p>
          {entry.id.endsWith(":activity") ? "Last activity " : ""}
          <time dateTime={entry.when}>{displayDate(entry.when)}</time>
        </p>
      </div>
      <div className="col-start-2 row-start-1 justify-self-end sm:col-start-auto sm:row-start-auto">
        {markDone ? (
          <Button
            className="button-ghost"
            disabled={pending}
            onClick={markDone}
            aria-label={"Mark done: " + entry.title}
          >
            Mark done
          </Button>
        ) : (
          <WorkspaceLink
            className="button button-ghost whitespace-nowrap"
            href={entry.href}
            label={entry.task ? undefined : entry.client?.name}
          >
            {entry.task ? "Open task" : "Open client"}
          </WorkspaceLink>
        )}
      </div>
    </li>
  );
}
