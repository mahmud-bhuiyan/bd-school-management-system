"use client";

import { useEffect, useMemo, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useSession } from "next-auth/react";
import {
  DASHBOARD_THEME_LAST_KEY,
  dashboardThemeStorageKey,
  isUiThemePreference,
  PUBLIC_SITE_THEME_STORAGE_KEY,
  PUBLIC_THEME_CHANGE_EVENT,
  type UiThemePreference,
} from "@/lib/ui-theme";

function readStoredPublicTheme(): UiThemePreference {
  try {
    const raw = localStorage.getItem(PUBLIC_SITE_THEME_STORAGE_KEY);
    if (raw && isUiThemePreference(raw)) return raw;
  } catch {
    /* ignore */
  }
  return "dark";
}

function readStoredDashboardTheme(userId?: string): UiThemePreference | null {
  if (!userId) return null;
  try {
    const raw = localStorage.getItem(dashboardThemeStorageKey(userId));
    if (raw && isUiThemePreference(raw)) return raw;
  } catch {
    /* ignore */
  }
  return null;
}

type ThemePreferenceSelectProps = {
  variant: "public" | "dashboard";
  className?: string;
};

export default function ThemePreferenceSelect({ variant, className }: ThemePreferenceSelectProps) {
  const { data: session, update } = useSession();
  const [value, setValue] = useState<UiThemePreference>("dark");
  const [saving, setSaving] = useState(false);

  const userId = session?.user?.id;

  useEffect(() => {
    if (variant === "public") {
      setValue(readStoredPublicTheme());
      return;
    }

    const fromLocal = readStoredDashboardTheme(userId);
    if (fromLocal) {
      setValue(fromLocal);
      return;
    }

    if (session?.user?.themePreference && isUiThemePreference(session.user.themePreference)) {
      setValue(session.user.themePreference);
      return;
    }

    setValue("dark");
  }, [variant, userId, session?.user?.themePreference]);

  const nextTheme = useMemo<UiThemePreference>(() => (value === "dark" ? "light" : "dark"), [value]);

  const persistLocalTheme = (next: UiThemePreference) => {
    try {
      if (variant === "public") {
        localStorage.setItem(PUBLIC_SITE_THEME_STORAGE_KEY, next);
      } else if (userId) {
        localStorage.setItem(dashboardThemeStorageKey(userId), next);
        localStorage.setItem(DASHBOARD_THEME_LAST_KEY, next);
      }
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new Event(PUBLIC_THEME_CHANGE_EVENT));
  };

  const onToggle = async () => {
    const next = nextTheme;
    setValue(next);
    persistLocalTheme(next);

    if (variant === "public") {
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/users/me/theme", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ themePreference: next }),
      });
      if (!res.ok) return;
      await update({ user: { themePreference: next } });
    } finally {
      setSaving(false);
    }
  };

  const isDark = value === "dark";

  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={variant === "dashboard" && saving}
      className={`inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-800 transition hover:bg-slate-100 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 ${className ?? ""}`}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Dark mode" : "Light mode"}
    >
      {isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
    </button>
  );
}
