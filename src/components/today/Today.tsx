"use client";
import { useWorkspace } from "@/lib/workspace";
import { api } from "@/lib/api";
import { statusPatch } from "@/lib/taskStatus";
import { getToday } from "@/lib/today";
import { TodayHeader } from "./TodayHeader";
import { AttentionList } from "./AttentionList";
import { UpcomingList } from "./UpcomingList";
import { TeamWorkloadTable } from "./TeamWorkloadTable";
import { EmployeeToday } from "./EmployeeToday";
import { serverAccessEnabled } from "@/lib/serverAccess";
export function Today() {
  const { data, user, role, accessRole, run, pending } = useWorkspace();
  if (serverAccessEnabled && accessRole?.id === "User") return <EmployeeToday />;
  const { attention, upcoming, workload } = getToday(data, user, role);
  return (
    <>
      <TodayHeader count={attention.length} />
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(18rem,1fr)]">
        <AttentionList
          entries={attention}
          userId={user.id}
          pending={pending}
          onComplete={(entry) => {
            const task = entry.task;
            if (task)
              run(() =>
                api.updateTask(
                  task.id,
                  statusPatch(task, "Complete"),
                  user.id,
                  "Marked the task complete",
                ),
              );
          }}
        />
        <div className="min-w-0 space-y-6">
          <UpcomingList entries={upcoming} />
          {role !== "User" && <TeamWorkloadTable rows={workload} />}
        </div>
      </div>
    </>
  );
}
