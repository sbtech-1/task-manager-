import Link from "next/link";
import { ArrowLeft, Instagram, Linkedin } from "lucide-react";
import { HelpLink } from "./HelpLink";
import type { ReactNode } from "react";
import { DemoCredentials } from "./DemoCredentials";
import { HeroPanel } from "./HeroPanel";
import { ThemePreference } from "./ThemePreference";

export function AuthShell({ children, name, help = false }: { children: ReactNode; name: string; help?: boolean }) {
  return (
    <main className={help ? "auth-shell auth-shell-help" : "auth-shell auth-shell-signin"}>
      <HeroPanel name={name} />
      <section className="auth-signin">
        <div className="auth-signin-top">
          {help ? <>
            <Link href="/login" className="help-back"><ArrowLeft size={16} aria-hidden="true" />Back to sign in</Link>
            <ThemePreference />
          </> : <HelpLink />}
        </div>
        <div className="auth-form-position">{children}</div>
        <footer className="auth-footer">
          {!help && process.env.NEXT_PUBLIC_SHOW_DEMO === "true" && <div className="auth-footer-demo"><DemoCredentials /></div>}
          <p>
            © 2026 {name} · {process.env.NEXT_PUBLIC_PRIVACY_URL ? <a href={process.env.NEXT_PUBLIC_PRIVACY_URL}>Privacy</a> : <Link href="/privacy">Privacy</Link>} ·{" "}
            {process.env.NEXT_PUBLIC_TERMS_URL ? <a href={process.env.NEXT_PUBLIC_TERMS_URL}>Terms</a> : <Link href="/terms">Terms</Link>}
            {!help && process.env.NEXT_PUBLIC_SHOW_DEMO === "true" && " · Preview build"}
            {!help && process.env.NEXT_PUBLIC_STATUS_URL && <> · <a href={process.env.NEXT_PUBLIC_STATUS_URL}>Status</a></>}
          </p>
          {(!help || process.env.NEXT_PUBLIC_SHOW_SOCIAL === "true") && <div className="auth-footer-actions">
            {process.env.NEXT_PUBLIC_SHOW_SOCIAL === "true" && <nav className="auth-social" aria-label={`${name} social profiles`}>
              <a href="https://www.instagram.com/sellersbuddy.in/" target="_blank" rel="noopener noreferrer"
                aria-label="Sellers Buddy on Instagram (opens in a new tab)" title="Instagram">
                <Instagram size={16} aria-hidden="true" />
              </a>
              <a href="https://www.linkedin.com/company/sellers-buddy/home/" target="_blank" rel="noopener noreferrer"
                aria-label="Sellers Buddy on LinkedIn (opens in a new tab)" title="LinkedIn">
                <Linkedin size={16} aria-hidden="true" />
              </a>
            </nav>}
            {!help && <ThemePreference />}
          </div>}
        </footer>
      </section>
    </main>
  );
}
