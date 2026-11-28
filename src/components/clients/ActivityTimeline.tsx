"use client";
import { useWorkspace } from "@/lib/workspace";
import { EmptyState } from "@/components/common/EmptyState";
import { ActivityItem } from "./ActivityItem";
import { NoteComposer } from "./NoteComposer";
export function ActivityTimeline({ clientId }: { clientId: string }) {
  const { data } = useWorkspace();
  const entries = data.clientActivity
    .filter((item) => item.clientId === clientId)
    .sort((a, b) => b.at.localeCompare(a.at));
  return (
    <div className="grid items-start gap-4 xl:grid-cols-[1fr_0.6fr]">
      <section className="surface p-5">
        <h2>Client activity</h2>
        {entries.length ? (
          <ul className="mt-2 divide-y divide-line">
            {entries.map((entry) => (
              <ActivityItem
                key={entry.id}
                entry={entry}
                user={data.users.find((user) => user.id === entry.actorId)}
              />
            ))}
          </ul>
        ) : (
          <EmptyState title="No activity yet" />
        )}
      </section>
      <section className="surface space-y-3 p-5">
        <h2>Notes</h2>
        <NoteComposer clientId={clientId} />
      </section>
    </div>
  );
}
