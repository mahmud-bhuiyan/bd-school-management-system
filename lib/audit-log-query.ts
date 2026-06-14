import { Types } from "mongoose";
import type { UserRole } from "@/lib/roles";

export type AuditLogMongoFilter = Record<string, unknown>;

export function buildAuditLogFilter(role: UserRole, userId: string): AuditLogMongoFilter {
  if (role === "superadmin") {
    return {};
  }
  if (role === "admin") {
    // All staff activity (admin + teacher actors); excludes superadmin-only actions.
    return { actorRole: { $in: ["admin", "teacher"] } };
  }
  return { actorId: new Types.ObjectId(userId) };
}

export function canFilterByActorId(role: UserRole): boolean {
  return role === "superadmin" || role === "admin";
}
