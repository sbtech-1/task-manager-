import { EmptyState } from "@/components/common/EmptyState";
export type ReportRow = {
  id: string;
  name: string;
  total: number;
  todo: number;
  progress: number;
  review: number;
  complete: number;
  overdue: number;
};
export const reportColumns = [
  "Total",
  "To do",
  "In progress",
  "In review",
  "Complete",
  "Overdue",
];
export function reportValues(row: ReportRow) {
  return [
    row.total,
    row.todo,
    row.progress,
    row.review,
    row.complete,
    row.overdue,
  ];
}
export function ReportTable({
  group,
  rows,
}: {
  group: string;
  rows: ReportRow[];
}) {
  return (
    <section className="surface">
      <div className="border-b border-line p-4">
        <h2>Task totals by {group.toLowerCase()}</h2>
      </div>
      {rows.length ? (
        <div
          className="overflow-auto"
          tabIndex={0}
          aria-label="Report table scroll area"
        >
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th scope="col">{group}</th>
                {reportColumns.map((label) => (
                  <th scope="col" className="whitespace-nowrap" key={label}>
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="last:[&>td]:border-b-0">
                  <td className="font-semibold">{row.name}</td>
                  {reportValues(row).map((value, index) => (
                    <td
                      key={reportColumns[index]}
                      className={`tabular-nums ${index === 5 && value > 0 ? "font-semibold text-overdue" : ""}`}
                    >
                      {value}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title="No tasks match your filters" />
      )}
    </section>
  );
}
