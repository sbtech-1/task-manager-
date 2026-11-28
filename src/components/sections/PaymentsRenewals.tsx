"use client";
import { useState } from "react";

import { useWorkspace } from "@/lib/workspace";
import { buckets, inBucket, money } from "@/lib/renewals";
import { displayDate } from "@/lib/dates";
import { EmptyState } from "@/components/common/EmptyState";
export function PaymentsRenewals() {
  const { data } = useWorkspace();
  const [bucket, setBucket] = useState<(typeof buckets)[number]>(buckets[0]);
  const [group, setGroup] = useState<"company" | "marketplace" | "brand">(
    "company",
  );
  const [filters, setFilters] = useState({
    company: "",
    marketplace: "",
    brand: "",
  });
  const rows = data.renewals;
  const filtered = rows.filter(
    (row) =>
      inBucket(row.due, bucket) &&
      Object.entries(filters).every(
        ([key, value]) => !value || row[key as keyof typeof filters] === value,
      ),
  );
  const groups = [...new Set(filtered.map((row) => row[group]))].sort();
  return (
    <section className="dashboard-section mt-6">
      <h2 className="flex items-center gap-2">Payments and renewals</h2>
      <p className="mt-1 text-sm text-muted">
        Illustrative amounts and due dates
      </p>
      <div className="my-4 overflow-auto border-y border-line">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th scope="col">Payment window</th>
              <th scope="col" className="text-right">
                Payments
              </th>
              <th scope="col" className="text-right">
                Amount
              </th>
            </tr>
          </thead>
          <tbody>
            {buckets.map((item) => {
              const matches = rows.filter((row) => inBucket(row.due, item));
              return (
                <tr
                  key={item}
                  className={bucket === item ? "bg-soft" : "hover:bg-paper"}
                >
                  <td>
                    <button
                      aria-pressed={bucket === item}
                      className="text-left font-medium hover:underline"
                      onClick={() => setBucket(item)}
                    >
                      {item}
                    </button>
                  </td>
                  <td className="text-right">{matches.length}</td>
                  <td className="whitespace-nowrap text-right">
                    {money.format(
                      matches.reduce((sum, row) => sum + row.amount, 0),
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="mb-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        {(["company", "marketplace", "brand"] as const).map((key) => (
          <label className="capitalize" key={key}>
            {key}
            <select
              value={filters[key]}
              onChange={(event) =>
                setFilters({ ...filters, [key]: event.target.value })
              }
            >
              <option value="">All</option>
              {[...new Set(rows.map((row) => row[key]))].sort().map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
        ))}
        <label>
          Group by
          <select
            value={group}
            onChange={(event) => {
              const value = event.target.value;
              if (
                value === "company" ||
                value === "marketplace" ||
                value === "brand"
              )
                setGroup(value);
            }}
          >
            <option value="company">Company</option>
            <option value="marketplace">Marketplace</option>
            <option value="brand">Brand</option>
          </select>
        </label>
      </div>
      <h3 className="mb-2 font-semibold">{bucket}</h3>
      {groups.length ? (
        <div className="overflow-auto">
          <table className="w-full text-sm">
            <thead>
              <tr>
                {["Company", "Marketplace", "Brand", "Due date", "Amount"].map(
                  (label) => (
                    <th
                      key={label}
                      scope="col"
                      className={
                        label === "Amount" || label === "Due date"
                          ? "text-right"
                          : undefined
                      }
                    >
                      {label}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            {groups.map((key) => (
              <tbody key={key}>
                <tr>
                  <th colSpan={5} scope="rowgroup">
                    {key} ·{" "}
                    {money.format(
                      filtered
                        .filter((row) => row[group] === key)
                        .reduce((sum, row) => sum + row.amount, 0),
                    )}
                  </th>
                </tr>
                {filtered
                  .filter((row) => row[group] === key)
                  .map((row) => (
                    <tr key={row.id}>
                      <td>{row.company}</td>
                      <td>{row.marketplace}</td>
                      <td>{row.brand}</td>
                      <td className="whitespace-nowrap text-right">
                        {displayDate(row.due, "MMM d, yyyy")}
                      </td>
                      <td className="text-right">{money.format(row.amount)}</td>
                    </tr>
                  ))}
              </tbody>
            ))}
          </table>
        </div>
      ) : (
        <EmptyState title="No payments match this view" />
      )}
    </section>
  );
}
