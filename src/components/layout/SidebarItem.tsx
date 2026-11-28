import Link from "next/link";
import type { LucideIcon } from "lucide-react";
export function SidebarItem({
  href,
  label,
  icon: Icon,
  active,
  onNavigate,
}: {
  href: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
  onNavigate: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium ${active ? "bg-selected text-accent" : "text-nav hover:bg-paper/10 hover:text-paper"}`}
    >
      <Icon size={21} />
      {label}
    </Link>
  );
}
