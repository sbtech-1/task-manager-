import { CalendarDays } from "lucide-react";
import type { UpcomingEntry } from "@/lib/today";
import { displayDate } from "@/lib/dates";
import { WorkspaceLink } from "@/components/layout/WorkspaceLink";
export function UpcomingList({ entries }: { entries: UpcomingEntry[] }) {
  return (
    <section className="min-w-0 rounded-[1.25rem] border border-line bg-paper px-5 py-5 sm:px-6">
      <div className="flex items-center gap-3">
        <span className="grid size-9 place-items-center rounded-lg bg-[#eaf0f8] text-[#294e78]"><CalendarDays size={18} aria-hidden="true" /></span>
        <h2 className="text-base font-semibold">Coming up this week</h2>
      </div>
      {entries.length ? (
        <ul
          className="mt-2 max-h-80 divide-y divide-line overflow-auto"
          tabIndex={0}
          aria-label="Upcoming work"
        >
          {entries.map((entry) => (
            <li
              key={entry.id}
              className="flex items-start justify-between gap-3 py-2.5"
            >
              <div className="min-w-0">
                <WorkspaceLink
                  href={entry.href}
                  label={
                    entry.href.startsWith("/clients/")
                      ? entry.client?.name
                      : undefined
                  }
                  className="break-words font-medium hover:underline"
                >
                  {entry.title}
                </WorkspaceLink>
                {entry.client && (
                  <p className="text-xs text-muted">{entry.client.name}</p>
                )}
              </div>
              <time
                dateTime={entry.date}
                className="shrink-0 text-xs text-muted"
              >
                {displayDate(entry.date)}
              </time>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-4 rounded-xl bg-canvas px-4 py-5">
          <p className="text-sm font-medium text-ink">No work scheduled in the next seven days.</p>
        </div>
      )}
    </section>
  );
}
