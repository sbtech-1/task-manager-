"use client";

import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

const preferences = [
  { theme: "system", label: "System", Icon: Monitor },
  { theme: "light", label: "Light", Icon: Sun },
  { theme: "dark", label: "Dark", Icon: Moon },
] as const;
type Preference = (typeof preferences)[number]["theme"];

export function ThemePreference() {
  const [preference, setPreference] = useState<Preference>("system");
  useEffect(() => {
    const theme = document.documentElement.dataset.theme;
    if (theme === "light" || theme === "dark") setPreference(theme);
  }, []);

  function select(theme: Preference) {
    setPreference(theme);
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("sb-auth-theme", theme);
    } catch {}
  }

  return (
    <div className="auth-theme-preference" role="group" aria-label="Appearance">
      {preferences.map(({ theme, label, Icon }) => (
        <button key={theme} type="button" aria-label={label} aria-pressed={preference === theme} onClick={() => select(theme)}>
          <Icon size={14} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
