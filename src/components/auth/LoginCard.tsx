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

const employeeFormat = /^EMP[0-9]{3,}$/;
const rememberedEmployeeKey = "sb-remembered-employee";
const schema = z.object({
  employeeId: z.string().trim().regex(employeeFormat, "Enter a valid employee ID, such as EMP001."),
  password: z.string().min(1, "Enter your password."),
  remember: z.boolean(),
});
type Fields = z.infer<typeof schema>;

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
      signedIn = await api.signInEmployee(values.employeeId, values.password);
    } catch (cause) {
      setCredentialError(cause instanceof Error ? cause.message : "Could not sign in.");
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
      <p id={reset ? "auth-help" : undefined} className="auth-intro">{reset ? "Password resets are handled by your administrator. Contact them with your employee ID." : [greeting, "Sign in to continue."].filter(Boolean).join(" ")}</p>
      {reset ? <Link href="/login" className="auth-text-button">Back to sign in</Link> :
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
