import {
  PLACEHOLDER_MODULES,
  placeholderHref,
  STUDENT_MENU_SLUGS,
  isPlaceholderSlugForRole,
} from "@/lib/dashboard-modules";
import { canAccessAdmitCardApi } from "@/lib/auth-roles";
import type { UserRole } from "@/lib/roles";

export { ROLES, type UserRole } from "@/lib/roles";

export type DashboardNavLink = { kind: "link"; label: string; href: string };
export type DashboardNavGroup = {
  kind: "group";
  label: string;
  items: { label: string; href: string }[];
};
export type DashboardNavEntry = DashboardNavLink | DashboardNavGroup;

export const ROLE_LABELS: Record<UserRole, string> = {
  superadmin: "SuperAdmin",
  admin: "Admin",
  teacher: "Teacher",
};

/** Shared account page for profile / password (sidebar footer links here). */
export const DASHBOARD_ACCOUNT_HREF = "/dashboard/account";

/** Shared activity logs page for all roles (scoped by role in API). */
export const DASHBOARD_ACTIVITY_LOGS_HREF = "/dashboard/activity-logs";

function schoolWebsiteNavHref(role: UserRole): string | null {
  if (role === "admin") return "/dashboard/admin/settings";
  if (role === "superadmin") return "/dashboard/superadmin/settings";
  return null;
}

function studentMenuLabel(slug: string): string {
  if (slug === "manage-student-id") return "Student List";
  if (slug === "class-management") return "Class List";
  return PLACEHOLDER_MODULES.find((m) => m.slug === slug)?.label ?? slug;
}

function studentMenuHref(role: UserRole, slug: string): string | null {
  if (slug === "manage-student-id") {
    if (role === "admin" || role === "superadmin") {
      return `/dashboard/${role}/students`;
    }
    return null;
  }
  if (slug === "class-management") {
    if (role === "admin" || role === "superadmin") {
      return `/dashboard/${role}/classes`;
    }
    return null;
  }
  if (slug === "admit-card") {
    if (canAccessAdmitCardApi(role)) {
      return `/dashboard/${role}/admit-cards`;
    }
    return null;
  }
  if (isPlaceholderSlugForRole(role, slug)) {
    return placeholderHref(role, slug);
  }
  return null;
}

function placeholderNavEntries(role: UserRole): DashboardNavEntry[] {
  const modules = PLACEHOLDER_MODULES.filter((m) => m.roles.includes(role));
  const studentItems = STUDENT_MENU_SLUGS.map((slug) => {
    const href = studentMenuHref(role, slug);
    if (!href) return null;
    return { label: studentMenuLabel(slug), href };
  }).filter((item): item is { label: string; href: string } => item !== null);
  const otherItems = modules.filter((m) => !STUDENT_MENU_SLUGS.includes(m.slug));
  const out: DashboardNavEntry[] = [];
  if (studentItems.length > 0) {
    out.push({
      kind: "group",
      label: "Students",
      items: studentItems,
    });
  }
  for (const m of otherItems) {
    out.push({ kind: "link", label: m.label, href: placeholderHref(role, m.slug) });
  }
  const schoolHref = schoolWebsiteNavHref(role);
  if (schoolHref) {
    out.push({ kind: "link", label: "School website", href: schoolHref });
  }
  return out;
}

function navForSuperadmin(): DashboardNavEntry[] {
  return [
    { kind: "link", label: "Dashboard", href: "/dashboard/superadmin" },
    { kind: "link", label: "Manage Admins", href: "/dashboard/superadmin/admins" },
    { kind: "link", label: "Manage Teachers", href: "/dashboard/superadmin/teachers" },
    { kind: "link", label: "Security Users", href: "/dashboard/superadmin/security-users" },
    ...placeholderNavEntries("superadmin"),
    { kind: "link", label: "Activity logs", href: DASHBOARD_ACTIVITY_LOGS_HREF },
  ];
}

function navForAdmin(): DashboardNavEntry[] {
  return [
    { kind: "link", label: "Dashboard", href: "/dashboard/admin" },
    { kind: "link", label: "Teachers", href: "/dashboard/admin/teachers" },
    ...placeholderNavEntries("admin"),
    { kind: "link", label: "Activity logs", href: DASHBOARD_ACTIVITY_LOGS_HREF },
  ];
}

function navForTeacher(): DashboardNavEntry[] {
  return [
    { kind: "link", label: "Dashboard", href: "/dashboard/teacher" },
    ...placeholderNavEntries("teacher"),
    { kind: "link", label: "Class routine", href: "/dashboard/teacher/routine" },
    { kind: "link", label: "Tickets", href: "/dashboard/teacher/tickets" },
    { kind: "link", label: "Activity logs", href: DASHBOARD_ACTIVITY_LOGS_HREF },
  ];
}

export const DASHBOARD_NAV: Record<UserRole, DashboardNavEntry[]> = {
  superadmin: navForSuperadmin(),
  admin: navForAdmin(),
  teacher: navForTeacher(),
};
