import type { LucideIcon } from "lucide-react";
export function StatCard({
  label,
  value,
  variant = "default",
}: {
  label: string;
  value: number;
  icon: LucideIcon;
  variant?: "default" | "success" | "overdue";
}) {
  return (
    <article className="min-w-0 px-3 py-3 sm:px-5">
      <p
        className={`text-2xl font-semibold leading-none ${variant === "overdue" ? "text-overdue" : ""}`}
      >
        {value}
      </p>
      <p className="mt-1.5 text-xs font-medium text-muted">{label}</p>
    </article>
  );
}
