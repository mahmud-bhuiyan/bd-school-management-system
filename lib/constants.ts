import { placeholderHref, placeholdersForRole } from "@/lib/dashboard-modules";
import type { UserRole } from "@/lib/roles";

export { ROLES, type UserRole } from "@/lib/roles";

type DashboardNavItem = {
  label: string;
  href: string;
};

export const ROLE_LABELS: Record<UserRole, string> = {
  superadmin: "SuperAdmin",
  admin: "Admin",
  teacher: "Teacher",
};

function navForSuperadmin(): DashboardNavItem[] {
  const head: DashboardNavItem[] = [
    { label: "Dashboard", href: "/dashboard/superadmin" },
    { label: "Manage Admins", href: "/dashboard/superadmin/admins" },
    { label: "Manage Teachers", href: "/dashboard/superadmin/teachers" },
    { label: "School website", href: "/dashboard/superadmin/settings" },
    { label: "Security Users", href: "/dashboard/superadmin/security-users" },
  ];
  const rest = placeholdersForRole("superadmin").map((m) => ({
    label: m.label,
    href: placeholderHref("superadmin", m.slug),
  }));
  return [...head, ...rest];
}

function navForAdmin(): DashboardNavItem[] {
  const head: DashboardNavItem[] = [
    { label: "Dashboard", href: "/dashboard/admin" },
    { label: "Teachers", href: "/dashboard/admin/teachers" },
    { label: "School website", href: "/dashboard/admin/settings" },
  ];
  const rest = placeholdersForRole("admin").map((m) => ({
    label: m.label,
    href: placeholderHref("admin", m.slug),
  }));
  return [...head, ...rest];
}

function navForTeacher(): DashboardNavItem[] {
  const head: DashboardNavItem[] = [
    { label: "Dashboard", href: "/dashboard/teacher" },
    { label: "Profile", href: "/dashboard/teacher/profile" },
    { label: "Password", href: "/dashboard/teacher/password" },
  ];
  const mid = placeholdersForRole("teacher").map((m) => ({
    label: m.label,
    href: placeholderHref("teacher", m.slug),
  }));
  const tail: DashboardNavItem[] = [
    { label: "Class routine", href: "/dashboard/teacher/routine" },
    { label: "Tickets", href: "/dashboard/teacher/tickets" },
  ];
  return [...head, ...mid, ...tail];
}

export const DASHBOARD_NAV: Record<UserRole, DashboardNavItem[]> = {
  superadmin: navForSuperadmin(),
  admin: navForAdmin(),
  teacher: navForTeacher(),
};
