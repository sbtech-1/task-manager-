"use client";
import { Search } from "lucide-react";
import { useState } from "react";
import { useWorkspace } from "@/lib/workspace";
import { WorkspaceLink } from "./WorkspaceLink";
export function WorkspaceSearch() {
  const [value, setValue] = useState("");
  const { data } = useWorkspace();
  const term = value.trim().toLowerCase();
  const results = term
    ? [
        ...data.clients.map((client) => ({
          href: "/clients/" + client.id,
          title: client.name,
          type: "Client",
        })),
        ...data.tasks.map((task) => ({
          href: "/tasks/" + task.id,
          title: task.title,
          type: "Task",
        })),
      ]
        .filter((item) => item.title.toLowerCase().includes(term))
        .slice(0, 8)
    : [];
  return (
    <div
      className="relative"
      onKeyDown={(event) => {
        if (event.key === "Escape") setValue("");
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setValue("");
      }}
    >
      <label className="relative flex items-center text-muted">
        <Search size={17} className="pointer-events-none absolute left-3 shrink-0" aria-hidden="true" />
        <input
          type="search"
          aria-label="Search clients and tasks"
          placeholder="Search workspace"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          className="h-10 w-full min-w-0 rounded-xl border-line bg-canvas !pl-9 text-sm"
        />
      </label>
      {term && (
        <ul className="surface absolute inset-x-0 top-full z-30 mt-2 min-w-0 p-2 text-sm shadow-lg">
          {results.length ? (
            results.map((item) => (
              <li key={item.href}>
                <WorkspaceLink
                  className="flex items-center justify-between gap-2 rounded-md p-2 hover:bg-canvas"
                  href={item.href}
                  label={item.type === "Client" ? item.title : undefined}
                  onNavigate={() => setValue("")}
                >
                  <span className="min-w-0 truncate">{item.title}</span>
                  <span className="text-xs text-muted">{item.type}</span>
                </WorkspaceLink>
              </li>
            ))
          ) : (
            <li className="p-2 text-muted">No results</li>
          )}
        </ul>
      )}
    </div>
  );
}
