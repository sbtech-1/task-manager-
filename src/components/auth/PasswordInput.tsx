"use client";

import { useState } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";

export function PasswordInput({ registration, error, onEdit }: { registration: UseFormRegisterReturn; error?: string; onEdit: () => void }) {
  const [visible, setVisible] = useState(false);
  const [caps, setCaps] = useState(false);
  return (
    <div className="auth-field">
      <label htmlFor="employee-password">Password</label>
      <div className="auth-input-wrap">
        <LockKeyhole size={17} aria-hidden="true" />
        <input {...registration} id="employee-password" type={visible ? "text" : "password"} autoComplete="current-password"
          aria-invalid={!!error} aria-describedby={[error && "employee-password-error", caps && "caps-warning"].filter(Boolean).join(" ") || undefined}
          onChange={event => { void registration.onChange(event); onEdit(); }}
          onKeyDown={event => setCaps(event.getModifierState("CapsLock"))}
          onKeyUp={event => setCaps(event.getModifierState("CapsLock"))}
          onBlur={event => { setCaps(false); void registration.onBlur(event); }} />
        <button type="button" className="auth-icon" aria-label={visible ? "Hide password" : "Show password"} aria-pressed={visible} onClick={() => setVisible(!visible)}>
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      {error && <p id="employee-password-error" role="alert" className="auth-error">{error}</p>}
      {caps && <span id="caps-warning" role="status" className="auth-validation">Caps Lock is on</span>}
    </div>
  );
}
