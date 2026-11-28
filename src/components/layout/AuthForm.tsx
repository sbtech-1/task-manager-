"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { demoIds, saveDemoRole } from "@/lib/demoRole";
import { roles } from "@/lib/constants";
import { users } from "@/mock/users";
import type { Role } from "@/types";

const account = (role: Role) =>
  users.find((person) => person.id === demoIds[role]);
export function AuthForm({ reset = false }: { reset?: boolean }) {
  const [role, setRole] = useState<Role>("Admin");
  const [email, setEmail] = useState<string>();
  const [submitted, setSubmitted] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return (
    <div className="w-full max-w-md">
      <h1>{reset ? "Reset your password" : "Sign in"}</h1>
      <p className="mb-5 mt-2 text-sm text-muted">
        {reset
          ? "Enter your work email to simulate a reset request."
          : "Demo sign-in. Real authentication comes in the next phase."}
      </p>
      <form
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (reset) {
            setSubmitted(true);
            return;
          }
          const selected = new FormData(event.currentTarget).get("demo-role");
          saveDemoRole(roles.find((item) => item === selected) ?? role);
          window.location.assign("/home");
        }}
      >
        {!reset && (
          <fieldset disabled={!ready}>
            <legend className="mb-2 text-sm font-medium">
              Choose a demo account
            </legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {roles.map((item) => (
                <label
                  key={item}
                  className={
                    "flex min-w-0 cursor-pointer items-start gap-2 rounded-md border p-2.5 " +
                    (role === item ? "border-secondary bg-soft" : "border-line")
                  }
                >
                  <input
                    type="radio"
                    name="demo-role"
                    value={item}
                    className="mt-0.5"
                    checked={role === item}
                    onChange={() => {
                      setRole(item);
                      setEmail(undefined);
                    }}
                  />
                  <span>
                    <span className="block font-semibold">{item}</span>
                    <span className="block text-xs font-normal text-muted">
                      {account(item)?.name}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <label>
          Work email
          <input
            type="email"
            required
            autoComplete="email"
            placeholder="you@sellersbuddy.com"
            value={email ?? (reset ? "" : (account(role)?.email ?? ""))}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        {!reset && (
          <>
            <label>
              Password{" "}
              <span className="text-xs font-normal text-muted">
                Optional for this demo
              </span>
              <input type="password" autoComplete="off" />
            </label>
            <Link
              className="justify-self-end text-sm font-medium hover:underline"
              href="/forgot-password"
            >
              Forgot password?
            </Link>
          </>
        )}
        <Button className="primary" type="submit" disabled={!ready}>
          {reset ? "Request reset" : "Sign in"}
        </Button>
      </form>
      {submitted && (
        <p role="status" className="mt-4 text-sm text-success">
          Demo reset request recorded.
        </p>
      )}
      {reset && (
        <Link
          href="/login"
          className="mt-5 inline-block text-sm font-medium hover:underline"
        >
          Back to sign in
        </Link>
      )}
    </div>
  );
}
