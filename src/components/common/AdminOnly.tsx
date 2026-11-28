"use client";
import type { ReactNode } from "react";
import Link from "next/link";
import { useWorkspace } from "@/lib/workspace";
import { EmptyState } from "./EmptyState";
export function AdminOnly({ children }: { children: ReactNode }) {
  const { role } = useWorkspace();
  return role === "Admin" ? (
    children
  ) : (
    <div className="surface p-4 text-center">
      <EmptyState
        title="Admin access required"
        description="Switch to the Admin demo role to view this page."
      />
      <Link href="/home" className="button">
        Back to Home
      </Link>
    </div>
  );
}
