import type { Role } from "@/types";
export function RoleBadge({ role }: { role: Role }) {
  return (
    <span
      className={`text-xs font-medium ${role === "Admin" ? "text-secondary" : role === "Manager" ? "text-secondary" : "text-muted"}`}
    >
      {role}
    </span>
  );
}
