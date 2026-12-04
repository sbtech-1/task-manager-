import Link from "next/link";
import type { ReactNode } from "react";

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="auth-shell legal-shell">
      <article className="legal-document">
        <header>
          <Link href="/login" className="auth-text-button">Back to sign in</Link>
          <p className="legal-product">Sellers Buddy CRM</p>
          <h1>{title}</h1>
        </header>
        {children}
        <footer>
          <Link href="/privacy">Privacy Notice</Link>
          <Link href="/terms">Terms of Use</Link>
        </footer>
      </article>
    </main>
  );
}
