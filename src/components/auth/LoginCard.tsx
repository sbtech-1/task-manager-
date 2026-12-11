"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { BadgeCheck, Check, IdCard, LoaderCircle } from "lucide-react";
import { api } from "@/lib/api";
import { saveAuthHelpDetail } from "@/lib/authHelpContext";
import { defaultPageForRole } from "@/lib/sections";
import { PasswordInput } from "./PasswordInput";
import { authenticatorPrompt, passwordChangePrompt } from "@/lib/account-prompts";

const employeeFormat = /^EMP[0-9]{3,}$/;
const rememberedEmployeeKey = "sb-remembered-employee";
const schema = z.object({
  employeeId: z.string().trim().regex(employeeFormat, "Enter a valid employee ID, such as EMP001."),
  password: z.string().min(1, "Enter your password."),
  remember: z.boolean(),
});
type Fields = z.infer<typeof schema>;

function PasswordRecovery() {
  const [token, setToken] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    const value = window.location.hash.slice(1);
    if (/^[a-f0-9]{64}$/.test(value)) {
      setToken(value);
      window.history.replaceState(window.history.state, "", window.location.pathname);
    }
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSending(true);
    setMessage("");
    try {
      const response = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(token ? { token, password: form.get("password") } : { employeeId: form.get("employeeId") }),
      });
      const result = await response.json();
      setMessage(response.ok
        ? token ? "Password saved. You can now sign in." : "If the account is eligible, a reset link will be sent to its work email."
        : result.error);
      if (response.ok && token) {
        setToken("");
        setComplete(true);
      }
    } catch {
      setMessage("Password service is unavailable. Try again later.");
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      {!complete && <form className="auth-form" onSubmit={submit}>
        <div className="auth-field">
          <label htmlFor="recovery-value">{token ? "New password" : "Employee ID"}</label>
          <div className="auth-input-wrap">
            {token
              ? <input key="password" id="recovery-value" name="password" type="password" autoComplete="new-password" minLength={12} maxLength={256} required />
              : <input key="employee" id="recovery-value" name="employeeId" autoComplete="username" placeholder="EMP001" required />}
          </div>
        </div>
        <button type="submit" className="auth-submit" disabled={sending}>{token ? "Save password" : "Send reset link"}</button>
      </form>}
      {message && <p className="auth-intro" role="status">{message}</p>}
      <Link href="/login" className="auth-text-button">Back to sign in</Link>
    </>
  );
}

export function LoginCard({ reset = false, timedOut = false }: { reset?: boolean; timedOut?: boolean }) {
  const router = useRouter();
  const { register, handleSubmit, resetField, setValue, watch, setFocus, formState: { errors, isSubmitting, dirtyFields, touchedFields, submitCount } } = useForm<Fields>({
    resolver: zodResolver(schema),
    mode: "onBlur",
    reValidateMode: "onBlur",
    defaultValues: { employeeId: "", password: "", remember: false },
  });
  const [greeting, setGreeting] = useState("");
  const [typingEmployeeId, setTypingEmployeeId] = useState(false);
  const [hasRememberedId, setHasRememberedId] = useState(false);
  const [credentialError, setCredentialError] = useState("");
  const [changeRequired, setChangeRequired] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [codeRequired, setCodeRequired] = useState(false);
  const [code, setCode] = useState("");
  const [success, setSuccess] = useState("");
  const smileyRef = useRef<HTMLSpanElement>(null);
  const employee = register("employeeId");
  const password = register("password");
  const validId = employeeFormat.test(watch("employeeId"));
  const idError = submitCount > 0 || (touchedFields.employeeId && dirtyFields.employeeId) ? errors.employeeId?.message : undefined;
  const passwordError = submitCount > 0 || (touchedFields.password && dirtyFields.password) ? errors.password?.message : undefined;

  useEffect(() => {
    if (reset) return;
    const hour = new Date().getHours();
    setGreeting(hour < 12 ? "Good morning." : hour < 17 ? "Good afternoon." : "Good evening.");
    try {
      const remembered = localStorage.getItem(rememberedEmployeeKey);
      if (remembered && employeeFormat.test(remembered)) {
        setHasRememberedId(true);
        saveAuthHelpDetail("employeeId", remembered);
        setValue("employeeId", remembered);
        setValue("remember", true);
        setFocus("password");
        return;
      }
    } catch {}
    if (window.matchMedia("(min-width: 1024px) and (pointer: fine)").matches) setFocus("employeeId", { shouldSelect: true });
  }, [reset, setFocus, setValue]);

  useEffect(() => {
    const message = credentialError || idError || passwordError;
    if (message) saveAuthHelpDetail("message", message);
  }, [credentialError, idError, passwordError]);

  function forgetEmployee() {
    saveAuthHelpDetail("employeeId", "");
    saveAuthHelpDetail("message", "");
    try {
      localStorage.removeItem(rememberedEmployeeKey);
    } catch {}
    resetField("employeeId", { defaultValue: "" });
    resetField("remember", { defaultValue: false });
    setHasRememberedId(false);
    setCredentialError("");
    setFocus("employeeId");
  }

  async function signIn(values: Fields) {
    saveAuthHelpDetail("employeeId", values.employeeId);
    setCredentialError("");
    let signedIn: Awaited<ReturnType<typeof api.signInEmployee>>;
    try {
      if (changeRequired && newPassword.length < 12) {
        setCredentialError("Use at least 12 characters for your new password.");
        return;
      }
      signedIn = await api.signInEmployee(values.employeeId, values.password, changeRequired ? newPassword : undefined, codeRequired ? code : undefined);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Could not sign in.";
      if (message === passwordChangePrompt) setChangeRequired(true);
      if (message === authenticatorPrompt) setCodeRequired(true);
      setCredentialError(message);
      return;
    }
    try {
      if (values.remember) localStorage.setItem(rememberedEmployeeKey, signedIn.id);
      else localStorage.removeItem(rememberedEmployeeKey);
    } catch {}
    saveAuthHelpDetail("message", "");
    setSuccess(`Signed in as ${signedIn.id} · ${signedIn.role?.name ?? "Employee"}`);
    window.setTimeout(() => router.push(defaultPageForRole(signedIn.role)), 300);
  }

  function resetGaze() {
    smileyRef.current?.style.removeProperty("--login-eye-x");
    smileyRef.current?.style.removeProperty("--login-eye-y");
  }

  return (
    <div className="auth-login" onPointerMove={event => {
      const smiley = smileyRef.current;
      if (!smiley || event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const bounds = smiley.getBoundingClientRect();
      const x = event.clientX - (bounds.left + bounds.width / 2);
      const y = event.clientY - (bounds.top + bounds.height / 2);
      const distance = Math.max(60, Math.hypot(x, y));
      smiley.style.setProperty("--login-eye-x", `${x / distance * 2.5}px`);
      smiley.style.setProperty("--login-eye-y", `${y / distance * 2.5}px`);
    }} onPointerLeave={resetGaze}>
      <div className="auth-login-heading">
        <h1>{reset ? "Reset password" : "Sign in"}</h1>
        {!reset && <span className="auth-login-smile" ref={smileyRef} data-smiling={typingEmployeeId} aria-hidden="true">
          <span className="auth-login-eye" />
          <span className="auth-login-eye" />
        </span>}
      </div>
      {!reset && <p className="auth-intro">{[greeting, "Sign in to continue."].filter(Boolean).join(" ")}</p>}
      {reset ? process.env.NEXT_PUBLIC_ACCOUNT_EMAIL_ENABLED === "true" ? <PasswordRecovery /> : <>
        <p className="auth-intro">Contact your administrator for a temporary password.</p>
        <Link href="/login" className="auth-text-button">Back to sign in</Link>
      </> :
        <>
        {timedOut && <p className="auth-session" role="status">You were signed out due to inactivity.</p>}
        <form className="auth-form" noValidate onSubmit={handleSubmit(signIn, () => setCredentialError(""))}>
          <div className="auth-field">
            <label htmlFor="employee-id">Employee ID</label>
            <div className="auth-input-wrap">
              <IdCard size={17} aria-hidden="true" />
              <input {...employee} id="employee-id" className="auth-mono" autoComplete="username" autoCapitalize="characters" spellCheck={false}
                placeholder="EMP001" aria-invalid={!!idError} aria-describedby={idError ? "employee-id-error" : undefined}
                onChange={event => {
                  resetGaze();
                  event.target.value = event.target.value.toUpperCase();
                  setTypingEmployeeId(event.target.value.length > 0);
                  void employee.onChange(event);
                  saveAuthHelpDetail("employeeId", event.target.value);
                  setCredentialError("");
                  setChangeRequired(false);
                  setNewPassword("");
                  setCodeRequired(false);
                  setCode("");
                }} onBlur={event => {
                  setTypingEmployeeId(false);
                  void employee.onBlur(event);
                }} />
              {validId && <BadgeCheck className="auth-id-check" size={18} aria-label="Employee ID format valid" />}
            </div>
            {idError && <p id="employee-id-error" role="alert" className="auth-error">{idError}</p>}
            {hasRememberedId && <button className="auth-forget-id" type="button" onClick={forgetEmployee}>Not you?</button>}
          </div>
          <PasswordInput
            registration={password}
            error={passwordError}
            onEdit={() => setCredentialError("")}
          />
          {changeRequired && <div className="auth-field">
            <label htmlFor="replacement-password">New password</label>
            <div className="auth-input-wrap">
              <input id="replacement-password" type="password" autoComplete="new-password" minLength={12} maxLength={256}
                value={newPassword} onChange={event => setNewPassword(event.target.value)} required />
            </div>
          </div>}
          {codeRequired && <div className="auth-field">
            <label htmlFor="authenticator-code">Authenticator code</label>
            <div className="auth-input-wrap">
              <input id="authenticator-code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}"
                maxLength={6} value={code} onChange={event => setCode(event.target.value.replace(/\D/g, ""))} required />
            </div>
          </div>}
          <div className="auth-options auth-form-enter">
            <label title="Remembers your employee ID on this browser"><input type="checkbox" {...register("remember")} /> Remember this device</label>
            <Link href="/forgot-password">Forgot password?</Link>
          </div>
          {credentialError && <p role="alert" className="auth-error">{credentialError}</p>}
          <button className="auth-submit" type="submit" disabled={isSubmitting || !!success} aria-busy={isSubmitting}
            aria-label={isSubmitting && !success ? "Signing in" : undefined}>
            {success ? <span className="auth-submit-success"><Check size={18} aria-hidden="true" />{success}</span> :
              isSubmitting ? <LoaderCircle className="auth-submit-spinner" size={18} aria-hidden="true" /> : "Sign in"}
          </button>
          <p className="auth-help" id="auth-help">Need access? Contact your administrator.</p>
        </form>
        </>
      }
    </div>
  );
}
