"use client";
import { ClipboardCheck } from "lucide-react";
import type { Client } from "@/types";
import { api } from "@/lib/api";
import { useWorkspace } from "@/lib/workspace";
import {
  incompleteDependencies,
  targetMarketplaces,
} from "@/lib/onboardingTemplates";
import { statusPatch } from "@/lib/taskStatus";
import { EmptyState } from "@/components/common/EmptyState";
import { ChecklistStep } from "./ChecklistStep";
export function OnboardingChecklist({ client }: { client: Client }) {
  const { data, user, run, pending } = useWorkspace();
  const tasks = data.tasks.filter(
    (task) => client.tasks.includes(task.id) && task.onboardingStep,
  );
  const count = tasks.filter((task) => task.status === "Complete").length;
  return (
    <section className="surface p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2">
          <ClipboardCheck size={21} className="text-muted" /> Work to do
        </h2>
        <span className="chip">
          {count} of {tasks.length} complete
        </span>
      </div>
      {tasks.length ? (
        <div className="space-y-3">
          {targetMarketplaces(client).map((marketplace) => {
            const steps = tasks
              .filter(
                (task) => task.onboardingStep?.marketplace === marketplace,
              )
              .sort(
                (a, b) =>
                  (a.onboardingStep?.order ?? 0) -
                  (b.onboardingStep?.order ?? 0),
              );
            return (
              <details
                key={marketplace}
                open
                className="rounded-lg border border-line px-3"
              >
                <summary className="cursor-pointer py-3 text-sm font-semibold">
                  {marketplace}{" "}
                  <span className="ml-1 text-xs font-normal text-muted">
                    {steps.filter((task) => task.status === "Complete").length}/
                    {steps.length}
                  </span>
                </summary>
                <ul className="divide-y divide-line border-t border-line">
                  {steps.map((task) => (
                    <ChecklistStep
                      key={task.id}
                      task={task}
                      blockers={incompleteDependencies(task, tasks)}
                      disabled={
                        pending ||
                        tasks.some(
                          (item) =>
                            item.status === "Complete" &&
                            item.onboardingStep?.dependsOn.includes(task.id),
                        )
                      }
                      onToggle={(done) =>
                        run(() =>
                          api.updateTask(
                            task.id,
                            statusPatch(task, done ? "Complete" : "To Do"),
                            user.id,
                            done
                              ? "Completed onboarding step"
                              : "Reopened onboarding step",
                          ),
                        )
                      }
                    />
                  ))}
                </ul>
              </details>
            );
          })}
        </div>
      ) : (
        <EmptyState title="No onboarding steps yet" />
      )}
    </section>
  );
}
