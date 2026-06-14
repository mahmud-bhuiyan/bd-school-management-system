import { Types } from "mongoose";
import { AUDIT_LOG_ACTIONS, type AuditLogAction } from "@/lib/audit-log-actions";
import { buildAuditLogFilter, canFilterByActorId, type AuditLogMongoFilter } from "@/lib/audit-log-query";
import { connectDB } from "@/lib/db";
import type { UserRole } from "@/lib/roles";
import { AuditLog } from "@/models/AuditLog";

export type AuditLogListItem = {
  id: string;
  actorId: string | null;
  actorName: string | null;
  actorEmail: string | null;
  actorRole: UserRole | null;
  action: AuditLogAction;
  summary: string;
  targetType: string | null;
  targetId: string | null;
  targetLabel: string | null;
  metadata: Record<string, unknown> | null;
  visibility: "school" | "system";
  schoolScope: string;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: Date;
};

export type AuditLogQueryInput = {
  role: UserRole;
  userId: string;
  page?: number;
  limit?: number;
  action?: string;
  actorId?: string;
  from?: string;
  to?: string;
  visibility?: string;
};

export type AuditLogQueryResult =
  | {
      ok: true;
      logs: AuditLogListItem[];
      pagination: { page: number; limit: number; total: number; totalPages: number };
    }
  | { ok: false; status: number; message: string };

function parsePositiveInt(value: number | undefined, fallback: number, max: number): number {
  if (value === undefined || !Number.isFinite(value) || value < 1) return fallback;
  return Math.min(Math.floor(value), max);
}

function isAuditLogAction(value: string): value is AuditLogAction {
  return (AUDIT_LOG_ACTIONS as readonly string[]).includes(value);
}

export async function queryAuditLogs(input: AuditLogQueryInput): Promise<AuditLogQueryResult> {
  const page = parsePositiveInt(input.page, 1, 10_000);
  const limit = parsePositiveInt(input.limit, 25, 100);
  const actionParam = input.action?.trim() ?? "";
  const actorIdParam = input.actorId?.trim() ?? "";
  const fromParam = input.from?.trim() ?? "";
  const toParam = input.to?.trim() ?? "";
  const visibilityParam = input.visibility?.trim() ?? "";

  if (visibilityParam && input.role !== "superadmin") {
    return { ok: false, status: 403, message: "Forbidden" };
  }

  if (visibilityParam && visibilityParam !== "school" && visibilityParam !== "system") {
    return { ok: false, status: 400, message: "Invalid visibility filter" };
  }

  if (actionParam && !isAuditLogAction(actionParam)) {
    return { ok: false, status: 400, message: "Invalid action filter" };
  }

  if (actorIdParam && !canFilterByActorId(input.role)) {
    return { ok: false, status: 403, message: "Forbidden" };
  }

  if (actorIdParam && !Types.ObjectId.isValid(actorIdParam)) {
    return { ok: false, status: 400, message: "Invalid actorId" };
  }

  const filter: AuditLogMongoFilter = {
    ...buildAuditLogFilter(input.role, input.userId),
  };

  if (actionParam) {
    filter.action = actionParam;
  }

  if (actorIdParam && canFilterByActorId(input.role)) {
    filter.actorId = actorIdParam;
  }

  if (visibilityParam && input.role === "superadmin") {
    filter.visibility = visibilityParam;
  }

  if (fromParam || toParam) {
    const createdAt: { $gte?: Date; $lte?: Date } = {};
    if (fromParam) {
      const from = new Date(fromParam);
      if (Number.isNaN(from.getTime())) {
        return { ok: false, status: 400, message: "Invalid from date" };
      }
      createdAt.$gte = from;
    }
    if (toParam) {
      const to = new Date(toParam);
      if (Number.isNaN(to.getTime())) {
        return { ok: false, status: 400, message: "Invalid to date" };
      }
      createdAt.$lte = to;
    }
    filter.createdAt = createdAt;
  }

  await connectDB();

  const skip = (page - 1) * limit;
  const [logs, total] = await Promise.all([
    AuditLog.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    AuditLog.countDocuments(filter),
  ]);

  return {
    ok: true,
    logs: logs.map((log) => ({
      id: String(log._id),
      actorId: log.actorId ? String(log.actorId) : null,
      actorName: log.actorName ?? null,
      actorEmail: log.actorEmail ?? null,
      actorRole: (log.actorRole as UserRole | undefined) ?? null,
      action: log.action as AuditLogAction,
      summary: log.summary,
      targetType: log.targetType ?? null,
      targetId: log.targetId ?? null,
      targetLabel: log.targetLabel ?? null,
      metadata: (log.metadata as Record<string, unknown> | undefined) ?? null,
      visibility: log.visibility,
      schoolScope: log.schoolScope,
      ipAddress: log.ipAddress ?? null,
      userAgent: log.userAgent ?? null,
      createdAt: log.createdAt,
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}
