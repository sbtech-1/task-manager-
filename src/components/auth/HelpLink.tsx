"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CircleHelp } from "lucide-react";

export function HelpLink() {
  const path = usePathname();
  return (
    <Link className="auth-help-link" href={`/help?from=${encodeURIComponent(path)}`}>
      <CircleHelp size={15} aria-hidden="true" />Help
    </Link>
  );
}
