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
      className="relative max-w-sm"
      onKeyDown={(event) => {
        if (event.key === "Escape") setValue("");
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setValue("");
      }}
    >
      <label className="flex items-center gap-2 text-muted">
        <Search size={21} className="shrink-0" />
        <input
          type="search"
          aria-label="Search clients and tasks"
          placeholder="Search workspace"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          className="min-w-0 flex-1 border-transparent bg-canvas"
        />
      </label>
      {term && (
        <ul className="surface absolute shadow-lg inset-x-0 top-full z-30 mt-2 min-w-48 p-2 text-sm">
          {results.length ? (
            results.map((item) => (
              <li key={item.href}>
                <WorkspaceLink
                  className="flex items-center justify-between gap-2 rounded-md p-2 hover:bg-canvas"
                  href={item.href}
                  label={item.type === "Client" ? item.title : undefined}
                  onNavigate={() => setValue("")}
                >
                  <span>{item.title}</span>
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
