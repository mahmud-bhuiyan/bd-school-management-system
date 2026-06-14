import type { AuditLogAction, AuditLogVisibility } from "@/lib/audit-log-actions";
import type { UserRole } from "@/lib/roles";
import { connectDB } from "@/lib/db";
import { AuditLog } from "@/models/AuditLog";

export type AuditLogActor = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
};

export type AuditLogTarget = {
  type: string;
  id?: string;
  label?: string;
};

export type WriteAuditLogInput = {
  actor?: AuditLogActor;
  action: AuditLogAction;
  summary: string;
  target?: AuditLogTarget;
  targetRole?: UserRole;
  metadata?: Record<string, unknown>;
  visibility?: AuditLogVisibility;
  request?: Request;
  schoolScope?: string;
};

export function getClientMeta(request?: Request): { ipAddress?: string; userAgent?: string } {
  if (!request) return {};

  const forwarded = request.headers.get("x-forwarded-for");
  const ipAddress =
    (forwarded ? forwarded.split(",")[0]?.trim() : undefined) ??
    request.headers.get("x-real-ip")?.trim() ??
    undefined;
  const userAgent = request.headers.get("user-agent")?.trim() ?? undefined;

  return { ipAddress, userAgent };
}

export function resolveAuditLogVisibility(
  action: AuditLogAction,
  options?: { targetRole?: UserRole; actorRole?: UserRole }
): AuditLogVisibility {
  if (action === "user.delete") return "system";
  if (action === "user.create" && options?.targetRole === "admin") return "system";
  if (action === "user.update" && options?.targetRole === "admin") return "system";
  return "school";
}

export async function writeAuditLog(input: WriteAuditLogInput): Promise<void> {
  try {
    await connectDB();

    const { ipAddress, userAgent } = getClientMeta(input.request);
    const visibility =
      input.visibility ??
      resolveAuditLogVisibility(input.action, {
        targetRole: input.targetRole,
        actorRole: input.actor?.role,
      });

    await AuditLog.create({
      actorId: input.actor?.id,
      actorName: input.actor?.name,
      actorEmail: input.actor?.email,
      actorRole: input.actor?.role,
      action: input.action,
      summary: input.summary,
      targetType: input.target?.type,
      targetId: input.target?.id,
      targetLabel: input.target?.label,
      metadata: input.metadata,
      visibility,
      schoolScope: input.schoolScope ?? "default",
      ipAddress,
      userAgent,
    });
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.error("[audit-log] failed to write log:", error);
    }
  }
}

export function sessionToActor(session: {
  user: { id: string; name?: string | null; email?: string | null; role: UserRole };
}): AuditLogActor {
  return {
    id: session.user.id,
    name: session.user.name ?? "Unknown",
    email: session.user.email ?? "",
    role: session.user.role,
  };
}
