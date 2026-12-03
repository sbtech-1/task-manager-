import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { HelpLink } from "./HelpLink";
import type { ReactNode } from "react";
import { DemoCredentials } from "./DemoCredentials";
import { HeroPanel } from "./HeroPanel";
import { ThemePreference } from "./ThemePreference";

export function AuthShell({ children, name, help = false }: { children: ReactNode; name: string; help?: boolean }) {
  return (
    <main className={help ? "auth-shell auth-shell-help" : "auth-shell"}>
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
            © 2026 {name} · {process.env.NEXT_PUBLIC_PRIVACY_URL ? <a href={process.env.NEXT_PUBLIC_PRIVACY_URL}>Privacy</a> : "Privacy"} ·{" "}
            {process.env.NEXT_PUBLIC_TERMS_URL ? <a href={process.env.NEXT_PUBLIC_TERMS_URL}>Terms</a> : "Terms"}
            {!help && process.env.NEXT_PUBLIC_SHOW_DEMO === "true" && " · Preview build"}
            {!help && process.env.NEXT_PUBLIC_STATUS_URL && <> · <a href={process.env.NEXT_PUBLIC_STATUS_URL}>Status</a></>}
          </p>
          {!help && <ThemePreference />}
        </footer>
      </section>
    </main>
  );
}
