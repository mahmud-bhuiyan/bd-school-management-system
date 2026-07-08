import type { UserRole } from "@/lib/constants";

export function canManageUsersApi(role: UserRole): boolean {
  return role === "admin" || role === "superadmin";
}

export function canManageStudentsApi(role: UserRole): boolean {
  return role === "admin" || role === "superadmin";
}

export function canAccessAdmitCardApi(role: UserRole): boolean {
  return role === "superadmin" || role === "admin" || role === "teacher";
}

export function canListStudentsApi(role: UserRole): boolean {
  return canManageStudentsApi(role) || canAccessAdmitCardApi(role);
}
