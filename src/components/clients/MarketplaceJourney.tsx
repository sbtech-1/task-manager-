"use client";
import { differenceInCalendarDays, parseISO } from "date-fns";
import type { Client, Marketplace, Task } from "@/types";
import { api } from "@/lib/api";
import { useWorkspace } from "@/lib/workspace";
import {
  incompleteDependencies,
  marketplaceHints,
  marketplaceStatus,
  targetMarketplaces,
} from "@/lib/onboardingTemplates";
import { EmptyState } from "@/components/common/EmptyState";
import { JourneyStep } from "./JourneyStep";
import { MarketplaceStatusSelect } from "./MarketplaceStatusSelect";

function guidance(marketplace: Marketplace, task: Task) {
  if (marketplace === "Amazon" && task.id.endsWith(":verification"))
    return marketplaceHints.Amazon;
  if (marketplace === "Flipkart" && task.id.endsWith(":approval"))
    return "Brand and category approval are needed before this is complete.";
  return task.onboardingStep?.title
    ? task.onboardingStep.title + " before moving to the next step."
    : task.title;
}
export function MarketplaceJourney({ client }: { client: Client }) {
  const { data, user, run, pending } = useWorkspace();
  const targets = targetMarketplaces(client);
  const tasks = data.tasks.filter(
    (task) => task.onboardingStep && client.tasks.includes(task.id),
  );
  const remaining = tasks.filter((task) => task.status !== "Complete");
  const days = Math.max(
    0,
    ...remaining
      .map((task) => differenceInCalendarDays(parseISO(task.due), new Date()))
      .filter(Number.isFinite),
  );
  return (
    <section className="dashboard-section min-w-0">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2>Marketplace journey</h2>
        {tasks.length > 0 && (
          <p className="text-xs text-muted">
            {remaining.length
              ? days > 0
                ? `Estimated time to live: ${days} ${days === 1 ? "day" : "days"}`
                : "Remaining steps are due today or overdue"
              : "All journey steps complete"}
          </p>
        )}
      </div>
      {targets.length ? (
        <div className="mt-2 divide-y divide-line">
          {targets.map((marketplace) => {
            const steps = tasks
              .filter(
                (task) => task.onboardingStep?.marketplace === marketplace,
              )
              .sort(
                (a, b) =>
                  (a.onboardingStep?.order ?? 0) -
                  (b.onboardingStep?.order ?? 0),
              );
            const ready = steps.filter(
              (task) =>
                task.status !== "Complete" &&
                !incompleteDependencies(task, tasks).length,
            );
            const current =
              ready.find(
                (task) =>
                  task.status === "In Progress" || task.status === "Review",
              ) ?? ready[0];
            return (
              <section key={marketplace} className="space-y-3 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold">{marketplace}</h3>
                  <MarketplaceStatusSelect
                    marketplace={marketplace}
                    status={marketplaceStatus(client, marketplace)}
                    disabled={pending}
                    onChange={(status) =>
                      run(() =>
                        api.setMarketplaceStatus(
                          client.id,
                          marketplace,
                          status,
                          user.id,
                        ),
                      )
                    }
                  />
                </div>
                {steps.length ? (
                  <ol
                    aria-label={marketplace + " journey"}
                    className="grid gap-2 lg:[grid-template-columns:repeat(var(--journey-columns),minmax(0,1fr))]"
                    style={{
                      gridAutoFlow: "row",
                      ["--journey-columns" as string]: steps.length,
                    }}
                  >
                    {steps.map((task) => (
                      <JourneyStep
                        key={task.id}
                        task={task}
                        current={task.id === current?.id}
                        blockers={incompleteDependencies(task, tasks)}
                        owner={task.assigneeIds
                          .map(
                            (id) =>
                              data.users.find((person) => person.id === id)
                                ?.name,
                          )
                          .filter(Boolean)
                          .join(", ")}
                      />
                    ))}
                  </ol>
                ) : (
                  <p className="text-sm text-muted">
                    No workflow steps available for this marketplace.
                  </p>
                )}
                {current && (
                  <p className="max-w-prose border-l-2 border-line pl-3 text-xs text-muted">
                    {guidance(marketplace, current)}
                  </p>
                )}
              </section>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="No target marketplaces"
          description="Target marketplaces will appear here when they are included in the onboarding record."
        />
      )}
    </section>
  );
}
