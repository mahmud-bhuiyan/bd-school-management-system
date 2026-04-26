import type { UserRole } from "@/lib/constants";

export function canManageUsersApi(role: UserRole): boolean {
  return role === "admin" || role === "superadmin";
}
