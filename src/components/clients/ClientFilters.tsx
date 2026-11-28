import { Search } from "lucide-react";
import type { User } from "@/types";
import { clientStatuses, marketplaces } from "@/lib/onboarding";
export const emptyClientFilters = {
  search: "",
  status: "",
  marketplace: "",
  manager: "",
  attention: "",
};
export function ClientFilters({
  value,
  onChange,
  managers,
}: {
  value: typeof emptyClientFilters;
  onChange: (value: typeof emptyClientFilters) => void;
  managers: User[];
}) {
  const set = (key: keyof typeof value, next: string) =>
    onChange({ ...value, [key]: next });
  return (
    <div className="grid grid-cols-2 gap-2 border-b border-line bg-canvas/50 p-3 xl:grid-cols-5">
      <label className="col-span-2 xl:col-span-1">
        Search clients
        <span className="relative">
          <Search
            size={20}
            className="pointer-events-none absolute left-3 top-2.5 text-muted"
          />
          <input
            type="search"
            placeholder="Search by client name"
            className="w-full pl-10"
            value={value.search}
            onChange={(event) => set("search", event.target.value)}
          />
        </span>
      </label>
      <label>
        Status
        <select
          value={value.status}
          onChange={(event) => set("status", event.target.value)}
        >
          <option value="">All statuses</option>
          {clientStatuses.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </label>
      <label>
        Marketplace
        <select
          value={value.marketplace}
          onChange={(event) => set("marketplace", event.target.value)}
        >
          <option value="">All marketplaces</option>
          {marketplaces.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </label>
      <label>
        Account manager
        <select
          value={value.manager}
          onChange={(event) => set("manager", event.target.value)}
        >
          <option value="">All managers</option>
          {managers.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Attention
        <select
          value={value.attention}
          onChange={(event) => set("attention", event.target.value)}
        >
          <option value="">All clients</option>
          <option value="needed">Needs attention</option>
        </select>
      </label>
    </div>
  );
}
