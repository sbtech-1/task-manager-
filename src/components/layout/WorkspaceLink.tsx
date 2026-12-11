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
    const tab = tabFor(href, label);
    useTabsStore.getState().open(tab, duplicate && !["/inbox", "/my-tasks"].includes(tab.href));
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
        type="button"
        onClick={() => {
          const destination = new URL(href, window.location.href);
          destination.searchParams.set("view", "focused");
          window.open(destination.href, "_blank", "popup,noopener,noreferrer,width=1280,height=860");
        }}
        title="Open in new browser window"
        aria-label={`Open ${label ?? tabFor(href).label} in new browser window`}
        className="shrink-0 rounded p-1 text-muted hover:bg-soft hover:text-ink"
      >
        <ExternalLink size={20} />
      </button>
    </div>
  ) : (
    link
  );
}
