"use client";

import { useState } from "react";
import { demoEmployeePassword } from "@/lib/access";

const demoAccounts = [
  { label: "Admin demo", id: "EMP001" },
  { label: "Employee demo", id: "EMP004" },
];

export function DemoCredentials() {
  const [feedback, setFeedback] = useState("");
  return (
    <div className="grid gap-1">
      {demoAccounts.map(({ label, id }) => {
        const password = demoEmployeePassword(id);
        return (
          <div className="auth-demo" key={id}>
            <span>{label}</span>
            <code>{id}</code>
            <span aria-hidden="true">/</span>
            <code>{password}</code>
            <button type="button" className="auth-text-button" aria-label={`Copy ${label} credentials`} onClick={async () => {
              try {
                await navigator.clipboard.writeText(`${id}\n${password}`);
                setFeedback(`${label} credentials copied.`);
              } catch {
                setFeedback("Copy unavailable");
              }
            }}>Copy</button>
          </div>
        );
      })}
      <span role="status" className={feedback ? "" : "sr-only"}>{feedback}</span>
    </div>
  );
}
