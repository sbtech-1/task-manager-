"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function HelpLink() {
  const path = usePathname();
  return <Link href={`/help?from=${encodeURIComponent(path)}`}>Help</Link>;
}
