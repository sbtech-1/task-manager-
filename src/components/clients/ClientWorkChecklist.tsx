"use client";
import { ClipboardCheck } from "lucide-react";
import type { Client } from "@/types";
import { useWorkspace } from "@/lib/workspace";
import { api } from "@/lib/api";
import { workTemplates } from "@/lib/onboarding";
import { ProgressBar } from "@/components/common/ProgressBar";
export function ClientWorkChecklist({ client }: { client: Client }) {
  const { run, pending } = useWorkspace();
  const total = client.marketplaces.reduce(
    (count, item) => count + workTemplates[item].length,
    0,
  );
  return (
    <section className="surface p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2">
          <ClipboardCheck size={21} className="text-muted" /> Work to do
        </h2>
        <span className="chip whitespace-nowrap">
          {client.checklist.length} of {total} complete
        </span>
      </div>
      <ProgressBar
        label="Marketplace checklist progress"
        value={total ? Math.round((client.checklist.length / total) * 100) : 0}
      />
      <div className="mt-5 space-y-4">
        {client.marketplaces.map((marketplace) => (
          <fieldset
            key={marketplace}
            className="rounded-lg border border-line px-3 pb-2"
          >
            <legend className="px-1 text-sm font-semibold">
              {marketplace}
            </legend>
            <ul className="divide-y divide-line">
              {workTemplates[marketplace].map((item, index) => {
                const key = marketplace + ":" + index;
                const done = client.checklist.includes(key);
                return (
                  <li key={key}>
                    <label className="flex min-h-10 cursor-pointer items-center gap-2 py-1.5">
                      <input
                        className="accent-accent"
                        type="checkbox"
                        disabled={pending}
                        checked={done}
                        onChange={(event) => {
                          const next = event.currentTarget.checked;
                          run(() => api.setChecklist(client.id, key, next));
                        }}
                      />
                      <span className={done ? "text-muted line-through" : ""}>
                        {item}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </fieldset>
        ))}
      </div>
    </section>
  );
}
