"use client";
import type { ReactNode } from "react";
import Link from "next/link";
import { useWorkspace } from "@/lib/workspace";
import { EmptyState } from "./EmptyState";
export function AdminOnly({ children }: { children: ReactNode }) {
  const { can } = useWorkspace();
  return can("Reports:View") ? (
    children
  ) : (
    <div className="surface p-4 text-center">
      <EmptyState
        title="Reports access required"
        description="Ask your administrator for access to reports."
      />
      <Link href="/home" className="button">
        Back to Home
      </Link>
    </div>
  );
}
