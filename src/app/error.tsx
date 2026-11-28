"use client";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto max-w-xl px-5 py-16">
      <h1>We couldn’t load this page</h1>
      <p className="my-4 text-secondary">
        Try again, or return home to open another page.
      </p>
      <div className="flex gap-2">
        <Button className="primary" onClick={reset}>
          Try again
        </Button>
        <Link href="/home" className="button">
          Back to home
        </Link>
      </div>
    </main>
  );
}
