import type { User } from "@/types";
export function Avatar({ user }: { user?: User }) {
  return (
    <span
      title={user?.name}
      aria-label={user?.name ?? "Unknown user"}
      className="inline-grid size-7 shrink-0 place-items-center rounded-full border border-paper bg-soft text-xs font-medium text-sidebar"
    >
      {user?.name
        .split(" ")
        .map((word) => word[0])
        .slice(0, 2)
        .join("") ?? "?"}
    </span>
  );
}
