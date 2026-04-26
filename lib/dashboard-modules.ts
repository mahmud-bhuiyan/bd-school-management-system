import type { UserRole } from "@/lib/roles";

/** Placeholder modules (Phase 7). Real screens use paths outside `/module/`. */
export type PlaceholderModule = {
  slug: string;
  label: string;
  roles: UserRole[];
};

export const PLACEHOLDER_MODULES: PlaceholderModule[] = [
  { slug: "online-application", label: "Online Application", roles: ["superadmin", "admin"] },
  { slug: "student-menu", label: "Student Menu", roles: ["superadmin", "admin", "teacher"] },
  { slug: "diary-setting", label: "Diary Setting", roles: ["superadmin", "admin", "teacher"] },
  { slug: "manage-student-id", label: "Manage Student ID", roles: ["superadmin", "admin"] },
  {
    slug: "student-attendance",
    label: "Student Attendance",
    roles: ["superadmin", "admin", "teacher"],
  },
  { slug: "student-accounts", label: "Student Accounts", roles: ["superadmin", "admin"] },
  { slug: "general-accounts", label: "General Accounts", roles: ["superadmin", "admin"] },
  { slug: "admit-card", label: "Admit Card", roles: ["superadmin", "admin", "teacher"] },
  { slug: "exam-result", label: "Exam & Result", roles: ["superadmin", "admin", "teacher"] },
  { slug: "messaging", label: "Messaging", roles: ["superadmin", "admin", "teacher"] },
  { slug: "inventory", label: "Inventory", roles: ["superadmin", "admin"] },
  { slug: "hr-menu", label: "HR Menu", roles: ["superadmin", "admin"] },
  { slug: "hr-attendance", label: "HR Attendance", roles: ["superadmin", "admin", "teacher"] },
  { slug: "machine-attendance", label: "Machine Attendance", roles: ["superadmin", "admin"] },
  { slug: "payroll-menu", label: "Payroll Menu", roles: ["superadmin", "admin"] },
  { slug: "calendar", label: "Calendar", roles: ["superadmin", "admin", "teacher"] },
  { slug: "class-routine", label: "Class Routine", roles: ["superadmin", "admin"] },
  { slug: "security-rp", label: "Security R&P", roles: ["superadmin"] },
  { slug: "tickets", label: "Tickets", roles: ["superadmin", "admin"] },
  { slug: "basic-settings", label: "Basic Settings", roles: ["superadmin", "admin"] },
];

export function placeholderHref(role: UserRole, slug: string): string {
  return `/dashboard/${role}/module/${slug}`;
}

export function placeholdersForRole(role: UserRole): PlaceholderModule[] {
  return PLACEHOLDER_MODULES.filter((m) => m.roles.includes(role));
}

export function isPlaceholderSlugForRole(role: UserRole, slug: string): boolean {
  return PLACEHOLDER_MODULES.some((m) => m.slug === slug && m.roles.includes(role));
}
