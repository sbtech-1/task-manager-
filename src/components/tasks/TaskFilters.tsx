"use client";
import { statuses } from "@/lib/constants";
import { initialFilters, type Filters } from "@/lib/filters";
import { useWorkspace } from "@/lib/workspace";
import { ClientSelect } from "@/components/projects/ClientSelect";
import { Button } from "@/components/ui/Button";
export function TaskFilters({
  value,
  onChange,
  report = false,
}: {
  value: Filters;
  onChange: (value: Filters) => void;
  report?: boolean;
}) {
  const { data } = useWorkspace();
  const set = (key: keyof Filters, next: string) =>
    onChange({ ...value, [key]: next });
  return (
    <>
      <label>
        {report ? "Person" : "Assignee"}
        <select
          value={value.assignee}
          onChange={(event) => set("assignee", event.target.value)}
        >
          <option value="">Everyone</option>
          {data.users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name}
            </option>
          ))}
        </select>
      </label>
      {!report && (
        <label>
          Status
          <select
            value={value.status}
            onChange={(event) => set("status", event.target.value)}
          >
            <option value="">All statuses</option>
            {statuses.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </label>
      )}
      <ClientSelect
        clients={data.clients}
        value={value.client}
        onChange={(next) => set("client", next)}
      />
      <label>
        Due from
        <input
          type="date"
          value={value.from}
          max={value.to || undefined}
          onChange={(event) => set("from", event.target.value)}
        />
      </label>
      <label>
        Due through
        <input
          type="date"
          value={value.to}
          min={value.from || undefined}
          onChange={(event) => set("to", event.target.value)}
        />
      </label>
      {!report && (
        <Button onClick={() => onChange(initialFilters)}>Clear filters</Button>
      )}
    </>
  );
}
