"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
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

function readLastDashboardTheme(): UiThemePreference | null {
  try {
    const raw = localStorage.getItem(DASHBOARD_THEME_LAST_KEY);
    if (raw && isUiThemePreference(raw)) return raw;
  } catch {
    /* ignore */
  }
  return null;
}

function applyDarkClass(wantDark: boolean) {
  document.documentElement.classList.toggle("dark", wantDark);
}

export function AppHtmlTheme() {
  const pathname = usePathname() ?? "";
  const { data: session, status } = useSession();

  const isDashboard = pathname.startsWith("/dashboard");

  useEffect(() => {
    const syncPublic = () => {
      applyDarkClass(readStoredPublicTheme() === "dark");
    };

    const syncDashboard = () => {
      const fromLast = readLastDashboardTheme();
      if (status !== "authenticated" || !session?.user) {
        applyDarkClass((fromLast ?? "dark") === "dark");
        return;
      }
      const userId = session.user.id;
      const fromLocal = readStoredDashboardTheme(userId);
      const fromSession =
        session.user.themePreference && isUiThemePreference(session.user.themePreference)
          ? session.user.themePreference
          : "dark";
      const resolved = fromLocal ?? fromSession ?? fromLast ?? "dark";
      applyDarkClass(resolved === "dark");
    };

    if (isDashboard) {
      syncDashboard();
    } else {
      syncPublic();
    }

    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === PUBLIC_SITE_THEME_STORAGE_KEY || event.key?.startsWith("dashboard-theme:")) {
        if (isDashboard) syncDashboard();
        else syncPublic();
      }
    };

    const onCustom = () => {
      if (isDashboard) syncDashboard();
      else syncPublic();
    };

    window.addEventListener("storage", onStorage);
    window.addEventListener(PUBLIC_THEME_CHANGE_EVENT, onCustom);

    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(PUBLIC_THEME_CHANGE_EVENT, onCustom);
    };
  }, [isDashboard, status, session?.user?.id, session?.user?.themePreference]);

  return null;
}
