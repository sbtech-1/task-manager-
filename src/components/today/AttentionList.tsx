import { CircleCheck, ListChecks } from "lucide-react";
import type { AttentionEntry } from "@/lib/today";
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
    <section className="min-w-0 rounded-[1.25rem] border border-line bg-paper px-5 py-5 sm:px-6">
      <div className="flex items-center gap-3">
        <span className="grid size-9 place-items-center rounded-lg bg-[#f6ebe4] text-[#8f4a2e]"><ListChecks size={18} aria-hidden="true" /></span>
        <h2 className="text-base font-semibold">Needs your attention</h2>
      </div>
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
        <div className="mt-4 flex items-center gap-3 rounded-xl bg-canvas px-4 py-5">
          <CircleCheck className="shrink-0 text-success" size={22} aria-hidden="true" />
          <p className="text-sm font-medium text-ink">Nothing needs attention right now.</p>
        </div>
      )}
    </section>
  );
}
