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
        className="icon-button shrink-0 md:w-auto md:px-1.5 print:hidden"
        aria-label="Open command palette"
        title="Command palette (Ctrl+K)"
        onClick={() => {
          setQuery("");
          setOpen(true);
        }}
      >
        <Search size={16} className="md:hidden"/><kbd className="hidden rounded border border-line px-1.5 py-0.5 font-sans text-xs text-muted md:inline">Ctrl+K</kbd>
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
        <div className="palette-motion mt-3 max-h-80 overflow-auto">
          {["Page", "Client", "Task"].map((type) => {
            const items = results.filter((item) => item.type === type);
            return items.length ? (
              <section
                key={type}
                aria-label={type + " results"}
                className="border-b border-line py-2 last:border-0"
              >
                <h3 className="px-2 text-xs font-medium text-muted">
                  {type === "Page"
                    ? "Pages"
                    : type === "Client"
                      ? "Clients"
                      : "Tasks"}
                </h3>
                <ul>
                  {items.map((item) => (
                    <li key={item.href}>
                      <WorkspaceLink
                        href={item.href}
                        label={item.type === "Client" ? item.title : undefined}
                        onNavigate={() => setOpen(false)}
                        className="flex justify-between gap-2 rounded p-2 text-sm hover:bg-canvas"
                      >
                        <span>{item.title}</span>
                      </WorkspaceLink>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null;
          })}
          {!results.length && (
            <p className="mt-2 text-sm text-muted">
              No results. Try a client, task or page name.
            </p>
          )}
        </div>
        <p className="mt-3 border-t border-line pt-2 text-xs text-muted">
          Tab to move, Enter to open, Esc to close
        </p>
      </Dialog>
    </>
  );
}
