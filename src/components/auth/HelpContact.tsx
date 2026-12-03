"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Copy } from "lucide-react";
import { readAuthHelpDetail } from "@/lib/authHelpContext";

const pageNames: Record<string, string> = {
  "/login": "Sign in",
  "/forgot-password": "Reset password",
  "/home": "Home",
  "/service/onboarding": "Client Onboarding",
  "/billing/clients": "Billing & Activation",
  "/projects": "Projects",
  "/my-tasks": "My Tasks",
  "/users": "Employees",
};

function referringPage() {
  const from = new URLSearchParams(window.location.search).get("from");
  if (from && Object.hasOwn(pageNames, from)) return pageNames[from];
  if (!document.referrer) return "";
  const referrer = new URL(document.referrer);
  if (referrer.origin !== window.location.origin) return "";
  return Object.hasOwn(pageNames, referrer.pathname) ? pageNames[referrer.pathname] : "";
}

export function HelpContact({ supportEmail }: { supportEmail?: string }) {
  const headingId = useId();
  const [feedback, setFeedback] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copyDetails() {
    clearTimeout(timer.current);
    const contactDetails = [
      `Employee ID: ${readAuthHelpDetail("employeeId") || "(your ID)"}`,
      `Page: ${referringPage() || "Sign in"}`,
      `Message: ${readAuthHelpDetail("message") || "(describe what you saw)"}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(contactDetails);
      setFeedback("Copied");
      timer.current = setTimeout(() => setFeedback(""), 1500);
    } catch {
      setFeedback("Could not copy details.");
    }
  }

  return (
    <section className="help-contact" aria-labelledby={headingId}>
      <div>
        <h2 id={headingId}>Contact your administrator</h2>
        <p>Share your Employee ID, the page, and the message you saw.</p>
        {supportEmail && <a className="auth-text-button" href={`mailto:${supportEmail}`}>Email support</a>}
      </div>
      <button className="help-copy" type="button" onClick={copyDetails}>
        <Copy size={13} aria-hidden="true" />{feedback === "Copied" ? "Copied" : "Copy"}
      </button>
      <span role="status" className={feedback && feedback !== "Copied" ? "help-copy-feedback" : "sr-only"}>{feedback}</span>
    </section>
  );
}
