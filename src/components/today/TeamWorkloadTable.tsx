import type { WorkloadRow } from "@/lib/today";
import { Avatar } from "@/components/common/Avatar";
import { EmptyState } from "@/components/common/EmptyState";
export function TeamWorkloadTable({ rows }: { rows: WorkloadRow[] }) {
  return (
    <section className="min-w-0 rounded-[1.25rem] border border-line bg-paper px-5 py-5 sm:px-6">
      <h2>Team workload</h2>
      {rows.length ? (
        <div
          className="mt-2 overflow-x-auto"
          tabIndex={0}
          aria-label="Team workload table"
        >
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th scope="col">Account manager</th>
                <th scope="col" className="text-right">
                  Clients
                </th>
                <th scope="col" className="whitespace-nowrap text-right">
                  Open tasks
                </th>
                <th scope="col" className="text-right">
                  Overdue
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.user.id}>
                  <td>
                    <span className="flex items-center gap-2">
                      <Avatar user={row.user} />
                      {row.user.name}
                    </span>
                  </td>
                  <td className="text-right">{row.clients}</td>
                  <td className="text-right">{row.open}</td>
                  <td
                    className={
                      "text-right " + (row.overdue ? "text-overdue" : "")
                    }
                  >
                    {row.overdue}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          title="No active workload"
          description="Assigned open work will appear here."
        />
      )}
    </section>
  );
}
