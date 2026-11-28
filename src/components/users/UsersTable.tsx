"use client";
import { useEffect, useState } from "react";
import type { User } from "@/types";
import { displayDate } from "@/lib/dates";
import { Avatar } from "@/components/common/Avatar";
import { EmptyState } from "@/components/common/EmptyState";
import { RoleBadge } from "./RoleBadge";
import { StatusPill } from "./StatusPill";
export function UsersTable({ users }: { users: User[] }) {
  const [search, setSearch] = useState("");
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);
  const term = search.trim().toLowerCase();
  const filtered = users
    .filter((user) =>
      [user.name, user.email, user.role].some((value) =>
        value.toLowerCase().includes(term),
      ),
    )
    .sort((a, b) => a.name.localeCompare(b.name));
  return (
    <section className="min-w-0 border-y border-line bg-paper">
      <div className="border-b border-line p-4">
        <label className="max-w-sm">
          Search users
          <input
            type="search"
            placeholder="Name, email, or role"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
      </div>
      {!filtered.length ? (
        <EmptyState title="No matching users" />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr>
                {["Name", "Role", "Status", "Presence", "Last activity"].map(
                  (label) => (
                    <th key={label} scope="col" className={"whitespace-nowrap "+(label==="Last activity"?"text-right":"")}>
                      {label}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {filtered.map((user) => {
                const elapsed = user.lastActivity
                  ? now - Date.parse(user.lastActivity)
                  : Infinity;
                const active =
                  user.status === "Active" &&
                  elapsed >= 0 &&
                  elapsed < 30 * 60 * 1000;
                return (
                  <tr key={user.id} className="last:[&>td]:border-b-0">
                    <td>
                      <div className="flex items-center gap-2">
                        <Avatar user={user} />
                        <div>
                          <p className="font-semibold">{user.name}</p>
                          <p className="text-xs text-muted">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <RoleBadge role={user.role} />
                    </td>
                    <td>
                      <StatusPill status={user.status} />
                    </td>
                    <td>
                      <span
                        className={
                          "chip gap-1.5 " +
                          (active ? "bg-success/10 text-success" : "text-muted")
                        }
                      >
                        <span
                          className="size-1.5 rounded-full bg-current"
                          aria-hidden="true"
                        />
                        {active ? "Active" : "Offline"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap text-right text-muted">
                      {user.lastActivity
                        ? displayDate(user.lastActivity, "MMM d · h:mm a")
                        : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
