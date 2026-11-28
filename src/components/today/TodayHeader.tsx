import { format } from "date-fns";
import type { Role } from "@/types";
export function TodayHeader({
  name,
  count,
  role,
}: {
  name: string;
  count: number;
  role: Role;
}) {
  return (
    <header className="mb-6 flex flex-wrap items-start justify-between gap-3 border-b border-line pb-5">
      <div>
        <h1>Hello, {name.split(" ")[0]}</h1>
        <p className="mt-1 text-secondary">
          {count === 0
            ? "Nothing needs your attention today."
            : count === 1
              ? "One thing needs your attention today."
              : count + " things need your attention today."}
        </p>
      </div>
      <div className="text-right text-xs text-muted">
        <p className="font-medium text-secondary">
          {format(new Date(), "EEEE, MMM d")}
        </p>
        <p className="mt-1">
          {role === "Admin"
            ? "Workspace view"
            : role === "Manager"
              ? "Team view"
              : "My work"}
        </p>
      </div>
    </header>
  );
}
