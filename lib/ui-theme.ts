export const UI_THEME_PREFERENCES = ["light", "dark"] as const;

export type UiThemePreference = (typeof UI_THEME_PREFERENCES)[number];

export const PUBLIC_SITE_THEME_STORAGE_KEY = "public-site-theme";
export const DASHBOARD_THEME_STORAGE_PREFIX = "dashboard-theme";
export const DASHBOARD_THEME_LAST_KEY = "dashboard-theme-last";

/** Same-tab updates when the visitor changes theme. */
export const PUBLIC_THEME_CHANGE_EVENT = "public-site-theme-change";

export function isUiThemePreference(value: unknown): value is UiThemePreference {
  return typeof value === "string" && (UI_THEME_PREFERENCES as readonly string[]).includes(value);
}

export function dashboardThemeStorageKey(userId: string): string {
  return `${DASHBOARD_THEME_STORAGE_PREFIX}:${userId}`;
}
