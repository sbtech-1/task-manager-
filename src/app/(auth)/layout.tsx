import { Brand } from "@/components/layout/Brand";
import type { ReactNode } from "react";
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-screen md:grid-cols-2">
      <div className="flex flex-col justify-between gap-10 bg-sidebar p-8 text-paper md:p-14">
        <Brand />
        <div className="max-w-lg">

          <p className="text-3xl font-bold tracking-tight md:text-5xl">
            Keep marketplace work moving.
          </p>
          <p className="mt-4 text-nav">
            Plan client work, coordinate teams, and follow every task through to
            completion.
          </p>
        </div>
        <p className="text-xs text-nav">Sellers Buddy · Internal workspace</p>
      </div>
      <div className="grid place-items-center bg-paper p-7">{children}</div>
    </main>
  );
}
