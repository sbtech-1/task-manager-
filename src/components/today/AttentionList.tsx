import type { AttentionEntry } from "@/lib/today";
import { EmptyState } from "@/components/common/EmptyState";
import { AttentionRow } from "./AttentionRow";
export function AttentionList({
  entries,
  userId,
  pending,
  onComplete,
}: {
  entries: AttentionEntry[];
  userId: string;
  pending: boolean;
  onComplete: (entry: AttentionEntry) => void;
}) {
  return (
    <section className="dashboard-section">
      <h2>Needs your attention</h2>
      {entries.length ? (
        <ul
          className="mt-3 max-h-[34rem] divide-y divide-line overflow-auto border-y border-line bg-paper"
          aria-label="Attention items"
          tabIndex={0}
        >
          {entries.map((entry) => (
            <AttentionRow
              key={entry.id}
              entry={entry}
              pending={pending}
              markDone={
                entry.task &&
                !entry.task.onboardingStep &&
                entry.task.assigneeIds.includes(userId)
                  ? () => onComplete(entry)
                  : undefined
              }
            />
          ))}
        </ul>
      ) : (
        <EmptyState
          title="Nothing needs attention right now"
          description="Upcoming work will appear below as dates approach."
        />
      )}
    </section>
  );
}
