import Link from "next/link";
import type { Metadata } from "next";
import { Brand } from "@/components/layout/Brand";
export const metadata: Metadata = { title: "Page not found" };
export default function NotFound() {
  return (
    <main className="min-h-dvh">
      <header className="bg-sidebar px-5 py-4">
        <Brand />
      </header>
      <section className="mx-auto max-w-xl px-5 py-16">
        <p className="mb-2 text-xs font-medium text-muted">404</p>
        <h1>Page not found</h1>
        <p className="my-4 text-secondary">
          Check the address or return to your workspace.
        </p>
        <Link href="/home" className="button primary">
          Back to home
        </Link>
      </section>
    </main>
  );
}
