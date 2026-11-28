import type { UpcomingEntry } from "@/lib/today";
import { displayDate } from "@/lib/dates";
import { WorkspaceLink } from "@/components/layout/WorkspaceLink";
import { EmptyState } from "@/components/common/EmptyState";
export function UpcomingList({ entries }: { entries: UpcomingEntry[] }) {
  return (
    <section className="dashboard-section">
      <h2>Coming up this week</h2>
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
        <EmptyState
          title="No upcoming dates"
          description="No work is scheduled in the next seven days."
        />
      )}
    </section>
  );
}
