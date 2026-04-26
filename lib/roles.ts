export const ROLES = ["superadmin", "admin", "teacher"] as const;

export type UserRole = (typeof ROLES)[number];
