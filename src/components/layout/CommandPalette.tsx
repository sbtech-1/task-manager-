"use client";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import { useWorkspace } from "@/lib/workspace";
import { navigation } from "@/lib/sections";
import { WorkspaceLink } from "./WorkspaceLink";
export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const { data, role } = useWorkspace();
  useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        setQuery("");
        setOpen((value) => !value);
      }
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);
  const pages = [
    ...navigation("home"),
    ...navigation("service").map((page) => ({
      ...page,
      label: "Service · " + page.label,
    })),
    ...navigation("billing").map((page) => ({
      ...page,
      label: "Billing & Activation · " + page.label,
    })),
    ...(role === "Admin" ? navigation("users") : []),
  ].map((page) => ({ href: page.href, title: page.label, type: "Page" }));
  const search = query.trim().toLowerCase();
  const results = [
    ...pages,
    ...(search
      ? data.clients.map((client) => ({
          href: "/clients/" + client.id,
          title: client.name,
          type: "Client",
        }))
      : []),
    ...(search
      ? data.tasks.map((task) => ({
          href: "/tasks/" + task.id,
          title: task.title,
          type: "Task",
        }))
      : []),
  ]
    .filter((item) => item.title.toLowerCase().includes(search))
    .slice(0, 15);
  return (
    <>
      <button
        className="icon-button shrink-0 print:hidden"
        aria-label="Open command palette"
        title="Command palette (Ctrl+K)"
        onClick={() => {
          setQuery("");
          setOpen(true);
        }}
      >
        <Search size={21} />
      </button>
      <Dialog
        title="Go to client, task, or page"
        open={open}
        onOpenChange={setOpen}
      >
        <label>
          Search workspace
          <input
            autoFocus
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <ul className="mt-3 max-h-80 overflow-auto">
          {results.map((item) => (
            <li key={item.href}>
              <WorkspaceLink
                href={item.href}
                label={item.type === "Client" ? item.title : undefined}
                onNavigate={() => setOpen(false)}
                className="flex justify-between gap-2 rounded p-2 text-sm hover:bg-canvas"
              >
                <span>{item.title}</span>
                <span className="text-xs text-muted">{item.type}</span>
              </WorkspaceLink>
            </li>
          ))}
        </ul>
        {!results.length && (
          <p className="mt-2 text-sm text-muted">No results</p>
        )}
      </Dialog>
    </>
  );
}
