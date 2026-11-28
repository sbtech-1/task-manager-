"use client";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { tabFor } from "@/lib/sections";
import { useTabsStore } from "@/lib/useTabsStore";
export function WorkspaceLink({
  href,
  label,
  children,
  onNavigate,
  active = false,
  className = "",
  duplicateControl = false,
  onHover,
}: {
  href: string;
  label?: string;
  children: ReactNode;
  onNavigate?: () => void;
  active?: boolean;
  className?: string;
  duplicateControl?: boolean;
  onHover?: () => void;
}) {
  const router = useRouter();
  function open(duplicate: boolean) {
    useTabsStore.getState().open(tabFor(href, label), duplicate);
    router.push(href);
    onNavigate?.();
  }
  const link = (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={className}
      onMouseEnter={onHover}
      onClick={(event) => {
        if (event.altKey || event.shiftKey || event.metaKey) return;
        event.preventDefault();
        open(event.ctrlKey);
      }}
      onAuxClick={(event) => {
        if (event.button === 1) {
          event.preventDefault();
          open(true);
        }
      }}
    >
      {children}
    </Link>
  );
  return duplicateControl ? (
    <div className="flex min-w-0 items-center gap-0.5">
      {link}
      <button
        onClick={() => open(true)}
        title="Open in new workspace tab"
        aria-label={"Open " + label + " in new workspace tab"}
        className="shrink-0 rounded p-1 text-muted hover:bg-soft hover:text-ink"
      >
        <ExternalLink size={20} />
      </button>
    </div>
  ) : (
    link
  );
}
